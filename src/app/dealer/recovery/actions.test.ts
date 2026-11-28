import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  enabled: true, client: vi.fn(), reset: vi.fn(),
}));
vi.mock("@/lib/auth-settings", () => ({ dealerAuthEnabled: () => mocks.enabled }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: mocks.client }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));
import { recoverDealerPassword } from "./actions";

function input(email = " dealer@example.test ") {
  const data = new FormData();
  data.set("email", email);
  data.set("next", "https://untrusted.example");
  return data;
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.enabled = true;
  vi.stubEnv("AUTH_SITE_URL", "https://mars.example");
  mocks.client.mockResolvedValue({ auth: { resetPasswordForEmail: mocks.reset } });
  mocks.reset.mockResolvedValue({ error: null });
});
afterEach(() => vi.unstubAllEnvs());

describe("password recovery", () => {
  it("does not contact Supabase while disabled", async () => {
    mocks.enabled = false;
    await expect(recoverDealerPassword(input())).rejects.toThrow("REDIRECT:/dealer/login?error=unavailable");
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it("rejects malformed or non-string email fields", async () => {
    await expect(recoverDealerPassword(input("bad"))).rejects.toThrow("REDIRECT:/dealer/recovery?error=invalid");
    const data = input();
    data.set("email", new Blob(["email"]), "input.txt");
    await expect(recoverDealerPassword(data)).rejects.toThrow("REDIRECT:/dealer/recovery?error=invalid");
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it("uses only the configured site origin and trimmed email", async () => {
    await expect(recoverDealerPassword(input())).rejects.toThrow("REDIRECT:/dealer/recovery?message=sent");
    expect(mocks.reset).toHaveBeenCalledWith("dealer@example.test", {
      redirectTo: "https://mars.example/dealer/password",
    });
  });
  it("does not reveal unknown accounts or provider/network errors", async () => {
    mocks.reset.mockResolvedValueOnce({ error: { message: "Unknown account" } });
    mocks.reset.mockRejectedValueOnce(new Error("Network"));
    mocks.client.mockRejectedValueOnce(new Error("Unavailable"));
    for (let i = 0; i < 3; i++) {
      await expect(recoverDealerPassword(input())).rejects.toThrow("REDIRECT:/dealer/recovery?message=sent");
    }
  });
  it("does not send recovery mail with missing or unsafe origins", async () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const origin of [
      "", "http://remote.example", "http://localhost:3000",
      "https://user:password@mars.example", "https://mars.example/path",
      "https://mars.example/?redirect=x", "https://mars.example/#x",
    ]) {
      vi.stubEnv("AUTH_SITE_URL", origin);
      await expect(recoverDealerPassword(input())).rejects.toThrow("REDIRECT:/dealer/recovery?message=sent");
    }
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it("permits a loopback HTTP origin only in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("AUTH_SITE_URL", "http://127.0.0.1:3000");
    await expect(recoverDealerPassword(input())).rejects.toThrow("REDIRECT:/dealer/recovery?message=sent");
    expect(mocks.reset).toHaveBeenCalledWith("dealer@example.test", {
      redirectTo: "http://127.0.0.1:3000/dealer/password",
    });
  });
});