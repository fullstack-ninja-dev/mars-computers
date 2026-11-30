# Mars Computers — Website Plan

Status: Public demo storefront and information pages are implemented with Next.js and the approved Supabase-only backend. Dealer authentication, private account price lookup, and initial staff workflows are implemented but disabled pending hosted security verification. `plan.md` is the current status source of truth; historical milestones below may describe superseded states.

## Read-only CSV comparison — current milestone

- Added explicitly confirmed server-side CSV comparison alongside local file preview, using current staff access and session RLS reads of SKU/status/availability only.
- Added exact SKU matching, changed/unchanged/missing summaries, stale-result hiding, bounded pagination and fail-closed completeness checks. No import mutation is implemented.
- Validation passed: lint, TypeScript, 146 application tests, seven mocked security-probe tests, production build and 49 Edge browser regressions before final documentation/privacy wording updates.
- Enabled comparison browser interaction, hosted RLS, transactional bulk importing and manual acceptance remain pending. Protected gates remain disabled.
- Updated CSV workflow, draft privacy disclosure and `docs/owner-review.md`. No hosted changes, provisioning, emails, commits or pushes performed.

## Guided specification editor — previous milestone

- Draft creation and public-detail editing now include guided public specification templates for all twelve categories, with advanced JSON for custom entries and deletion.
- Template selection does not change category or validate compatibility. Custom/legacy values are preserved; rejected oversized edits announce errors without replacing the previous payload.
- Added unique control IDs, explicit disabled states, helper/rendering tests and seven isolated React DOM interaction tests. Development-only `happy-dom` supports interaction tests; Vitest aliases now resolve application imports.
- Validation passed: lint, TypeScript, 134 application tests, seven mocked security-probe tests, production build, all 49 Edge browser tests, and diff whitespace checks.
- Vitest currently emits a non-failing warning about future native config loading of ESM syntax in `vitest.config.ts`.
- These tests do not prove hosted security or enabled staff browser usability. Native disabled-field submission, live RLS/Auth/email, direct reference comparison, owner visual approval, actual browser zoom, screen-reader and physical-device checks remain pending.
- Deferred feedback and release decisions are tracked in `docs/owner-review.md`; staff instructions are in `docs/staff-catalogue-workflow.md`.
- Protected gates remain disabled and demo/noindex safeguards remain intact. No hosted changes, provisioning, emails, commits, or pushes performed.


## Catalogue regression milestone — latest

- Owner-approved storefront commit `97e577a` pushed to `origin/main`.
- Added five Playwright tests covering filtered pagination and preserved search/category parameters; search-preserving category navigation and empty-state reset; malformed/clamped page parameters; disabled-auth account redirects and credential-form absence; demo price placeholders, inert enquiries, related categories, and noindex metadata.
- Fixed a test timing race by waiting for client-side navigation and updated card content, rather than reading the URL immediately after clicking.
- Validation: lint, TypeScript, 14 unit tests, and all 28 Edge browser tests passed. Production build passed before this test/documentation-only follow-up.
- No hosted database changes, account provisioning, or invitations. Authentication stays disabled. Live RLS/security verification and manual visual/device/zoom/screen-reader acceptance remain pending.

## Accessibility and touch validation — latest

- Added `@axe-core/playwright` and `tests/browser/accessibility.spec.ts` for automated WCAG 2 A/AA and WCAG 2.1 AA scans at 390px and 1280px. Scans cover six public routes, a real product specification table, and open navigation/search states.
- Fixed insufficient contrast in the utility bar and inactive collection buttons. Breadcrumb links now use underlines so identification does not rely on colour alone.
- Touch-emulated mobile category navigation and search submission passed in Edge. This is browser emulation, not physical-device testing.
- Latest results: lint, TypeScript, 14 unit tests, production build, and all 23 browser tests passed. Configured axe scans reported no violations; this is not a claim of full WCAG conformance.
- Manual screen-reader review, physical devices, actual browser zoom, direct screenshot comparison, and enabled-authentication account rendering remain pending. Authentication remains disabled; no hosted database changes or pushes performed.

## Latest UI repair results

- Navigation uses one controlled open-panel state with trigger-aligned desktop dropdowns and in-flow mobile accordion groups. Mobile search no longer overlays the hero and focuses its input when opened. Escape restores focus to a visible control.
- Added Playwright as a development dependency, configured to use installed Microsoft Edge. Run `npm run build` then `npm run test:browser`; Playwright manages the test server on port 3100.
- Passed ESLint, TypeScript, 14 unit tests, production build, and all 20 Edge browser tests. Checked widths 320, 375, 390, 480, 768, 1024, 1280, and 1920 across public pages, empty/404 states, and the disabled account redirect.
- Verified single-panel switching, dropdown alignment/bounds, navigation/outside-click/Escape dismissal, keyboard search focus, mobile navigation, viewport changes, and page-level horizontal overflow.
- Remaining: direct visual comparison against all seven Vedant screenshots, physical touch devices, actual 200% browser zoom, full accessibility review, and enabled-authentication account-page testing. Narrow-viewport reflow is not an actual zoom test. Demo artwork and unverified business details remain placeholders. Authentication stays disabled; no hosted database changes or pushes performed.

## Owner Confirmation and Setup Progress

Latest owner decisions supersede conflicting proposal text below:
- Latest priority: build the UI first, closely matching Vedant Computers' retail storefront. Initial implementation includes a searchable header, category navigation/sidebar, promotional panels, category tiles, compact product cards, and responsive layouts with original demo illustrations. Mars branding, private pricing, and no-checkout scope remain intact.
- Catalogue/product UI refinement completed: search-preserving category sidebar, linked breadcrumbs, original product-detail illustrations, availability-specific labels, same-category related products, and disabled enquiry placeholders. Responsive styles added; lint, TypeScript, all six existing catalogue tests, and production build passed. Browser visual/accessibility review remains pending; authentication and staff administration are not implemented.
- Vedant's homepage fetch returned a verification screen; exact visual fidelity has not been verified. Owner screenshots and browser/mobile visual review are pending. Do not describe this initial approximation as an identical reproduction.
- Supabase-only backend approved.
- Clean, light retail design approved instead of the earlier dark/gaming direction.
- Peripherals included: monitors, keyboards, mice, headsets initially.
- GST treatment unconfirmed; show a pending-confirmation label, not an assumed tax rate or inclusion.
- Git identity: fullstackninjadev / fullstackninjadev@gmail.com.
- Repository: https://github.com/fullstack-ninja-dev/mars-computers.git. Prepare a local initial commit; do not push without approval.
- Node.js/npm/Git installed. Dependencies installed; TypeScript and production build passed. Lint configuration warning corrected, with final rerun pending.
- Supabase public configuration supplied. The initial raw API probe returned HTTP 401, but a subsequent supabase-js read-only request reached PostgREST and returned PGRST205: public.categories is missing. The client request accepts the supplied public settings; review/apply the migration before live integration. Both Supabase packages are installed; lint and TypeScript checks pass. No migration applied or database data changed.

- Demo catalogue remains active. Basic server-side login/logout, dealer-route session refresh, and a protected account-status page are implemented, disabled by default via DEALER_AUTH_ENABLED. No registration or private-price retrieval was added. Invitation acceptance, recovery, staff administration, live catalogue verification, and SQL/RLS verification remain pending. Latest validation: lint, TypeScript, 14 unit tests, and production build pass. No hosted migrations or account provisioning performed.

## Updated Plan — Authoritative Requirements and Architecture

This revised section supersedes the original proposal below wherever they differ. The original proposal is retained as historical context only.

### A. Confirmed Scope

- Mars Computers is a dealer-oriented computer-parts catalogue, not an online checkout store.
- Public visitors can browse products, specifications, and availability, but cannot see or retrieve dealer prices.
- Store staff register and approve dealer accounts. No open self-registration in the initial release.
- Only authenticated, approved, active dealers may see prices, and only when database-controlled visibility settings allow it.
- Non-developer staff must update products, prices, stock status, and dealers through a simple admin interface, without deployments or code edits.
- Plan for more than 1,000 products. Start with a representative demo catalogue and an optional 1,000+ record test seed for pagination/performance testing; mark synthetic data clearly and do not publish invented real-model specifications as facts.
- Currency: Indian rupee (INR), formatted using Indian locale conventions. GST inclusion/exclusion remains to be confirmed.
- Initial catalogue: computer parts. The answer 'no' to prebuilt PCs, laptops, and services is interpreted as excluding those categories; confirm peripheral categories before adding them.
- No cart, checkout, payment, delivery, order tracking, or reservation system.
- A compatibility-aware PC builder is explicitly planned for a later phase, not the initial release.
- Logo, final brand colours, real product images, location, contact information, domain, and hosting details will be supplied later.
- Use visibly labelled demo branding and inert contact placeholders during development. Do not use random real phone numbers, addresses, or email recipients. Production launch requires verified contact information.

### B. Recommended Stack and Free-Tier Decision

| Area | Recommendation | Purpose |
| --- | --- | --- |
| Framework | Next.js App Router, stable compatible version | Public catalogue, dealer area, and staff administration in one application. |
| Language | TypeScript | Typed product, account, pricing, and future compatibility data. |
| Styling | Tailwind CSS | Responsive, consistent design. |
| Components | Selected shadcn/ui components | Accessible forms, tables, dialogs, and filters. |
| Database | Supabase Free / PostgreSQL | Products, private prices, staff-managed settings, and dealer profiles. |
| Authentication | Supabase Auth | Dealer and staff login; staff-controlled provisioning. |
| File storage | Supabase Storage initially | Optimised product images with controlled uploads. |
| Staff interface | Custom /admin area in Next.js | Non-developer management; staff do not work directly in the Supabase dashboard. |
| Search | Indexed PostgreSQL search and server-side filters | Avoid paid search infrastructure for the initial 1,000+ product catalogue. |
| Validation | Zod | Validate forms, database mutations, and CSV imports. |
| Development | npm, Git/GitHub, ESLint, Prettier | Repeatable development and source control. |
| Testing | Vitest, React Testing Library, Playwright, axe, Lighthouse | Logic, permissions, user flows, accessibility, and performance checks. |
| Hosting | Select a commercial-eligible free Next.js host after verification | Check current limits, terms, runtime support, and deployment compatibility before choosing. |

Use stable compatible versions at implementation time. No separate custom API service, paid CMS, paid search service, or commerce platform is needed initially.

#### Why not use Sanity for everything?

Sanity has a Free plan. Its pricing page currently lists 10,000 documents, 20 seats, and public datasets only; the available Free roles are Administrator and Viewer. Private datasets and an Editor role require a paid plan.

A hidden field in a public Sanity dataset is not confidential. Dealer prices must never be stored in Sanity Free datasets. Sanity also does not replace dealer authentication and price authorisation.

Therefore the recommended simplest setup is Next.js + Supabase + a staff admin panel. Sanity Free may optionally be added for public editorial content or public product images if its quotas are useful, but confidential prices, dealer information, and access rules stay in Supabase. This hybrid adds complexity and is not recommended initially.

#### Supabase Free limits and caveats

The pricing page checked during planning lists:
- 500 MB database per project.
- 1 GB file storage.
- 50,000 monthly active users.
- 5 GB egress and 5 GB cached egress as listed by the provider; verify their accounting before launch rather than treating them as one interchangeable allowance.
- Projects may pause after one week of inactivity.
- Automatic backups are not included.
- Built-in storage image transformations are not included.

A 1,000+ product metadata catalogue is a reasonable initial fit, subject to specifications, indexes, logs, and growth. Images and visitor bandwidth are more likely to reach limits first. For example, 1,000 products with three 150 KB images each consume about 450 MB before thumbnails and other assets.

Compress and resize images before upload, cap upload sizes, avoid transferring the whole catalogue, monitor quotas, and arrange periodic secure database exports and image backups. Do not promise permanently free hosting or guaranteed free-tier uptime. Free-tier limitations must be reviewed before a business launch.

Supabase Auth's default email service must not be assumed to support production dealer invitations and password recovery. Verify current restrictions and configure an appropriate custom SMTP provider, preferably a suitable free tier, before launch. Email limits and any eventual costs must be disclosed. SMS login is not planned.

Hosting remains open: verify a provider's commercial-use terms and Next.js support. Do not assume Vercel Hobby is allowed for this dealer business. A paid commercial Vercel plan is an alternative if needed. Domain registration normally costs money; no hosting subscriptions are committed by this plan.

Sources checked for pricing:
- https://www.sanity.io/pricing
- https://supabase.com/pricing

Provider limits and terms can change; verify again before implementation and launch.

### C. Dealer Registration and Price Visibility

#### Roles
- Visitor: read published catalogue data only; no prices.
- Dealer: login available only after staff provisioning/approval; authorised prices available subject to settings.
- Staff: manage catalogue, prices, stock, and visibility settings according to assigned permissions.
- Owner/admin: manage staff permissions, dealer registration/approval/suspension, and global settings.

Role and approval changes must be server-controlled. Dealers must not be able to edit their role or approved/active state.

#### Registration flow
1. Store staff receive dealer information offline or through an enquiry.
2. An authorised staff member creates an account/invitation using a protected server operation.
3. Staff approve the dealer and record a business name and necessary contact details.
4. The dealer securely sets their own password; do not send shared or plaintext passwords.
5. Staff may suspend access or revoke approval. Database policies must evaluate current account status so stale sessions do not preserve price access.

#### Visibility controls in the database
- `store_settings.dealer_prices_enabled`: global on/off switch, editable through admin.
- `product_prices.visibility`: per-product `dealer_price` or `contact_for_price`.
- Price amounts are stored separately from public product data.

A dealer price may be returned only if the requester is an authenticated, approved, active dealer, the global toggle is enabled, the product is published, the product allows dealer pricing, and a valid price exists. Staff may access private prices under their separate management permissions.

When hidden, show 'Contact for price'; visitors may also see 'Dealer login required to view eligible prices.' Never show zero as a substitute for a hidden or missing price.

#### Security requirements
- Enforce access through PostgreSQL row-level security (RLS) and authorised server operations, not CSS or frontend checks.
- Keep public products and confidential prices in separate tables; RLS restricts rows, so do not put private price columns into publicly readable product rows.
- Public queries and views expose only approved public fields. Any view or database function must preserve intended RLS behaviour and have deliberately restricted grants.
- Enable RLS on all exposed tables and appropriate policies on storage buckets.
- Dealer/profile tables are not public; dealers may access only their permitted profile fields.
- Supabase service-role credentials and admin Auth operations remain server-only. A service-role client bypasses RLS, so every privileged operation needs explicit staff authorisation.
- Do not include confidential prices in public HTML, metadata, structured data, search indexes, static JSON, logs, or shared caches.
- Public catalogue content can be cached; dealer prices and account data must not use shared public caching. Fetch them with current authorisation and avoid persistence that ignores toggle changes.
- Disallow price sorting/filtering for users not authorised to see prices, including when the global toggle is off, to avoid indirect price disclosure.
- Test direct database/API requests as well as the UI. Test cross-account access, revoked accounts, disabled toggles, and attempts to self-approve.

### D. Staff Admin Workflow

Provide an accessible /admin panel with:
- Product add/edit/archive and draft/publish controls.
- Category and brand management.
- Image upload with compression, validation, and descriptive alternative text.
- Category-specific specification forms.
- Price editing in INR and per-product 'Contact for price' control.
- Global dealer-price visibility toggle.
- Stock labels: in stock, limited stock, out of stock, enquire.
- Bulk price/stock updates and CSV import/export suitable for 1,000+ products.
- CSV preview, validation, duplicate SKU detection, clear error reports, and no silent overwriting.
- Dealer creation, approval, suspension, and password-reset/invitation actions.
- Change records for sensitive actions, with retention limits to avoid unbounded free-tier database growth.
- Confirmation for bulk/destructive operations and a short staff handover guide.

Staff account provisioning and permissions must be restricted. Encourage MFA for staff. Updating prices must not require a developer or redeployment.

### E. Data Model

- `products`: ID, slug, SKU, name, brand/category references, public descriptions/specifications, availability, draft/published/archive state, featured flag, timestamps.
- `product_images`: product reference, storage path, ordering, alternative text.
- `categories` and `brands`: catalogue navigation and filter metadata.
- `product_prices`: product reference, precise INR amount (integer paise or fixed-precision numeric, never floating point), visibility mode, optional tax-display metadata, last update.
- `dealer_profiles`: Auth user reference, business details, approval and active status, timestamps.
- `staff_members`: protected staff role/permissions; never writable by dealers.
- `store_settings`: public settings separated from protected controls as needed, including the global dealer-price toggle.
- `admin_audit_log`: bounded records of sensitive changes.
- Later: structured component compatibility records and saved build selections if approved.

Use foreign keys, uniqueness constraints, validation, pagination, and search/filter indexes. Keep public flexible specifications separate from typed compatibility fields; a free-text socket description must not drive future compatibility decisions.

### F. Pages, Search, and Design

Pages for the first release:
- Homepage with categories, featured parts, dealer-login link, and enquiry information.
- Parts catalogue with name/brand/model search, category-specific filters, availability filters, and server-side pagination.
- Product detail with images, structured specifications, availability, warranty information where verified, protected price area, and enquiry CTA.
- Dealer login, invitation acceptance/password setup, password recovery, and minimal account page.
- Protected staff admin panel.
- About/visit/contact pages with clearly marked placeholders until supplied.
- Privacy notice, catalogue/stock disclaimers, and 404/error states.

Plan for 1,000+ records from the start: fetch only required fields, index common queries, paginate database results, debounce search inputs, and do not download every product to the browser. No dedicated paid search provider initially.

Visual direction selected from the reference brief: a hybrid of Vedant-inspired catalogue organisation and Cougar-inspired gaming presentation. Use dark/charcoal navigation and banners, restrained warm accents, readable product cards and specification tables, and prominent original imagery. Final colours/logo await owner assets.

Reference fetches returned limited text/consent content, not a complete visual audit; validate the design with the owner using mockups rather than claiming an exact reproduction. Do not copy reference logos, text, or unlicensed images.

Prioritise mobile filters, clear availability, accessible contrast/focus, and fast browsing over heavy animations. No cart icons or 'Buy now' actions. One primary theme initially; no mandatory theme switcher.

### G. Enquiries and SEO

Start with phone, WhatsApp, and email links rather than a custom enquiry form. During demos, display placeholder labels and disable destinations until verified details arrive. A product enquiry may prefill its name and URL, not silently transmit hidden dealer prices.

Public catalogue pages should be crawlable, with appropriate titles, canonical URLs, sitemap, and filter-indexing strategy. Do not publish dealer prices in structured data or metadata. Use verified business data only; no invented ratings, addresses, offers, or warranty claims.

Store availability is informational, not a reservation. Confirm product availability and pricing with staff. Avoid analytics and map embeds initially unless needed, to reduce costs and privacy complexity.

### H. Later Phase: Compatibility-Aware PC Builder

Goal: users choose a set of parts with dependency-aware recommendations, centred on the motherboard but checking the full build. This remains an enquiry tool, not checkout.

Planned flow:
1. Select a motherboard or CPU first.
2. Filter compatible next components and show clear reasons for exclusions.
3. Revalidate all selections when a component changes; prompt before removing invalid parts.
4. Show a build summary with compatibility status and warnings.
5. Show totals only for authorised dealers when all relevant prices are visible; otherwise mark the total unavailable rather than revealing hidden prices through arithmetic.
6. Allow a parts-list enquiry. Saving/sharing builds is optional; shared public links must never expose private dealer prices.

Compatibility rules include:
- CPU socket plus chipset/vendor CPU support and any BIOS-version requirement; matching sockets alone is insufficient.
- RAM generation, DIMM type, slot count, capacity limits, and supported configurations. Distinguish advertised overclocked speeds from guaranteed support.
- Motherboard form factor versus case support.
- GPU slot/interface, physical length/thickness, case clearance, and power connectors.
- PSU capacity with conservative headroom, connector requirements, and case form factor. Do not claim a wattage estimate guarantees stability.
- Storage interface, M.2 key/length, SATA/NVMe support, slot counts, and motherboard lane-sharing/port-disabling restrictions.
- CPU cooler socket support, cooler height or radiator clearance, and case mounting support.
- Required components, quantities, and optional extras; onboard graphics availability where no discrete GPU is chosen.

Use structured, staff-maintainable compatibility data with manufacturer sources and verification dates. Compatibility should have compatible/incompatible/unknown-or-review states; missing data must not be treated as confirmed compatibility. BIOS and physical-clearance warnings may require manual store confirmation.

The developer implements and tests the rules once; trained staff maintain component attributes and support information. Do not promise universal automatic compatibility from arbitrary product descriptions.

Prepare typed socket, memory, form-factor, power, and clearance fields during catalogue design where practical, but defer builder UI and complex rules to this phase.

### I. Delivery Roadmap

1. Approve this revised architecture; confirm parts categories, dealer onboarding, and GST display.
2. Produce homepage/catalogue/product/admin mockups with placeholder branding.
3. Set up Next.js and Supabase schema, migrations, authentication, RLS, and protected pricing.
4. Build public browsing, staff administration, dealer provisioning, and database visibility controls.
5. Add representative demo products and a repeatable 1,000+ record performance seed; validate imports and staff workflows.
6. Test public/API price secrecy, account isolation, role escalation, global and per-product toggles, search/pagination, mobile accessibility, and recovery flows.
7. Before launch: replace demo data and contacts, select commercial-eligible hosting, configure production email, verify quotas, arrange backups, and hand over administration.
8. Later, separately implement the compatibility-aware PC builder and validate its rules with store staff.

No checkout or delivery phase is currently scheduled.

### J. Remaining Decisions

- Approve Supabase-only versus optional Sanity Free for public content.
- Confirm category list and whether peripherals are included.
- Confirm GST-inclusive or GST-exclusive price presentation and whether all dealers use one price list; personalised tier pricing is not assumed.
- Provide business identity, location, opening hours, contacts, logo/images, and domain details.
- Select a commercial-eligible hosting provider and production SMTP solution after checking current terms and limits.
- Confirm staff count, dealer count, expected traffic, and backup responsibility.

Recommended next step: approve Next.js + Supabase Free + the staff admin panel, then proceed to design. No paid services are committed and no developer-only price editing workflow is planned.

---

## Original Proposal — Archived / Superseded

The content below records the earlier discussion only. In particular, its Sanity-first recommendation, public-price options, exclusion of accounts, and complete-PC pages are superseded by the revised plan above.

## 1. Goal

Create a fast, mobile-friendly website where customers can explore the computer parts and complete computers available at Mars Computers and contact the store for more information.

The first release is a product catalogue, not an online shop.

### Included in the first release

- Browse computer parts, peripherals, and complete PCs.
- Search and filter products.
- View specifications, photos, and availability.
- Find store location, hours, and contact details.
- Enquire about a specific product by phone, WhatsApp, or email, depending on the store's preferred channels.
- Allow store staff to maintain the catalogue if a CMS is selected.

### Explicitly excluded

- Cart and checkout.
- Online payments.
- Delivery, shipping calculations, and order tracking.
- Customer accounts.
- Automated inventory integrations.
- Custom PC configurator, unless approved as a separate phase.

Availability shown on the website is informational, not a reservation or a guarantee of live stock. Product pages should invite customers to confirm availability with the store.

## 2. Reference Websites

- Vedant Computers: https://www.vedantcomputers.com/
- Cougar Gaming: https://cougargaming.com/

Intended reference directions to discuss:
- Vedant: computer-retail catalogue organisation, categories, product information, and discovery.
- Cougar: gaming-oriented visual identity and product presentation.

These are inspiration sources, not templates to copy. Mars Computers should have its own branding, layout, copy, and licensed product imagery. The final visual direction needs approval after reference review.

## 3. Recommended Technology Stack

| Area | Proposed tool | Reason |
| --- | --- | --- |
| Website framework | Next.js, current stable version, with App Router | Search-friendly product pages, routing, image optimisation, and room for future expansion. |
| Language | TypeScript | Makes product data and UI code easier to maintain reliably. |
| Styling | Tailwind CSS | Responsive styling and a consistent visual system. |
| UI components | Selected shadcn/ui components | Accessible foundations for controls such as dialogs and filter panels without adopting a large UI framework. |
| Product management | Sanity CMS | Hosted editing interface for products, categories, images, and availability; store staff do not need to edit code. |
| Hosting | Vercel, on a plan suitable for commercial use | Straightforward Next.js deployment and preview environments. Confirm costs and limits before selecting a plan. |
| Version control | Git with a GitHub repository | Change history and collaboration. |
| Package management | npm with a committed lockfile | Familiar tooling and repeatable dependency installation. |
| Code quality | ESLint and Prettier | Consistent, maintainable code. |
| Testing | Vitest, React Testing Library, and Playwright | Targeted logic/component tests and end-to-end checks for key catalogue flows. |
| Performance/accessibility checks | Lighthouse and axe | Check mobile performance and common accessibility problems. |

Use stable, compatible versions at implementation time rather than fixing potentially outdated version numbers in this proposal.

### Product data recommendation

Recommend Next.js + Sanity if store staff will regularly add products or change availability.

Sanity stores product content and images, so the first release does not need a separate SQL database, custom backend API, or bespoke admin dashboard. Public pages should receive only published catalogue content. Editing credentials and write tokens must never be exposed to visitors.

Published updates should trigger a secured revalidation webhook or another agreed refresh strategy. Confirm expected update delay and provide an appropriate availability disclaimer.

### Simpler alternative

Next.js + local structured product data, without a CMS:
- Suitable for a small catalogue with infrequent updates.
- Fewer services and a simpler initial setup.
- Every product update requires developer assistance and redeployment.
- Keep the data access layer separate so a CMS can be introduced later.

### Other alternatives

- Astro: a good option for a mostly static catalogue with limited interactive functionality.
- WordPress with structured product content: worth considering if staff already know WordPress; requires ongoing hosting, security, and plugin maintenance.

Do not install WooCommerce or payment infrastructure just to display products.

### Search recommendation

Start with straightforward text search and category-specific filters, not a paid search service. The implementation should match catalogue size:
- Small catalogue: search a lightweight index containing only discovery fields, not full product descriptions and images.
- Larger catalogue: query published CMS data with pagination and validated filter parameters.
- Consider a dedicated search provider only when catalogue size or search requirements justify it.

## 4. Proposed Pages

### Home
- Mars Computers branding and a concise introduction.
- Clear links to browse parts and complete PCs.
- Featured categories and selected products.
- Store benefits that are factually supported.
- Store contact and visit information.

### Product Catalogue
- Category navigation.
- Search by product name, brand, and model.
- Filters relevant to the selected category.
- Availability filter.
- Sorting by name and, if prices are published, price.
- Pagination or incremental loading.
- Useful empty states and a reset-filters action.

### Product Detail
- Product name, brand, and model.
- Product image gallery.
- Availability label.
- Price, only if the store chooses to publish it.
- Structured specifications appropriate to the category.
- Description and confirmed warranty information.
- Product-specific enquiry link.
- Related products.

### Complete Computers
- Prebuilt desktop PCs and other complete computers the store actually offers.
- Filters such as use case, processor, graphics, and price where applicable.
- Build specifications and clear disclosure of what is included.

### About / Visit Us
- Store introduction.
- Address, opening hours, and contact channels.
- Directions link; an embedded map is optional.
- Genuine store photographs, if available.

### Contact
- Phone, WhatsApp, and email links as approved.
- Optional enquiry form, only if needed.
- If a form is approved: server-side validation, spam protection, minimal data collection, and an agreed message destination.

### Supporting Pages
- Privacy notice matching the tools and data collection actually used.
- Relevant catalogue disclaimers, including price and stock confirmation.
- Custom 404 page.

## 5. Catalogue Data Model

### Product
- Unique ID and URL slug.
- Name, brand, and model.
- Product type: component, peripheral, or complete computer.
- Category.
- Short description and optional detailed description.
- Images with alternative text and usage rights.
- Structured specifications.
- Availability: in stock, limited stock, out of stock, or enquire.
- Optional price in the store's confirmed currency.
- Optional SKU and manufacturer identifier.
- Confirmed warranty details.
- Featured status.
- Published/draft status.
- Last-updated timestamp.

### Category
- Name and slug.
- Optional parent category.
- Description and image.
- Applicable specification/filter fields.

### Store Settings
- Store name, logo, contact channels, address, and opening hours.
- Currency and price-display preference.
- Homepage featured content.
- Social links.

Use category-specific specifications rather than forcing every product into the same fields. For example, RAM capacity differs from monitor resolution or PSU wattage.

## 6. Visual Direction

Proposed direction, subject to approval:
- A distinct computer-retail identity with restrained gaming accents.
- Strong typography and prominent, clear product imagery.
- Readable specification tables.
- Consistent product cards that show name and availability.
- Accessible contrast and clearly visible focus states.
- Mobile-first navigation and a collapsible filter panel.
- Lightweight animation only where useful.
- No cart icons, “Buy now” buttons, or checkout-like interactions.

Decide between a clean retail look, a darker gaming look, or a balanced combination before designing the main pages. Choose one primary theme initially; a theme switcher is optional, not essential.

## 7. Enquiry Experience

Suggested calls to action:
- “Enquire about this product”
- “Check availability”
- “Call the store”
- “Visit Mars Computers”

A product-specific WhatsApp link can prefill the product name and page URL. The customer still chooses whether to send the message. Do not imply that clicking an enquiry button purchases or reserves a product.

If published prices are omitted, use an explicit “Contact for price” label. If prices are shown, confirm the currency, tax presentation, and update process.

## 8. Quality, SEO, and Security

- Responsive layouts for phones, tablets, and desktops.
- Semantic HTML, keyboard navigation, labelled inputs, and accessible filter controls.
- Optimised image sizes and lazy loading where appropriate.
- Product-specific titles and descriptions.
- Sitemap, canonical URLs, and crawlable category/product pages.
- Manage filter/search URLs to avoid unnecessary duplicate indexing.
- Local business structured data using verified store details.
- Product structured data only where accurate; do not invent ratings, offers, prices, or availability.
- Protect CMS editor accounts with appropriate access permissions.
- Keep secrets server-side and validate external input.
- Do not render unsafe product HTML.
- Secure and validate any CMS webhook.
- Configure privacy notices and consent requirements for any selected analytics, map embeds, or forms.
- Test search, filters, product links, enquiries, and empty/error states.
- Check performance with a representative catalogue, not just a few demo products.

## 9. Delivery Phases

### Phase 1 — Confirm Requirements
- Approve the stack and budget.
- Confirm catalogue size and who will maintain it.
- Decide whether prices will be public.
- Confirm categories, store contact channels, and branding assets.
- Approve visual direction.

### Phase 2 — Design
- Define navigation and page structure.
- Produce mobile and desktop layouts for the homepage, catalogue, and product detail.
- Agree on typography, colour palette, and component styles.

### Phase 3 — Build Catalogue
- Set up the approved framework and development tools.
- Build reusable UI and product data access.
- Configure the CMS if selected.
- Implement catalogue search, filters, product pages, and store pages.
- Add enquiry links; add a form only if approved.

### Phase 4 — Populate and Validate
- Import approved real product content.
- Verify images, specifications, prices, availability, and contact links.
- Test responsive behaviour, accessibility, SEO, and performance.
- Check the staff editing workflow if a CMS is used.

### Phase 5 — Launch and Handover
- Configure the domain, hosting, environment variables, and publication refresh.
- Confirm applicable service costs and permissions.
- Provide a short guide for product updates.
- Establish ownership of accounts, backups/export, and ongoing maintenance.

No phase should add checkout or delivery unless separately requested and planned.

## 10. Budget and Operational Notes

Confirm current provider pricing and commercial-use terms before committing. Potential costs include:
- Domain registration.
- Website hosting.
- CMS usage and editor seats.
- Image storage/bandwidth.
- Optional transactional email if an enquiry form is selected.
- Ongoing content updates and maintenance.

Avoid promising a permanently free setup. Estimate costs after catalogue size, editing needs, and expected traffic are known.

## 11. Future Options — Not Part of the Initial Release

- Product comparison.
- Customer-selected component enquiry lists without checkout.
- Custom PC build enquiries.
- Dedicated search service.
- Integration with store inventory software.
- Additional languages.
- Online ordering, payments, and delivery as a separately scoped project.

Keeping catalogue data separate from the UI will help future expansion, but this plan does not guarantee a plug-and-play commerce upgrade.

## 12. Decisions Needed Before Implementation

1. Approximately how many products will be listed at launch?
2. Should visitors see prices, or only “Contact for price”?
3. Who will update products and stock status, and how frequently?
4. Prefer a clean retail design, a dark gaming design, or a mix?
5. Are a logo, brand colours, and product photographs available?
6. What is the store location, currency, and preferred enquiry channel?
7. Will the site list parts only, or also prebuilt PCs, laptops, and services?
8. What budget is available for hosting, CMS, and maintenance?
9. Is there an existing domain or hosting account?
10. Is a contact form necessary, or are phone/WhatsApp/email links enough?

## Proposed Decision

Start with Next.js + TypeScript + Tailwind CSS, selected shadcn/ui components, and Sanity for catalogue management, deployed to a commercial-suitable Vercel plan.

If the catalogue is small and updates are infrequent, omit Sanity initially and use local structured data.

The next step is to discuss and approve this proposal, not begin implementation.
- Check disabled toggle, missing prices, archived products, cross-user access, and stale sessions.
- Check search edge cases, empty results, malformed pages, mobile layouts, accessibility.
- Test a representative 1,000+ record database and image bandwidth, not just in-memory fixtures.
- Verify business content, tax display, image rights, contacts, and privacy text.
- Select commercial-eligible hosting, configure domain/email, verify quotas and backup restore.
- Remove demo data and noindex only after production approval.

## 6. Later PC builder
- Structured, staff-maintainable manufacturer-backed compatibility data.
- CPU socket/chipset/BIOS; RAM generation/capacity; case/form factor/clearance.
- GPU dimensions/connectors; PSU headroom; storage slots/lane sharing; cooler support.
- Compatible/incompatible/unknown states, explanations, and change revalidation.
- Dealer-only eligible totals; no public price leaks via totals or shared builds.
- Enquiry summary only: no checkout, payments, or delivery.