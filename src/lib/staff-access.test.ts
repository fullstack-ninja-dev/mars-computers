import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  enabled: true, client: vi.fn(), getUser: vi.fn(), from: vi.fn(),
  member: vi.fn(), eq: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth-settings", () => ({ dealerAuthEnabled: () => mocks.enabled }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: mocks.client }));
import { getStaffAccess } from "./staff-access";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.enabled = true;
  vi.stubEnv("STAFF_ADMIN_ENABLED", "true");
  vi.stubEnv("CATALOGUE_SOURCE", "supabase");
  mocks.getUser.mockResolvedValue({ data: { user: { id: "staff-id", user_metadata: { role: "owner" } } }, error: null });
  mocks.member.mockResolvedValue({ data: { role: "staff", active: true }, error: null });
  const query = { select: vi.fn().mockReturnThis(), eq: mocks.eq, maybeSingle: mocks.member };
  mocks.eq.mockReturnValue(query);
  mocks.from.mockReturnValue(query);
  mocks.client.mockResolvedValue({ auth: { getUser: mocks.getUser }, from: mocks.from });
});
afterEach(() => vi.unstubAllEnvs());

describe("staff access boundary", () => {
  it("does not create a client when any enablement gate is off", async () => {
    mocks.enabled = false;
    expect(await getStaffAccess()).toBeNull();
    mocks.enabled = true;
    vi.stubEnv("STAFF_ADMIN_ENABLED", "false");
    expect(await getStaffAccess()).toBeNull();
    vi.stubEnv("STAFF_ADMIN_ENABLED", "true");
    vi.stubEnv("CATALOGUE_SOURCE", "demo");
    expect(await getStaffAccess()).toBeNull();
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it("requires a provider-verified identity", async () => {
    for (const result of [
      { data: { user: null }, error: null },
      { data: { user: { id: "staff-id" } }, error: { message: "Expired" } },
    ]) {
      mocks.getUser.mockResolvedValueOnce(result);
      expect(await getStaffAccess()).toBeNull();
    }
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("uses current database membership rather than forged user metadata", async () => {
    const access = await getStaffAccess();
    expect(access?.role).toBe("staff");
    expect(access?.userId).toBe("staff-id");
    expect(mocks.from).toHaveBeenCalledWith("staff_members");
    expect(mocks.eq).toHaveBeenCalledWith("user_id", "staff-id");
  });
  it("accepts an active database owner", async () => {
    mocks.member.mockResolvedValue({ data: { role: "owner", active: true }, error: null });
    expect((await getStaffAccess())?.role).toBe("owner");
  });
  it("rejects missing, inactive, malformed and dealer membership", async () => {
    for (const data of [
      null, { role: "staff", active: false }, { role: "dealer", active: true },
      { role: "owner", active: "true" }, { role: "admin", active: true },
    ]) {
      mocks.member.mockResolvedValueOnce({ data, error: null });
      expect(await getStaffAccess()).toBeNull();
    }
  });
  it("does not preserve access after database suspension", async () => {
    expect(await getStaffAccess()).not.toBeNull();
    mocks.member.mockResolvedValue({ data: { role: "staff", active: false }, error: null });
    expect(await getStaffAccess()).toBeNull();
    expect(mocks.getUser).toHaveBeenCalledTimes(2);
  });
  it("fails closed on membership errors and network exceptions", async () => {
    mocks.member.mockResolvedValueOnce({ data: { role: "owner", active: true }, error: { message: "Denied" } });
    expect(await getStaffAccess()).toBeNull();
    mocks.client.mockRejectedValue(new Error("Network"));
    expect(await getStaffAccess()).toBeNull();
  });
});