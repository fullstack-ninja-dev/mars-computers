import assert from "node:assert/strict";
import test from "node:test";
import { verifyCataloguePagination } from "../../scripts/verify-catalogue-pagination.mjs";

const config = { origin: "https://example.supabase.co", key: "sb_publishable_test" };
const row = index => ({
  id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`, status: "published",
});
const first = () => Array.from({ length: 100 }, (_, i) => row(i + 1));
const response = (body, range, status = 200) => ({
  status, headers: new Headers(range ? { "content-range": range } : {}),
  json: async () => body,
});
function mock(responses, calls = []) {
  return async (url, options) => {
    calls.push({ url, options });
    assert.ok(responses.length, "Unexpected request");
    return responses.shift();
  };
}
test("verifies two exact pages using only anonymous GET and bounded public fields", async () => {
  const calls = [];
  const result = await verifyCataloguePagination(config, mock([
    response(first(), "0-99/101"), response([row(101)], "100-100/101"),
  ], calls));
  assert.match(result[0], /101 published rows across 2 pages/);
  assert.match(result[1], /not a transactional snapshot/);
  assert.equal(calls.length, 2);
  for (const { url, options } of calls) {
    const query = new URL(url).searchParams;
    assert.equal(query.get("select"), "id,status");
    assert.equal(query.get("limit"), "100");
    assert.equal(options.method, "GET");
    assert.equal(options.headers.Authorization, undefined);
    assert.equal(options.headers.Prefer, "count=exact");
    assert.equal(options.redirect, "error");
    assert.equal(options.cache, "no-store");
  }
  assert.equal(new URL(calls[1].url).searchParams.get("offset"), "100");
});
test("rejects empty, small, oversized, malformed and missing-count responses", async () => {
  for (const result of [
    response([], "*/0"), response([row(1)], "0-0/1"),
    response(first(), "0-99/2001"), response({}, "0-99/101"),
    response(first()), response(first(), "0-99/101", 403),
  ]) await assert.rejects(verifyCataloguePagination(config, mock([result])));
});
test("rejects changed counts, truncated pages and wrong range offsets", async () => {
  for (const last of [
    response([row(101)], "100-100/102"),
    response([], "100-100/101"),
    response([row(101)], "99-99/101"),
  ]) await assert.rejects(verifyCataloguePagination(config, mock([
    response(first(), "0-99/101"), last,
  ])));
});
test("rejects duplicate, out-of-order, unpublished, malformed and unexpected fields", async () => {
  for (const last of [
    row(100), row(1), { ...row(101), status: "draft" },
    { ...row(101), id: "invalid" }, { ...row(101), confidential: "withheld" },
  ]) await assert.rejects(verifyCataloguePagination(config, mock([
    response(first(), "0-99/101"), response([last], "100-100/101"),
  ])));
});
test("legacy anonymous JWT is sent as authorization", async () => {
  const calls = [];
  await verifyCataloguePagination({ ...config, key: "legacy-anon" }, mock([
    response(first(), "0-99/101"), response([row(101)], "100-100/101"),
  ], calls));
  assert.equal(calls[0].options.headers.Authorization, "Bearer legacy-anon");
});
test("network and JSON failures withhold upstream diagnostics", async () => {
  for (const request of [
    async () => { throw new Error("sensitive"); },
    async () => ({ json: async () => { throw new Error("sensitive"); } }),
  ]) {
    await assert.rejects(verifyCataloguePagination(config, request), error =>
      !error.message.includes("sensitive") && error.message.includes("withheld"));
  }
});