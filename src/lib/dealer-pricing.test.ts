import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  enabled: true, client: vi.fn(), getUser: vi.fn(), from: vi.fn(),
  rows: {} as Record<string, { data: unknown; error: unknown }>,
  filters: [] as Array<[string, string, unknown]>,
}));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth-settings", () => ({ dealerAuthEnabled: () => mocks.enabled }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: mocks.client }));
import { formatDealerPrice, getDealerPrice } from "./dealer-pricing";

beforeEach(() => {
  vi.resetAllMocks();
  mocks.enabled = true;
  mocks.filters = [];
  vi.stubEnv("DEALER_PRICES_ENABLED", "true");
  vi.stubEnv("CATALOGUE_SOURCE", "supabase");
  mocks.rows = {
    dealer_profiles: { data: { approved: true, active: true }, error: null },
    products: { data: { id: "product-id" }, error: null },
    product_prices: { data: { amount_paise: 12345678 }, error: null },
  };
  mocks.getUser.mockResolvedValue({ data: { user: { id: "dealer-id" } }, error: null });
  mocks.from.mockImplementation((table: string) => {
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: (field: string, value: unknown) => {
        mocks.filters.push([table, field, value]);
        return query;
      },
      maybeSingle: async () => mocks.rows[table],
    };
    return query;
  });
  mocks.client.mockResolvedValue({ auth: { getUser: mocks.getUser }, from: mocks.from });
});
afterEach(() => vi.unstubAllEnvs());

describe("exact INR formatting", () => {
  it("uses Indian grouping and exact paise without floating-point rounding", () => {
    expect(formatDealerPrice(12345678)).toBe("₹1,23,456.78");
    expect(formatDealerPrice("1")).toBe("₹0.01");
    expect(formatDealerPrice("100")).toBe("₹1.00");
    expect(formatDealerPrice("9223372036854775807")).not.toBeNull();
  });
  it("rejects missing, zero, negative, fractional and unsafe amounts", () => {
    for (const amount of [null, undefined, 0, -1, 1.5, "", "01", "1e3",
      "9223372036854775808", Number.MAX_SAFE_INTEGER + 1, {}, true]) {
      expect(formatDealerPrice(amount)).toBeNull();
    }
  });
});

describe("request-scoped dealer pricing", () => {
  it("does not query when authentication, pricing, or live catalogue is disabled", async () => {
    mocks.enabled = false;
    expect(await getDealerPrice("test-product")).toBeNull();
    mocks.enabled = true;
    vi.stubEnv("DEALER_PRICES_ENABLED", "false");
    expect(await getDealerPrice("test-product")).toBeNull();
    vi.stubEnv("DEALER_PRICES_ENABLED", "true");
    vi.stubEnv("CATALOGUE_SOURCE", "demo");
    expect(await getDealerPrice("test-product")).toBeNull();
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it("rejects malformed product identifiers before querying", async () => {
    for (const slug of ["", "../private", "product?price=1", "x".repeat(201), ["test"], null]) {
      expect(await getDealerPrice(slug)).toBeNull();
    }
    expect(mocks.client).not.toHaveBeenCalled();
  });
  it("requires a verified identity", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    expect(await getDealerPrice("test-product")).toBeNull();
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("requires current approved and active database membership", async () => {
    for (const data of [null, { approved: false, active: true },
      { approved: true, active: false }, { approved: "true", active: true }]) {
      mocks.rows.dealer_profiles = { data, error: null };
      expect(await getDealerPrice("test-product")).toBeNull();
    }
    expect(mocks.from.mock.calls.every(([table]) => table === "dealer_profiles")).toBe(true);
  });
  it("queries only the eligible published product with the verified profile identity", async () => {
    expect(await getDealerPrice("test-product")).toBe("₹1,23,456.78");
    expect(mocks.filters).toEqual([
      ["dealer_profiles", "user_id", "dealer-id"],
      ["products", "slug", "test-product"],
      ["products", "status", "published"],
      ["product_prices", "product_id", "product-id"],
      ["product_prices", "visibility", "dealer_price"],
    ]);
  });
  it("fails closed for RLS-hidden, missing and erroneous results", async () => {
    for (const table of ["dealer_profiles", "products", "product_prices"]) {
      const original = mocks.rows[table];
      mocks.rows[table] = { data: null, error: null };
      expect(await getDealerPrice("test-product")).toBeNull();
      mocks.rows[table] = { ...original, error: { message: "Denied" } };
      expect(await getDealerPrice("test-product")).toBeNull();
      mocks.rows[table] = original;
    }
  });
  it("does not reuse old profile state across calls", async () => {
    expect(await getDealerPrice("test-product")).not.toBeNull();
    mocks.rows.dealer_profiles.data = { approved: false, active: true };
    expect(await getDealerPrice("test-product")).toBeNull();
    expect(mocks.getUser).toHaveBeenCalledTimes(2);
  });
  it("withholds prices after provider exceptions", async () => {
    mocks.client.mockRejectedValue(new Error("Unavailable"));
    expect(await getDealerPrice("test-product")).toBeNull();
  });
});