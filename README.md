# Mars Computers

Next.js / TypeScript / Tailwind development preview for a dealer-oriented parts catalogue.

## Current status

Implemented in source:
- Light retail homepage, controlled responsive navigation, and twelve parts/peripheral categories with attributed representative photos (not exact demo-model images).
- Monitors, keyboards, mice, and headsets included; no checkout.
- GST treatment labelled pending confirmation.
- Public-only Supabase catalogue query code, with demo mode active by default; hosted integration remains unverified.
- Server-rendered search, category filtering, and pagination over 1,200 synthetic demo products.
- Product details, related products, empty/missing-product handling, and a dealer-access page.
- Basic server-side dealer login/logout, session refresh, and protected account status, disabled by default via `DEALER_AUTH_ENABLED`.
- 14 passing unit tests and 28 passing Edge browser tests, including axe scans, catalogue pagination/edge cases, and disabled-authentication boundaries.
- Public product types with no price fields.
- Initial Supabase migration separating products, prices, dealer profiles, staff, and pricing controls.
- Default noindex metadata to keep demo content out of search engines.

Not implemented:
- Verified live database integration or image uploads. Public Supabase query code is implemented, but the hosted schema and policies still need verification.
- Invitation acceptance, password recovery, and verified live authentication. Keep authentication disabled until schema, RLS, and Auth settings (including disabled public signup) are verified.
- Staff admin panel, bulk imports, or dealer provisioning.
- Applied/tested hosted RLS policies, production email, or deployment. Rollback-only SQL security tests are authored but not executed.
- PC builder (later phase), payments, checkout, or delivery.

Latest validation: lint, TypeScript, 14 unit tests, and all 28 Edge browser tests passed. The production build passed before the test/documentation-only follow-up. Automated axe scans are not proof of full accessibility conformance. Direct reference-image comparison, actual browser zoom, screen-reader review, physical-device testing, and enabled-authentication rendering remain pending.

The earlier read-only Supabase probe reported PGRST205 because public.categories was missing. No hosted migrations or account provisioning have been performed.

With owner approval, storefront milestone `97e577a` was committed and pushed to `origin/main` at https://github.com/fullstack-ninja-dev/mars-computers.git.

## Local prerequisites

Install Node.js 22.12+ (or compatible current LTS) for the installed test dependencies, and Git for Windows using their official installers. Restart VS Code afterward so its terminal inherits the updated PATH.

From this project directory, run `npm install`, then `npm run dev`. Open http://localhost:3000.

Before committing or deploying, run `npm run lint`, `npm run typecheck`, and `npm run build`. Commit the generated package-lock.json after a successful install. The dependency ranges are an initial proposal; review the resolved versions, compatibility, and security updates during installation.

The demo catalogue needs no credentials. Its data is generated on the server and only a page of cards is rendered. It is an in-memory development fixture, not a production database query or a scalability guarantee.

## Environment configuration — later integration

The editor refused access to `.env.example` as a security restriction; no template was created or retried. Configure environment variables locally yourself, or through your hosting provider:

| Variable | Purpose |
| --- | --- |
| NEXT_PUBLIC_SUPABASE_URL | Supabase project URL |
| NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY | Public/publishable Supabase API key |
| SUPABASE_SECRET_KEY | Server-only privileged key for explicitly authorised dealer provisioning |
| NEXT_PUBLIC_SITE_URL | Approved base URL for auth redirect validation |

Create `.env.local` locally when integration begins; it is ignored by Git. The browser-client foundation reads public variables with the owner's supplied public project configuration as a fallback. Live catalogue mode uses a request-scoped server client; catalogue pages do not use the browser client. A publishable key is intentionally public, but privileged credentials must never be included in that configuration. Never put a privileged key in a NEXT_PUBLIC_ variable, a browser component, chat, or source control. Public keys are not an authorisation boundary; correctly tested RLS policies are mandatory.

## Catalogue data source

`CATALOGUE_SOURCE` defaults to `demo`. Set it to `supabase` to query published products from the database after applying both migrations. Restart the server and rebuild the production deployment after changing modes.

Live mode uses explicit public-field selection, indexed full-text search, and database pagination. It never silently substitutes synthetic products on a database failure. Product prices are not queried. Category navigation currently uses the initial fixed category list.

Run `npm run test` for the 14 catalogue and login-action unit tests. Run `npm run build` then `npm run test:browser` for browser regressions; the configuration requires Microsoft Edge. Tests, lint, TypeScript, and production build passed for this milestone. These checks do not verify hosted RLS or complete authentication.

See `supabase/README.md` for migration order and live-mode setup. Neither migration has been applied by the assistant.

## Database foundation

Review `supabase/migrations/202611270001_catalogue_foundation.sql` before applying to a fresh Supabase project. It is a first migration, not a complete production schema or verified security implementation.

- Public users may select published products and categories.
- Private prices live in a separate table with no anonymous grant.
- Dealers must be approved and active, the global toggle must be on, and the product must permit dealer pricing.
- Staff manage the catalogue and dealer profiles; owners manage staff roles.
- Staff role and dealer approval changes are not allowed through dealer self-editing.
- Bootstrap the first owner only via trusted project administration. Do not let the website assign its own initial owner.
- Keep the private schema out of the exposed API schemas.
- Storage policies, contact settings, audit retention, compatibility attributes, and CSV import support remain to be added.

Test with anonymous, approved, unapproved, suspended, staff, and owner identities before any real prices are imported. Include direct REST requests and cross-user access attempts. Do not rely on SQL review alone.

## Initial commit — after tools and checks are available

1. Check Git identity with `git config user.name` and `git config user.email`.
2. If absent, configure the owner's supplied name/email locally; do not invent an identity.
3. Run installation and all checks above.
4. Run `git init` if this directory is not already a repository.
5. Inspect `git status` and staged changes, ensuring no credentials are included.
6. Stage source/configuration, documentation, SQL, and package-lock.json.
7. Commit with message: `chore: initialise Mars Computers catalogue scaffold`.
8. Confirm the resulting commit hash and clean status.

Do not assume a remote repository exists; nothing should be pushed until the owner supplies or approves one.

## Needed from the owner

Confirmed:
- Tools installed; Git identity supplied as fullstackninjadev / fullstackninjadev@gmail.com.
- Peripherals included.
- Supabase-only backend and clean retail design approved.
- GST treatment remains pending; use a label without assuming inclusion or rate.

Next:
- Review and apply the Supabase foundation migration; the JavaScript-client test reports a missing public.categories table, not a rejected key.
- Confirm GST treatment before real pricing is published.

Before live integration:
- Create a Supabase project; configure URL and keys locally, not in chat.
- Supply the first owner/staff email and confirm dealer invitation workflow.
- Choose a production email provider; Supabase default email must not be assumed sufficient.

Before launch:
- Real catalogue CSV, verified specifications, permitted product photos, and prices.
- Logo, store address, hours, verified phone/WhatsApp/email, and legal business details.
- Domain and a commercial-eligible hosting provider.
- Ownership of backups and service accounts.

## Development roadmap

See `DEVELOPMENT.md` for implementation milestones and checks, and `plan.md` for the requirements and free-tier tradeoffs. Its revised section is authoritative; the archived original proposal is historical only.