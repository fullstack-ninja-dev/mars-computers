import assert from "node:assert/strict";
import test from "node:test";
import { validateConfiguration, verifyAnonymousAccess } from "../../scripts/verify-anonymous-access.mjs";

const configuration = { origin: "https://example.supabase.co", key: "sb_publishable_test" };
function mock(responses, calls = []) {
  return async (url, options) => {
    calls.push({ url, options });
    const [status, body] = responses.shift();
    return { status, json: async () => body };
  };
}
const denial = () => [403, { code: "42501" }];
const publicReads = () => [[200, []], [200, []]];

test("accepts public keys and local development origins", () => {
  assert.deepEqual(validateConfiguration({
    NEXT_PUBLIC_SUPABASE_URL: configuration.origin,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: configuration.key,
  }), configuration);
  const key = `header.${Buffer.from(JSON.stringify({ role: "anon" })).toString("base64url")}.signature`;
  assert.equal(validateConfiguration({
    NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
  }).key, key);
});

test("rejects missing, secret, service-role keys and unsafe URLs", () => {
  const serviceRole = `header.${Buffer.from(JSON.stringify({ role: "service_role" })).toString("base64url")}.signature`;
  for (const key of ["", "sb_secret_test", serviceRole, "not-a-key"]) {
    assert.throws(() => validateConfiguration({
      NEXT_PUBLIC_SUPABASE_URL: configuration.origin,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: key,
    }));
  }
  for (const url of ["http://remote.example", "https://user:pass@example.com", "https://example.com/rest/v1", "https://example.com/?key=x"]) {
    assert.throws(() => validateConfiguration({
      NEXT_PUBLIC_SUPABASE_URL: url,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: configuration.key,
    }));
  }
});

test("checks every boundary using GET only, without a dealer session", async () => {
  const calls = [];
  const results = await verifyAnonymousAccess(configuration, mock([
    ...publicReads(), denial(), denial(), denial(), denial(),
  ], calls));
  assert.equal(calls.length, 6);
  assert.ok(results.at(-1).includes("not proof of RLS"));
  for (const { options } of calls) {
    assert.equal(options.method, "GET");
    assert.equal(options.headers.Authorization, undefined);
    assert.equal(options.redirect, "error");
    assert.equal(options.cache, "no-store");
  }
});

test("allows RLS-filtered empty tables but does not claim seeded verification", async () => {
  await verifyAnonymousAccess(configuration, mock([
    ...publicReads(), [200, []], [200, []], [200, []], [200, []],
  ]));
});

test("fails on missing schema, unpublished products, and private rows", async () => {
  for (const responses of [
    [[404, { code: "PGRST205" }]],
    [[200, []], [200, [{ id: "draft" }]]],
    [...publicReads(), [200, [{ amount_paise: 12345 }]]],
    [...publicReads(), [401, { code: "invalid_api_key" }]],
    [...publicReads(), [404, { code: "PGRST205" }]],
    [...publicReads(), [200, { error: "unexpected" }]],
  ]) {
    await assert.rejects(verifyAnonymousAccess(configuration, mock(responses)));
  }
});

test("legacy anon requests carry only the configured anon JWT", async () => {
  const calls = [];
  await verifyAnonymousAccess({ ...configuration, key: "legacy-anon-jwt" }, mock([
    ...publicReads(), denial(), denial(), denial(), denial(),
  ], calls));
  assert.equal(calls[0].options.headers.Authorization, "Bearer legacy-anon-jwt");
});

test("network and non-JSON errors do not disclose response contents", async () => {
  await assert.rejects(verifyAnonymousAccess(configuration, async () => {
    throw new Error("sensitive upstream details");
  }), /check connectivity/);
  await assert.rejects(verifyAnonymousAccess(configuration, async () => ({
    status: 500,
    json: async () => { throw new Error("sensitive body"); },
  })), /non-JSON/);
});