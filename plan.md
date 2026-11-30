# Mars Computers — Website Plan


Status: Public demo storefront implementation and the latest automated UI refinement pass are complete, including all twelve homepage categories and improved keyboard focus. Manual visual/accessibility acceptance remains pending. Dealer login, invitation/password setup, recovery, private account price lookup, and initial staff catalogue/status editing are implemented but disabled pending live Supabase security and email verification. Full administration and production launch remain pending.

## Progress checklist — current source of truth

Checked items mean the stated implementation or validation is complete, not that the website is production-ready. Historical milestone notes below record earlier results.

### Completed

- [x] Approve Next.js + TypeScript + Supabase-only architecture and light retail design.
- [x] Confirm twelve component/peripheral categories, private dealer pricing, and no-checkout scope.
- [x] Set up application, dependencies, Git repository, and development tools.
- [x] Implement homepage with promotional sections, all twelve category tiles, product previews, brands section, and footer.
- [x] Refine category click areas and keyboard focus on light and dark promotional surfaces.
- [x] Implement controlled navigation with mutually exclusive panels, aligned desktop dropdowns, mobile accordions, search focus, and dismissal interactions.
- [x] Implement 1,200 clearly labelled synthetic demo products with server-rendered search, category filters, and pagination.
- [x] Implement product details, specification tables, availability labels, breadcrumbs, and same-category related products.
- [x] Add attributed representative category photos and image credits; these are not exact demo-model photos.
- [x] Implement empty/404 handling and catalogue error boundary.
- [x] Keep contact/enquiry actions inert, show GST confirmation pending, and retain demo noindex metadata.
- [x] Implement public-field-only Supabase query code and explicit demo/live modes; live integration is not verified.
- [x] Author foundation/search migrations and rollback-only SQL RLS tests; these have not been applied/executed against the hosted project.
- [x] Implement basic server-side dealer login/logout, session refresh, and protected account-status page, disabled by default.
- [x] Pass latest lint, TypeScript, and 163 application tests. Production build and seven mocked security-probe tests passed at the preceding implementation milestone; not rerun for the latest test-only change.
- [x] Pass all 52 Edge browser tests, including the existing 49 regressions and three isolated native specification-form checks.
- [x] Add separate UI review tooling, refresh all 26 desktop/mobile captures including information pages and the current footer, and document manual acceptance procedures; visual approval remains pending.
- [x] Add 15 mocked dealer account server-rendering tests; these do not validate live authentication, RLS, or browser interactions.
- [x] Commit and push storefront milestone `97e577a` and regression milestone `bc4fa08` to `origin/main`.

### Remaining — UI acceptance

- [ ] Direct visual comparison against all seven Vedant reference screenshots and owner design approval.
- [ ] Actual 200% browser zoom, manual screen-reader review, and physical-device testing.
- [ ] Enabled-authentication account-page browser rendering and interaction tests; mocked server-rendering coverage is complete, but live/backend verification is still required.

### Remaining — backend and administration

- [ ] Review/apply hosted migrations and verify live catalogue queries and database pagination.
- [ ] Execute SQL RLS and direct API tests for anonymous/dealer/staff/owner access, isolation, revoked accounts, and visibility toggles.
- [ ] Verify Supabase Auth configuration, including disabled public signup, before enabling authentication.
- [x] Implement gated invitation/password setup and recovery actions/forms with local action tests.
- [ ] Verify live invitation/recovery templates, delivery, abuse controls, session revocation, and production SMTP.
- [x] Implement separately gated single-product price lookup on the private account page, leaving public catalogue queries unchanged.
- [ ] Verify live dealer-price access and cache/response secrecy before enabling pricing.
- [ ] Build protected staff admin for catalogue, stock, prices, visibility, dealer provisioning/approval/suspension, and owner-only staff permissions.
- [x] Implement gated public product-detail editing, stock/publication editing, owner audit viewer, and bounded product audit migration; database verification pending.
- [x] Implement browser-local stock CSV preview and protected, bounded stock/publication export.
- [x] Implement confirmed, read-only stock CSV database comparison with exact SKU matching, bounded reads, completeness checks, and local helper/action tests; no import writes.
- [x] Harden CSV comparison interactions with retained inputs, pending controls, stale-result hiding, generic interrupted-request feedback, and seven isolated DOM tests.
- [x] Harden local CSV preview with stale-result clearing, accessible busy state, and seven isolated DOM tests for file validation, pending controls, read failure/retry, and display limits.
- [ ] Verify enabled CSV comparison/preview browser interactions and hosted staff access/RLS; local tests do not complete this acceptance.
- [x] Implement guided public specification templates for all twelve categories with preserved custom JSON and local interaction coverage; enabled staff browser acceptance remains pending.
- [ ] Add image uploads/storage policies, CSV import writes, and bulk updates.
- [ ] Validate a repeatable 1,000+ record database seed, performance, imports, and non-developer staff workflows.

### Remaining — business content and launch

- [ ] Confirm GST treatment, price-list policy, staff/dealer counts, and expected traffic.
- [ ] Supply verified catalogue/specifications, actual product photos, branding, contacts, address, hours, and legal business details.
- [x] Add about/visit/contact and draft privacy pages with explicit unverified-business disclosures, inactive contact destinations, footer links, and automated browser coverage.
- [ ] Approve production privacy content and verified business details; complete production SEO, sitemap, and canonical/filter-indexing strategy.
- [ ] Select commercial-eligible hosting, domain, email provider, quota monitoring, and backup/restore ownership.
- [ ] Complete launch acceptance and staff handover; remove demo content/noindex only after approval.
- [ ] Later phase: implement and validate the compatibility-aware PC builder separately.

## Next actions — current priority

1. Compare the refreshed desktop/mobile captures against all seven owner reference screenshots and obtain owner design approval; record differences in `docs/ui-acceptance.md`.
2. Complete actual 200% browser zoom, manual screen-reader review, and physical-device checks. Automated axe, touch emulation, and narrow-viewport reflow do not replace these checks.
3. With explicit approval for a disposable verification database, review/apply migrations and execute SQL/direct API security tests; verify Auth and email configuration before enabling protected features.
4. Run enabled dealer/staff browser acceptance after backend verification, then complete the remaining administration workflows and launch requirements.

Keep demo/noindex safeguards and all protected feature gates disabled until their respective acceptance requirements pass. The refreshed review evidence is available through `npx playwright show-report playwright-report/ui-review`. No commit or push is included in this plan update.

## Read-only pagination verification tooling — latest

- [x] Add `npm run verify:pagination`: anonymous GET-only REST pagination checks using public configuration, pages of 100 and a 2,000-product ceiling.
- [x] Require exact counts, complete pages, stable counts, unique ordered UUIDs and published-only public fields; insufficient multi-page fixtures fail without claiming verification.
- [x] Add six mocked pagination tests; all 13 mocked security-probe tests, lint, TypeScript and diff whitespace checks passed.
- [x] Document prerequisites and limits in `docs/backend-verification.md`; correct `supabase/README.md` to include the audit migration and current gated feature status.
- Hosted probe execution, migration application, SQL/direct API role tests and Auth configuration review remain pending. Stable REST counts do not establish a transactional snapshot, application search correctness, performance or RLS security.
- Application tests, production build and browser regressions were not rerun for this tooling milestone. Previous results remain historical evidence.
- No hosted requests, migrations, account/data changes, feature-gate changes, commits or pushes performed.

## Native specification-form browser verification — previous milestone

- [x] Add three Edge tests using the actual specification editor's server-rendered markup in an isolated browser document, without adding an application route or bypassing authentication.
- [x] Verify that collapsed advanced details submit only the named JSON field, disabled specifications are omitted from native FormData, and native fieldset disable/re-enable preserves edited JSON.
- [x] Pass all 52 Edge browser tests. TypeScript and lint also passed during this milestone.
- These checks do not hydrate React or exercise authenticated staff pages, server actions, authorization, or hosted RLS. Native DOM property changes are not React prop-transition acceptance.
- Application tests and production build were not rerun for this browser-test-only milestone; the preceding 163 application tests remain historical evidence.
- Protected gates and demo/noindex safeguards remain unchanged. No hosted operations, commits, or pushes performed.

## Specification editor form-state coverage — previous milestone

- [x] Add three isolated DOM tests for the single named JSON payload with collapsed advanced details, explicitly disabled controls with preserved content, and edit preservation across writable/read-only transitions.
- [x] Pass all 163 application tests, lint, TypeScript, and diff whitespace checks.
- Happy DOM's FormData implementation includes disabled textareas. These local tests therefore do not establish native browser disabled-field omission; no component workaround or dependency patch was introduced.
- [x] Verify native disabled-field omission in Edge using isolated server-rendered component markup; see the later browser verification milestone above.
- [ ] Complete hydrated, enabled staff-page browser acceptance after backend verification.
- Production build, browser regressions, and mocked security-probe tests were not rerun for this test-only milestone; their previous results remain historical evidence.
- Protected gates and demo/noindex safeguards remain unchanged. No hosted operations, commits, or pushes performed.

## Local CSV preview interaction hardening — previous milestone

- Local file preview now clears stale results when file selection changes and exposes its reading state through `aria-busy`.
- Added seven isolated DOM tests covering missing/empty and oversized files, replacement/cancellation, pending controls, read failures and retry, rejected markup-like SKUs, and row/error display limits.
- Validation passed: all 160 application tests, seven mocked security-probe tests, lint, TypeScript, production build, and diff whitespace checks. A duplicate build attempt encountered the build lock; the other build completed successfully.
- Browser regressions were not rerun for this milestone. Isolated DOM tests do not establish enabled staff browser acceptance or hosted security verification.
- Protected gates and demo/noindex safeguards remain unchanged. No hosted operations, commits, or pushes performed.

## CSV comparison interaction hardening — previous milestone

- Preserved CSV text and confirmation through submissions using controlled inputs and explicit validated React-transition dispatch, avoiding automatic action-form resets.
- Added generic interrupted-request feedback without provider diagnostics, with retained inputs for retry. Pending requests disable controls; input changes hide obsolete results.
- Added seven isolated DOM interaction tests for exact payloads, confirmation, pending states, stale results, escaped errors and retry recovery. These use a mocked action, not hosted Supabase or enabled staff browser sessions.
- Validation passed: lint, TypeScript, 153 application tests, seven mocked security-probe tests, production build, all 49 Edge browser regressions and diff whitespace checks. Browser regressions exercise public pages and disabled administration boundaries, not enabled staff interactions.
- Protected gates remain disabled. No hosted changes, migrations, provisioning, emails, commits or pushes performed.

## Read-only stock CSV comparison — latest

- Added a separately confirmed server comparison alongside browser-local file preview. It revalidates CSV and current staff access before selecting only SKU, publication and availability through the session RLS client.
- Exact case-sensitive matching reports changed, unchanged and missing rows. Ambiguous catalogue SKUs, unsupported fields, incomplete reads, changed counts and catalogues above 2,000 products fail without partial results. Reads use pages of at most 500 rows.
- Summary counts cover all submitted valid rows; details show the first 25. Editing inputs hides previous results. No import writes, locks, transactional snapshot or durable authorization token are provided.
- Added 12 helper/action tests for matching, authorization, confirmation, validation, completeness and diagnostic secrecy. Updated CSV instructions, draft privacy disclosure and owner-review queue.
- Final validation passed: lint, TypeScript, 146 application tests, production build, all 49 Edge browser regressions and diff whitespace checks. Seven mocked security-probe tests passed in the preceding validation run.
- Enabled comparison browser interaction and hosted database/RLS verification remain pending. Transactional bulk import remains unimplemented. Protected gates and demo/noindex safeguards remain unchanged.
- No hosted changes, migrations, provisioning, emails, commits or pushes performed.

## Guided specification editor — latest

- Integrated public specification templates for all twelve categories into draft creation and public-detail editing. Staff explicitly select a template; selection never changes the category, invents values, or validates compatibility.
- Preserved existing/custom JSON and invalid legacy text. Enforced 50-entry, key/value and total serialized-size limits; rejected guided edits preserve the previous payload and announce errors.
- Added unique field IDs, explicit disabled controls, and automatic advanced-JSON expansion for invalid data or rejected edits.
- Added helper/rendering tests and seven isolated React DOM interaction tests using development-only `happy-dom`. Added Vitest alias resolution. npm installation reported zero vulnerabilities; Vitest emits a non-failing future native-config-loader warning.
- Validation passed: lint, TypeScript, all 134 application tests, seven mocked security-probe tests, production build, all 49 Edge browser regressions, and diff whitespace checks.
- DOM interaction tests are not enabled staff browser acceptance. Browser regressions keep authentication disabled. Native disabled-field form submission, enabled staff usability, hosted database writes/RLS, and manual acceptance remain unverified.
- Updated staff workflow documentation and created `docs/owner-review.md` for deferred owner feedback and release prerequisites. Routine local implementation continues without waiting for owner feedback; this does not mark external verification complete.
- No hosted changes, provisioning, email sends, feature-gate changes, commits, or pushes performed. Demo/noindex safeguards remain unchanged.

## UI review evidence refresh — latest

- Expanded the separate review suite with `/about`, `/visit`, `/contact`, and `/privacy` at both desktop and mobile widths, increasing coverage from 18 to 26 captures.
- Refreshed all 26 captures against the current shared footer and updated `docs/ui-acceptance.md` with the evidence scope and validation result.
- Validation passed: production build and all 26 review-capture tests. These tests generate evidence only; they do not perform direct reference comparison or establish visual/accessibility acceptance.
- Seven-reference mapping/comparison, owner approval, actual 200% browser zoom, manual screen-reader review, physical-device testing, and enabled protected-page acceptance remain pending.
- No hosted changes, feature-gate changes, commits, or pushes performed. Demo/noindex safeguards remain unchanged.

## Information pages and accessibility follow-up — latest

- Added `/about`, `/visit`, `/contact`, and `/privacy`, linked from the shared footer. Business identity, address, hours, contact destinations and GST remain explicitly unverified; no invented contacts, map, enquiry form, or legal approval is implied.
- Privacy content is a draft describing search URLs, conditional account/session processing, local CSV preview, and infrastructure/retention decisions still requiring review.
- Added nine Edge browser regressions covering the four pages at mobile/desktop widths, disclosures, noindex metadata, inactive contact destinations, viewport bounds, WCAG-tagged axe scans, and footer navigation.
- The new scans identified a shared-logo label/content mismatch. Added an explicit space between the logo words; the complete browser suite subsequently passed.
- Validation passed: lint, TypeScript, 112 application tests, seven mocked security-probe tests, production build, and all 49 browser tests. Automated scans do not replace manual accessibility acceptance. Existing separate UI review captures have not been refreshed for this footer change.
- Full administration, uploads/storage, CSV import writes/bulk updates, database seed/performance validation, production SEO, and later-phase builder remain unimplemented or incomplete. Live database/RLS/Auth/email checks, owner design approval, actual browser zoom, screen-reader and physical-device acceptance, verified business content, hosting/domain/SMTP selection and launch handover remain pending.
- No hosted migrations, data writes, invitations, email sends, commits, or pushes performed. Protected feature gates and demo/noindex safeguards remain unchanged.

## Public UI completion pass — latest

- Expanded homepage category discovery from six tiles to all twelve confirmed categories using the shared catalogue list; changed the heading to “Browse by Category” to match the no-checkout scope.
- Enlarged category tile click areas and marked redundant category artwork decorative. Added distinct blue keyboard focus on light surfaces and white focus on dark promotional panels.
- Added browser regressions for all twelve category destinations and target sizes, mobile category filtering/search preservation/reset, and focus styling on light/dark surfaces.
- Validation passed: lint, TypeScript, 112 application tests, production build, all 40 browser tests (including axe scans, touch emulation, and eight responsive widths), all 18 refreshed desktop/mobile review captures, and diff whitespace checks.
- Direct visual comparison against the seven reference images, owner design approval, actual 200% browser zoom, manual screen-reader review, physical-device testing, and enabled-account browser interaction remain pending. Capture success is not visual acceptance; narrow-viewport reflow is not actual browser zoom.
- Authentication, private pricing, administration, and staff writes remain disabled by default. No hosted changes, provisioning, email sends, commits, or pushes performed.

## Dealer account rendering coverage — latest

- Added 15 mocked server-page rendering tests in `src/app/dealer/account/page.test.tsx` covering disabled authentication, missing/unverified sessions, current-user profile query scoping, approval/suspension states, profile errors, independent pricing/catalogue gates, formatted prices, contact-for-price fallback, escaped account fields, and logout messaging.
- Test environment overrides are restored after each case. These tests do not contact Supabase or validate hosted RLS, session revocation, or browser interaction.
- Validation passed: lint, TypeScript, 112 application tests, seven mocked security-probe tests, production build, and diff whitespace checks. Browser tests were not rerun for this test-only change.
- Enabled-authentication browser rendering/interaction, manual UI acceptance, and live backend verification remain pending. Authentication, private pricing, administration, and staff writes remain disabled by default. No hosted changes, provisioning, email sends, commits, or pushes performed.

## Draft creation and write-boundary review — latest

- Added protected draft-product creation with validated public fields, unique SKU/slug requirements, category selection, explicit confirmation, and forced draft/enquire/non-featured defaults. Submitted price and publication fields cannot expand the action payload; existing products are never upserted.
- Added focused product-schema tests and mocked server-page tests for owner auditing, draft creation, and public-detail editing. These exercise local rendering and authorization branches, not hosted permissions or enabled browser interaction.
- Styled textareas, keyboard focus, disabled controls, and confirmation checkboxes; corrected the browser SKU pattern.
- Strengthened the locally authored third migration so update timestamps strictly advance, including within one transaction. Added rollback-only stale-edit regression coverage. This migration and SQL suite remain unexecuted; local npm tests do not validate PostgreSQL behavior.
- Added staff workflow documentation in `docs/staff-catalogue-workflow.md`.
- Latest validation passed: lint, TypeScript, 97 application tests, seven mocked security-probe tests, production build, all 37 browser tests, and diff whitespace checks. Browser administration coverage tests disabled boundaries; enabled staff browser usability remains pending.
- Authentication, private pricing, administration, and staff writes remain disabled by default. No hosted changes, provisioning, email sends, commits, or pushes performed.

## Public product editor, audit viewer, and CSV milestone — historical milestone

- Added protected public-detail editing for name, brand, model, description, and bounded string specifications. Submitted private fields are excluded; confirmation and atomic last-seen timestamp checks prevent silent overwrites.
- Added owner-only audit viewer (latest 100 records) and authored rollback-only audit tests for role isolation, tamper denial, actor attribution, and retention. SQL remains unexecuted.
- Added browser-local CSV preview (1 MB / 2,000 rows), duplicate and formula-like SKU rejection, and protected stock/publication CSV export with 500-row reads, exact-count completeness checks, and no private prices. Export is not a transactional snapshot; bulk import writes remain unimplemented.
- Added `docs/stock-csv-workflow.md` and updated live verification/email instructions.
- Restored an accidentally overwritten pricing helper and verified the restored implementation with TypeScript, unit tests, and production build.
- Validation passed: lint, TypeScript, 71 application tests, seven mocked probe tests, production build, and the full 35-test browser suite. Subsequently all eight updated authentication-boundary tests passed, including the new disabled product-editor route. The expanded 36-test full browser suite has not yet been rerun.
- Authentication, pricing, administration, and writes remain disabled by default. No hosted changes, emails, accounts, commits, or pushes performed.

## Gated authentication, pricing, and staff implementation — historical milestone

- Added invitation/recovery token-based password setup (POST verification only), generic recovery requests, configured fixed origins, and email-template/live acceptance instructions in `docs/dealer-email-flows.md`.
- Added request-scoped, single-product dealer price lookup on the private account page only, with current dealer-status checks, RLS-based visibility, exact INR formatting, and a separate `DEALER_PRICES_ENABLED` gate. Public catalogue HTML/metadata remain price-free.
- Added staff-role verification and bounded staff catalogue pagination behind `STAFF_ADMIN_ENABLED`. Extended private/no-store, no-referrer, and noindex headers to dealer/admin routes.
- Added confirmed stock/publication editing behind `STAFF_WRITES_ENABLED`, atomic timestamp conflict detection, and migration `202611270003_product_audit.sql` for field-name-only, owner-readable product audit records capped at 10,000 and pruned to 90 days during product changes.
- Writes require the audit migration and live security verification before enablement. All feature flags remain disabled by default. No migrations, emails, account provisioning, or hosted writes performed.
- Historical validation before stock-edit changes: lint, TypeScript, 43 application tests, seven probe tests, production build, and 32 browser tests. Latest local results are recorded above; live/SQL tests and enabled-auth browser rendering remain pending.
- Still pending: full product forms, private price management/global visibility controls, dealer/staff provisioning, uploads/storage, CSV/bulk workflows, granular permissions, live SMTP/Auth checks, and staff handover.

## RLS regression expansion — latest

- Expanded rollback-only SQL coverage for authenticated users without membership, forged user metadata, denied self-registration, dealer inserts/deletes, same-session per-product visibility/archive changes, suspended staff writes, and authoritative-state checks after denied mutations.
- Validation passed: diff whitespace check, seven mocked probe tests, lint, TypeScript, 14 application unit tests, and production build. Browser tests were not rerun; these checks do not execute or validate SQL policies.
- `psql`, Docker, and Supabase CLI were not found on PATH. SQL execution remains pending against an explicitly approved disposable Supabase database; no tools requiring administrative privileges were installed.
- Authentication remains disabled. No hosted migrations, data/account changes, commits, or pushes performed.

## Backend verification preparation — latest

- Added `scripts/verify-anonymous-access.mjs`, a GET-only anonymous REST smoke probe using explicitly supplied public project configuration. It rejects privileged keys, checks unpublished-product visibility and protected-table access, and withholds response contents from logs.
- Added seven mocked probe tests and npm commands `test:security-probe` and `verify:anonymous`. These tests validate tooling only, not hosted RLS; empty tables do not prove access isolation.
- Added `docs/backend-verification.md` with disposable-database approval, rollback-only SQL execution, authenticated direct API matrix, same-session revocation, Auth configuration, and enablement gates.
- Corrected outdated authentication status in `supabase/README.md`. Current schema grants broad management to active staff; granular per-staff permissions remain unimplemented.
- Validation passed: seven probe tests, lint, TypeScript, and 14 existing unit tests. Production build and browser regressions were not rerun for this initial tooling/documentation change; the production build passed during the subsequent RLS expansion milestone above.
- Hosted probe, migration application, SQL execution, authenticated REST tests, and Auth configuration verification remain pending. Authentication remains disabled. No hosted data changes, account provisioning, invitations, commits, or pushes performed for this milestone.

## UI acceptance preparation — latest

- Added `playwright.review.config.ts` and a separate `tests/review/ui-review.spec.ts` suite, leaving normal browser regression coverage unchanged.
- Generated 18 desktop/mobile review captures at 390px and 1920px covering homepage, catalogue, filtered catalogue, product detail, empty search, missing product, disabled login, and open components/search panels.
- Added `docs/ui-acceptance.md` with a seven-reference mapping table, owner approval record, and manual actual-zoom, screen-reader, and physical-device procedures. Reference mapping and direct visual comparison remain pending; capture success is not visual acceptance.
- Validation passed: lint, TypeScript, production build, 14 unit tests, all 28 browser regressions, and all 18 review-capture tests.
- Owner authorised committing and pushing the updated plan, review configuration, capture suite, and acceptance checklist to `origin/main`.
- Authentication remains disabled. No hosted database changes, account provisioning, or invitations were performed. Generated review reports/screenshots remain ignored local artefacts.

## Catalogue regression milestone


- Owner authorised commit/push; storefront milestone `97e577a` and catalogue-regression milestone `bc4fa08` were pushed to `origin/main`.
- Added five browser regressions for filtered pagination, search-preserving category links and empty-state reset, malformed/clamped page parameters, disabled-auth account redirect and credential-form absence, and demo product placeholders/disabled enquiries/related products/noindex metadata.
- Lint, TypeScript, 14 unit tests, and all 28 Edge browser tests passed. The existing production build passed before this test/documentation-only follow-up.
- These preview checks do not prove live price secrecy or hosted RLS. Authentication remains disabled; no hosted migrations, provisioning, or invitations performed.
- Next UI acceptance work: direct comparison with the seven reference screenshots, actual browser zoom, manual screen-reader review, and physical-device testing. Live backend work requires reviewed schema/RLS/Auth verification first.

## Accessibility and touch validation

- Added automated axe WCAG-tagged scans at 390px and 1280px for six public routes and open navigation/search states, plus touch-emulated mobile category navigation and search tests.
- Improved utility-bar and inactive collection-button contrast; underlined breadcrumb links so they do not rely only on colour.
- Latest validation passed: lint, TypeScript, production build, 14 unit tests, and all 23 Edge browser tests. Configured axe scans reported no violations, not proof of full WCAG conformance.

- Manual screen-reader review, physical-device testing, actual browser zoom, direct reference-screenshot comparison, and authenticated account rendering remain pending. Authentication stays disabled. No hosted database changes were performed; pushes were completed in the later milestones listed above.


## UI repair validation — historical milestone

- Controlled navigation uses one open-panel state; desktop panels align to triggers, and mobile navigation uses in-flow accordion groups. Mobile search is in-flow and focuses its input on opening. Escape restores focus to a visible control.
- Removed obsolete reference-header CSS. Added `@playwright/test`, `playwright.config.ts`, and `tests/browser/responsive.spec.ts`; browser tests use locally installed Microsoft Edge and an automatically managed production server on port 3100.
- Validation passed: ESLint, TypeScript, 14 unit tests, production build, and all 20 Edge browser tests.
- Browser checks cover widths 320, 375, 390, 480, 768, 1024, 1280, and 1920; seven routes including empty/404 states and disabled account redirect; horizontal page overflow; single-panel behaviour; dropdown bounds/alignment; outside click; Escape focus; navigation dismissal; search keyboard flow; collection controls; scroll/breakpoint changes; and orientation/reflow.
- Repeat browser checks with `npm run build` followed by `npm run test:browser`. Edge must be installed; this configuration is environment-specific. Screenshots and traces are generated under ignored `test-results/`.

- Direct visual comparison with all seven reference screenshots, physical touch devices, actual browser zoom, full accessibility audit, and authenticated account rendering remain unverified. Narrow-viewport reflow is not an actual browser-zoom test. Representative category photos and unverified business details remain placeholders. No hosted database changes were performed; pushes were completed in the later milestones listed above.

## Owner Confirmation and Setup Progress

Latest owner decisions supersede conflicting proposal text below:
- Latest priority: build the UI first, closely matching Vedant Computers' retail storefront. Initial implementation includes a searchable header, category navigation/sidebar, promotional panels, category tiles, compact product cards, and responsive layouts with original demo illustrations. Mars branding, private pricing, and no-checkout scope remain intact.


- Catalogue/product UI refinement completed: search-preserving category sidebar, linked breadcrumbs, original product-detail illustrations, availability-specific labels, same-category related products, and disabled enquiry placeholders. Responsive styles added; lint, TypeScript, all six existing catalogue tests, and production build passed. Manual visual/accessibility acceptance remains pending. Basic authentication was implemented in a later milestone but remains disabled; staff administration is not implemented.
- Vedant's homepage fetch returned a verification screen; exact visual fidelity has not been verified. Seven owner reference screenshots are available in `vedant/`; direct visual comparison and manual browser/mobile review remain pending. Do not describe this initial approximation as an identical reproduction.
- Supabase-only backend approved.
- Clean, light retail design approved instead of the earlier dark/gaming direction.
- Peripherals included: monitors, keyboards, mice, headsets initially.
- GST treatment unconfirmed; show a pending-confirmation label, not an assumed tax rate or inclusion.
- Git identity: fullstackninjadev / fullstackninjadev@gmail.com.


- Repository: https://github.com/fullstack-ninja-dev/mars-computers.git. Owner-approved commits `97e577a` and `bc4fa08` have been pushed to `origin/main`.
- Node.js/npm/Git installed. Dependencies installed; TypeScript and production build passed. Lint configuration warning corrected; latest lint, TypeScript, unit tests, browser tests, and production build passed.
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



- [x] Supabase-only backend approved; no Sanity integration planned.
- [x] Twelve component/peripheral categories confirmed.
- Confirm GST-inclusive or GST-exclusive price presentation and whether all dealers use one price list; personalised tier pricing is not assumed.
- Provide business identity, location, opening hours, contacts, logo/images, and domain details.
- Select a commercial-eligible hosting provider and production SMTP solution after checking current terms and limits.
- Confirm staff count, dealer count, expected traffic, and backup responsibility.


Next steps: finish manual UI acceptance, then verify the live Supabase schema, RLS, and Auth configuration before enabling authentication or connecting private prices. Staff administration follows the verified backend foundation. No paid services are committed.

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