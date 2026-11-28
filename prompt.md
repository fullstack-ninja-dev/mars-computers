# Mars Computers — Website Build and UI Repair Prompt

## Your role

Act as a senior frontend engineer, UI designer, and full-stack security engineer. Work directly in this repository, inspect the existing code before editing, and implement working changes rather than merely suggesting them.

Read `plan.md`, `DEVELOPMENT.md`, `package.json`, and the current application before beginning. Preserve existing work and do not overwrite unrelated changes. Do not push commits, apply hosted database migrations, provision users, or send invitations without explicit approval.

## Immediate priority

Finish and repair the screenshot-based responsive UI before continuing backend milestones.

Known defects reported by the owner:
1. Desktop dropdown panels are not correctly aligned.
2. The component and peripheral menus can both remain open at once.
3. The website is not properly responsive on mobile.

Fix the root causes. Do not keep stacking contradictory CSS overrides or rely on click listeners that compete with native `<details>` behaviour.

## Reference design

Seven desktop reference screenshots are in the repository:
- `vedant/1.png`
- `vedant/2.png`
- `vedant/3.png`
- `vedant/4.png`
- `vedant/5.png`
- `vedant/6.png`
- `vedant/7.png`

Use these as the authoritative visual reference for the Vedant Computers layout. Inspect all seven before designing. If image tools cannot display them, try available local analysis tools and explain the inspection limitation honestly. OCR and colour extraction alone are not equivalent to visual verification.

Match the reference's layout, density, section order, typography proportions, spacing, header behaviour, category presentation, product grids, and footer as closely as possible.

Reference observations from previous local analysis:
- Light grey page background, approximately `#f7f7f7`.
- Compact, light horizontal header that remains visible while scrolling.
- Wide hero banner.
- Promotional rows.
- Centred “Shop by Category” section with six categories on desktop.
- Centred product collection controls and four-column product cards.
- Brand section and multi-column footer.

Keep original Mars Computers branding. Do not copy Vedant's logo, phone number, address, offer text, discounts, shipping promises, ratings, or other unverified business claims. Use supplied or licensed product imagery; otherwise use clearly labelled demo artwork. Do not pretend placeholder artwork matches the reference's real product photography.

The screenshots are desktop references. Design a deliberate mobile adaptation rather than shrinking the desktop layout.

## Required navigation repair

Implement one accessible, controlled navigation component.

### State and interactions
- Use one authoritative open-panel state, such as `null | components | peripherals | search`.
- Opening one panel closes every other panel.
- Do not combine independent native `<details>` open states with a separate competing state model.
- Close panels on outside pointer interaction, Escape, successful navigation, and applicable viewport changes.
- Escape returns focus to the control that opened the panel.
- Triggers must be real buttons with `aria-expanded` and `aria-controls`.
- Use ordinary navigation links; do not add ARIA menu roles unless their full keyboard interaction model is implemented.
- Hidden panels must not remain focusable.
- Preserve visible keyboard focus and sufficient touch targets.

### Desktop
- Place dropdown panels relative to their corresponding trigger or a well-defined header container.
- Align the panel top with the actual bottom of the navigation row.
- Keep panels inside the viewport and above page content.
- Do not use a fixed `top: 118px` or another guessed screen coordinate.
- Provide a reasonable maximum height and scrolling when needed.
- Keep the logo, navigation, search, and account controls aligned.
- Avoid header wrapping at intermediate desktop widths; switch to the compact navigation when space is insufficient.

### Mobile and tablet
- Provide a labelled menu toggle and an intentional collapsed menu.
- Display component/peripheral groups as full-width accordion sections inside the mobile menu.
- Permit only one category group to be expanded at a time.
- Keep search comfortably usable within the available width.
- Close mobile navigation after choosing a link.
- If using a modal drawer, implement focus trapping, background inertness, Escape dismissal, focus restoration, and scroll locking with cleanup. Prefer a simpler in-flow collapsible panel if a modal is unnecessary.
- Header and panels must not create horizontal page overflow.
- Do not hide navigation links merely to make the layout fit.
- Do not use an overflow-hidden rule to conceal a broken layout.
- Handle orientation changes and browser zoom.

## Responsive UI requirements

Review every page, not only the header:
- Homepage.
- Catalogue and filters.
- Product details and specification tables.
- Dealer login and account status.
- Footer and empty/error states.

Test widths of 320, 375, 390, 480, 768, 1024, 1280, and 1920 pixels.

Expected adaptations:
- Product grids: two columns on typical mobile when readable, one column where required on very narrow screens, and four columns on desktop.
- Category grids: six columns on desktop and a readable compact mobile arrangement.
- Hero copy and artwork must not collide, clip text, or force horizontal scrolling.
- Promotional cards should stack or simplify intentionally on small screens.
- Product names should wrap naturally without overlapping price notices or actions.
- Catalogue filters must remain available and labelled on mobile.
- Tables should wrap or use a labelled contained scroll region, not overflow the page.
- Footer columns should stack cleanly.
- Sticky headers must not obscure anchor destinations or focused content.
- Maintain consistent content gutters and section spacing.
- Support keyboard navigation, reduced motion, and 200% zoom.

## Confirmed business scope

Mars Computers is a dealer-oriented parts catalogue, NOT an online checkout shop.

Included categories:
- Processors.
- Motherboards.
- Memory.
- Graphics cards.
- Storage.
- Power supplies.
- Cases.
- Cooling.
- Monitors.
- Keyboards.
- Mice.
- Headsets.

Do not add cart, checkout, payment, delivery, orders, reservations, laptops, prebuilt systems, or a working PC builder. Compatibility-aware PC building is planned for a later phase.

Public visitors can browse products, specifications, and informational availability. Prices are private.

No open dealer self-registration. Staff provision and approve dealer accounts.

When a price is unavailable or hidden, show “Contact for price,” never zero.

Currency is INR using Indian formatting. GST treatment is unconfirmed: display a pending-confirmation label; do not assume an inclusion rule or tax rate.

Verified contact details, real product data, logo assets, licensed photography, opening hours, domain, and hosting information are still pending. Keep contact actions inert and clearly labelled until supplied.

## Stack and existing implementation

Use the installed versions of:
- Next.js App Router.
- TypeScript.
- React.
- Tailwind CSS / existing project CSS.
- Supabase as the only backend.
- Zod validation.
- Vitest for existing tests.

Do not switch frameworks or add a commerce platform, CMS, or separate API service.

The repository already contains:
- A public demo catalogue with 1,200 synthetic records.
- Search, category filters, and server-side pagination.
- Public-only Supabase catalogue queries.
- Product detail pages.
- Screenshot-informed homepage components.
- Basic server-side dealer login/logout, session refresh, and account status.
- Authentication disabled by default via `DEALER_AUTH_ENABLED`.
- Auth and catalogue unit tests.
- SQL migrations and RLS tests that still need live verification.

Inspect the actual repository to confirm current state. Documentation may contain historical sections; do not treat old roadmap statements as completed functionality.

## Security requirements

These must remain intact during UI work:
- Confidential prices must never appear in public HTML, metadata, client bundles, static JSON, logs, search indexes, or shared caches.
- Public product records and private prices belong in separate tables.
- Enforce permissions through PostgreSQL RLS and explicitly authorised server operations, not CSS or client state.
- Dealer access requires current approved and active database status.
- Global and per-product visibility controls remain authoritative.
- Do not trust user-editable metadata for staff roles or dealer approval.
- Do not use service-role credentials in the browser.
- Do not retrieve dealer prices in UI mockups.
- No price sorting/filtering or indirect total disclosures for unauthorised users.
- Keep account and price responses private and uncached.
- Keep authentication disabled until Supabase schema, RLS, Auth settings, and live tests are verified.
- Disable public signup at Supabase before enabling staff-only onboarding; having no signup page is insufficient.
- Do not fabricate backend success for forms that are not connected.

## Implementation approach

1. Inspect screenshots, current header components, layout, CSS, and public pages.
2. Identify conflicting selectors and duplicate state ownership.
3. Replace the broken navigation with one controlled component.
4. Consolidate header and responsive styling rather than accumulating patches.
5. Refine the homepage and all public-page mobile layouts.
6. Add appropriate interaction and regression tests.
7. Run automated checks and real browser testing.
8. Update `plan.md` and `DEVELOPMENT.md` accurately.

Keep server catalogue fetching server-side. Do not convert the entire application to a client component merely to implement navigation.

Do not download all 1,200+ products to the browser. Public product tabs should either clearly operate on a small preview or use paginated server queries. Do not claim a collection represents true bestsellers or new arrivals without supporting data.

## Acceptance tests

### Navigation
- Open Components, then Peripherals: only Peripherals is visible.
- Open a category group, then Search: only Search is visible.
- Outside click closes the open panel.
- Escape closes it and returns focus appropriately.
- Following a link closes navigation.
- Mobile menu works with touch and keyboard.
- Dropdowns remain correctly aligned after scrolling, resizing, and zoom.
- No two menu panels are visible at once.

### Layout
- No page-level horizontal overflow at any target width.
- Mobile header controls do not overlap.
- Panels fit the viewport and have reachable content.
- Hero text, category artwork, cards, tables, filters, and footer remain usable.
- Compare rendered desktop screenshots with `vedant/1.png` through `vedant/7.png`.
- Verify focus visibility, contrast, touch targets, heading structure, and reduced-motion behaviour.

### Engineering
Run and report:
- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`

Use browser automation when available to assert layout bounds and navigation interactions. Add a suitable testing tool if needed and consistent with project constraints; disclose dependency changes. Unit tests and a successful build do not prove visual correctness or database security.

## Completion report

Report:
- What was changed.
- Which specific owner-reported glitches were fixed.
- What automated and browser checks actually ran.
- Which checks remain unverified.
- Any remaining placeholder assets or backend blockers.

Never claim “pixel-perfect,” “fully mobile responsive,” or “all glitches fixed” without corresponding visual and interaction verification.