import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  enabled: false,
  signIn: vi.fn(),
  signOut: vi.fn(),
  client: vi.fn(),
}));

vi.mock("@/lib/auth-settings", () => ({
  dealerAuthEnabled: () => mocks.enabled,
}));
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: mocks.client,
}));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));

import { loginDealer, logoutDealer } from "./actions";

function credentials(email: string, password: string) {
  const data = new FormData();
  data.set("email", email);
  data.set("password", password);
  return data;
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.enabled = true;
  mocks.client.mockResolvedValue({
    auth: { signInWithPassword: mocks.signIn, signOut: mocks.signOut },
  });
});

describe("dealer login actions", () => {
  it("does not call Supabase when authentication is disabled", async () => {
    mocks.enabled = false;
    await expect(loginDealer(credentials("dealer@example.test", "password")))
      .rejects.toThrow("REDIRECT:/dealer/login?error=unavailable");
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it("rejects malformed email, empty password and oversized inputs", async () => {
    for (const [email, password] of [
      ["invalid", "password"],
      ["dealer@example.test", ""],
      ["dealer@example.test", "x".repeat(129)],
      [`${"x".repeat(255)}@example.test`, "password"],
    ]) {
      await expect(loginDealer(credentials(email, password)))
        .rejects.toThrow("REDIRECT:/dealer/login?error=invalid");
    }
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it("rejects non-string form fields", async () => {
    const data = credentials("dealer@example.test", "password");
    data.set("password", new Blob(["password"]), "input.txt");
    await expect(loginDealer(data))
      .rejects.toThrow("REDIRECT:/dealer/login?error=invalid");
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it("signs in with validated fields and redirects only to the fixed account route", async () => {
    mocks.signIn.mockResolvedValue({ error: null });
    const data = credentials(" dealer@example.test ", "password");
    data.set("next", "https://untrusted.example");
    data.set("approved", "true");
    await expect(loginDealer(data)).rejects.toThrow("REDIRECT:/dealer/account");
    expect(mocks.client).toHaveBeenCalledWith({ writableCookies: true });
    expect(mocks.signIn).toHaveBeenCalledWith({
      email: "dealer@example.test", password: "password",
    });
  });

  it("uses the same generic error for provider rejection and network failure", async () => {
    mocks.signIn.mockResolvedValueOnce({ error: { message: "Account does not exist" } });
    mocks.signIn.mockRejectedValueOnce(new Error("Network failure"));
    for (let attempt = 0; attempt < 2; attempt++) {
      await expect(loginDealer(credentials("dealer@example.test", "password")))
        .rejects.toThrow("REDIRECT:/dealer/login?error=invalid");
    }
  });

  it("signs out the current session without changing other sessions", async () => {
    mocks.signOut.mockResolvedValue({ error: null });
    await expect(logoutDealer()).rejects.toThrow("REDIRECT:/dealer/login");
    expect(mocks.signOut).toHaveBeenCalledWith({ scope: "local" });
  });

  it("does not claim successful logout when the provider rejects it", async () => {
    mocks.signOut.mockResolvedValue({ error: { message: "Unavailable" } });
    await expect(logoutDealer()).rejects.toThrow("REDIRECT:/dealer/account?error=logout");
  });

  it("does not call Supabase for logout when authentication is disabled", async () => {
    mocks.enabled = false;
    await expect(logoutDealer()).rejects.toThrow("REDIRECT:/dealer/login");
    expect(mocks.client).not.toHaveBeenCalled();
  });
});