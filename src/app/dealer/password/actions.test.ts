import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  enabled: true, client: vi.fn(), verify: vi.fn(), update: vi.fn(), signOut: vi.fn(),
}));
vi.mock("@/lib/auth-settings", () => ({ dealerAuthEnabled: () => mocks.enabled }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: mocks.client }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));
import { setDealerPassword } from "./actions";

function input() {
  const data = new FormData();
  data.set("token_hash", "a".repeat(64));
  data.set("type", "invite");
  data.set("password", "a-unique-password");
  data.set("confirmation", "a-unique-password");
  return data;
}
beforeEach(() => {
  vi.resetAllMocks();
  mocks.enabled = true;
  mocks.client.mockResolvedValue({
    auth: { verifyOtp: mocks.verify, updateUser: mocks.update, signOut: mocks.signOut },
  });
  mocks.verify.mockResolvedValue({ error: null, data: { user: { id: "dealer" }, session: {} } });
  mocks.update.mockResolvedValue({ error: null });
  mocks.signOut.mockResolvedValue({ error: null });
});

describe("password setup", () => {
  it("does not contact Supabase while disabled", async () => {
    mocks.enabled = false;
    await expect(setDealerPassword(input())).rejects.toThrow("REDIRECT:/dealer/login?error=unavailable");
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it("rejects malformed tokens, unsupported token types and invalid passwords", async () => {
    for (const [field, value] of [
      ["token_hash", "bad"], ["type", "signup"], ["password", "short"],
      ["confirmation", "different"], ["password", "x".repeat(129)],
    ]) {
      const data = input();
      data.set(field, value);
      await expect(setDealerPassword(data)).rejects.toThrow("REDIRECT:/dealer/password?error=invalid");
    }
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it("verifies only invite/recovery tokens and ignores supplied roles and redirects", async () => {
    for (const type of ["invite", "recovery"]) {
      const data = input();
      data.set("type", type);
      data.set("approved", "true");
      data.set("next", "https://untrusted.example");
      await expect(setDealerPassword(data)).rejects.toThrow("REDIRECT:/dealer/login?message=password-updated");
      expect(mocks.verify).toHaveBeenLastCalledWith({ token_hash: "a".repeat(64), type });
      expect(mocks.update).toHaveBeenLastCalledWith({ password: "a-unique-password" });
      expect(mocks.signOut).toHaveBeenLastCalledWith({ scope: "local" });
    }
  });
  it("does not update a password without a verified user and session", async () => {
    for (const response of [
      { error: { message: "Expired" }, data: {} },
      { error: null, data: { user: null, session: null } },
      { error: null, data: { user: { id: "dealer" }, session: null } },
    ]) {
      mocks.verify.mockResolvedValueOnce(response);
      await expect(setDealerPassword(input())).rejects.toThrow("REDIRECT:/dealer/password?error=invalid");
    }
    expect(mocks.update).not.toHaveBeenCalled();
    expect(mocks.signOut).toHaveBeenCalledTimes(3);
  });
  it("signs out after provider exceptions and update rejection", async () => {
    mocks.verify.mockRejectedValueOnce(new Error("Network"));
    mocks.update.mockRejectedValueOnce(new Error("Network"));
    mocks.update.mockResolvedValueOnce({ error: { message: "Weak password" } });
    for (let i = 0; i < 3; i++) {
      await expect(setDealerPassword(input())).rejects.toThrow("REDIRECT:/dealer/password?error=invalid");
    }
    expect(mocks.signOut).toHaveBeenCalledTimes(3);
  });
  it("does not claim success after sign-out failure", async () => {
    mocks.signOut.mockResolvedValue({ error: { message: "Unavailable" } });
    await expect(setDealerPassword(input())).rejects.toThrow("REDIRECT:/dealer/password?error=invalid");
  });
});