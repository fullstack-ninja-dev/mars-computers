import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const mocks = vi.hoisted(() => ({
  enabled: vi.fn(), client: vi.fn(), user: vi.fn(), from: vi.fn(),
  select: vi.fn(), eq: vi.fn(), profile: vi.fn(), price: vi.fn(),
}));
vi.mock("@/lib/auth-settings", () => ({ dealerAuthEnabled: mocks.enabled }));
vi.mock("@/lib/supabase/server", () => ({ createSupabaseServerClient: mocks.client }));
vi.mock("@/lib/dealer-pricing", () => ({ getDealerPrice: mocks.price }));
vi.mock("../login/actions", () => ({ logoutDealer: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));
import DealerAccountPage from "./page";

const render = async (params: { error?: string; product?: string } = {}) =>
  renderToStaticMarkup(await DealerAccountPage({ searchParams: Promise.resolve(params) }));

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("DEALER_PRICES_ENABLED", "true");
  vi.stubEnv("CATALOGUE_SOURCE", "supabase");
  mocks.enabled.mockReturnValue(true);
  mocks.client.mockResolvedValue({ auth: { getUser: mocks.user }, from: mocks.from });
  mocks.user.mockResolvedValue({
    data: { user: { id: "current-dealer", email: "dealer@example.invalid" } }, error: null,
  });
  const query = { select: mocks.select, eq: mocks.eq, maybeSingle: mocks.profile };
  mocks.from.mockReturnValue(query);
  mocks.select.mockReturnValue(query);
  mocks.eq.mockReturnValue(query);
  mocks.profile.mockResolvedValue({
    data: { business_name: "Demo business", approved: true, active: true }, error: null,
  });
  mocks.price.mockResolvedValue("₹1,23,456.78");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("dealer account server rendering (mocked, not live acceptance)", () => {
  it("redirects while authentication is disabled without creating a client", async () => {
    mocks.enabled.mockReturnValue(false);
    await expect(render({ product: "demo-product" })).rejects.toThrow("REDIRECT:/dealer/login");
    expect(mocks.client).not.toHaveBeenCalled();
    expect(mocks.price).not.toHaveBeenCalled();
  });

  it.each([
    { data: { user: null }, error: null },
    { data: { user: { id: "current-dealer" } }, error: { message: "private-auth-error" } },
  ])("redirects missing or unverified sessions before reading the profile", async (result) => {
    mocks.user.mockResolvedValue(result);
    await expect(render()).rejects.toThrow("REDIRECT:/dealer/login");
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.price).not.toHaveBeenCalled();
  });

  it("queries only public account-status fields for the current user", async () => {
    const html = await render();
    expect(mocks.from).toHaveBeenCalledWith("dealer_profiles");
    expect(mocks.select).toHaveBeenCalledWith("business_name,approved,active");
    expect(mocks.eq).toHaveBeenCalledWith("user_id", "current-dealer");
    expect(html).toContain("Approved, active dealer");
    expect(html).toContain('method="get"');
    expect(html).toContain('action="/dealer/account"');
    expect(html).toContain('for="price-product"');
    expect(html).toContain("Sign out");
    expect(mocks.price).not.toHaveBeenCalled();
  });

  it.each([
    null,
    { business_name: "Pending", approved: false, active: true },
    { business_name: "Suspended", approved: true, active: false },
    { business_name: "Inactive", approved: false, active: false },
  ])("withholds lookup controls and price calls from ineligible profiles", async (profile) => {
    mocks.profile.mockResolvedValue({ data: profile, error: null });
    const html = await render({ product: "demo-product" });
    expect(html).toContain("Dealer access not approved or inactive");
    expect(html).not.toContain("Check an eligible dealer price");
    expect(html).not.toContain("₹1,23,456.78");
    expect(mocks.price).not.toHaveBeenCalled();
  });

  it("fails closed on a profile error even if stale profile data says approved", async () => {
    mocks.profile.mockResolvedValue({
      data: { business_name: "private-stale-business", approved: true, active: true },
      error: { message: "private-provider-error" },
    });
    const html = await render({ product: "demo-product" });
    expect(html).toContain("Account status unavailable");
    expect(html).not.toContain("private-");
    expect(html).not.toContain("Check an eligible dealer price");
    expect(mocks.price).not.toHaveBeenCalled();
  });

  it.each([
    ["false", "supabase"],
    ["TRUE", "supabase"],
    ["true", "demo"],
  ])("withholds pricing for gate %s and catalogue %s", async (flag, source) => {
    vi.stubEnv("DEALER_PRICES_ENABLED", flag);
    vi.stubEnv("CATALOGUE_SOURCE", source);
    const html = await render({ product: "demo-product" });
    expect(html).toContain("Dealer-price lookup is disabled pending live security verification.");
    expect(html).not.toContain("Check an eligible dealer price");
    expect(mocks.price).not.toHaveBeenCalled();
  });

  it("renders the request-scoped formatted price and tax disclaimer", async () => {
    const html = await render({ product: "demo-product" });
    expect(mocks.price).toHaveBeenCalledExactlyOnceWith("demo-product");
    expect(html).toContain("₹1,23,456.78");
    expect(html).toContain("GST treatment pending confirmation");
  });

  it("uses contact-for-price when the helper withholds a price", async () => {
    mocks.price.mockResolvedValue(null);
    const html = await render({ product: "hidden-product" });
    expect(html).toContain("<strong>Contact for price</strong>");
    expect(html).not.toContain("₹0");
  });

  it("escapes account fields and displays only the known logout error", async () => {
    mocks.user.mockResolvedValue({
      data: { user: { id: "current-dealer", email: "<script>email</script>" } }, error: null,
    });
    mocks.profile.mockResolvedValue({
      data: { business_name: "<script>business</script>", approved: true, active: true },
      error: null,
    });
    const html = await render({ error: "logout" });
    expect(html).toContain("&lt;script&gt;email&lt;/script&gt;");
    expect(html).toContain("&lt;script&gt;business&lt;/script&gt;");
    expect(html).not.toContain("<script>email</script>");
    expect(html).not.toContain("<script>business</script>");
    expect(html).toContain("Sign out failed. Please try again.");
    expect(await render({ error: "private-arbitrary-error" })).not.toContain("private-arbitrary-error");
  });
});