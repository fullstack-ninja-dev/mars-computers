# Supabase catalogue setup

## Current implementation

The website defaults to a synthetic demo catalogue. Live catalogue queries are implemented but have not been verified against an applied database schema.

No migrations have been applied by the assistant, and no prices or user accounts have been inserted.

## Apply migrations

Review and run these SQL files in order in your project's Supabase SQL Editor:

1. `migrations/202611270001_catalogue_foundation.sql`
2. `migrations/202611270002_catalogue_search.sql`
3. `migrations/202611270003_product_audit.sql`

The first migration is for a fresh project. Do not rerun it blindly against an existing schema. The second adds the generated full-text search column used by the website. The third adds bounded owner-readable product auditing and strictly advancing update timestamps; review and apply it before testing or enabling staff writes.

Keep the `private` schema out of the exposed API schemas. Do not disable RLS to resolve a failed query.

## Data requirements

Add categories before products, since products reference a category ID. Product category names should match the initial navigation:

Processors, Motherboards, Memory, Graphics cards, Storage, Power supplies, Cases, Cooling, Monitors, Keyboards, Mice, Headsets.

Products must have `status = 'published'` to appear publicly. Product availability is one of `in_stock`, `limited_stock`, `out_of_stock`, or `enquire`. Specifications currently render string values only.

Insert approved data through trusted project administration while the staff interface is being developed. Do not enter real confidential prices until RLS has been tested. No automatic demo seed is applied to the hosted project.

## Enable live mode

Configure `CATALOGUE_SOURCE=supabase` in your local environment or hosting configuration. It is a server-side setting and must not use a NEXT_PUBLIC_ prefix.

The public settings are `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. The supplied public project values are currently configured as fallbacks.

Restart the server and rebuild a production deployment after changing the data source. Use `CATALOGUE_SOURCE=demo` to explicitly return to synthetic fixtures.

Live mode never silently falls back to demo products. Database failures show an unavailable-catalogue error. An empty published catalogue shows no matching products. The website does not distinguish database failure from out-of-stock by presenting either as stock availability.

## Access verification before launch

Test direct REST requests using anonymous, approved dealer, unapproved dealer, suspended dealer, staff, and owner identities.

Verify:
- Only published products are visible anonymously.
- No anonymous read or write access to prices, dealer profiles, staff roles, or pricing controls.
- Dealers cannot approve themselves, change staff roles, or update prices.
- Hidden product prices and the disabled global toggle cannot be bypassed.
- Suspended accounts lose price access even if their login session still exists.
- Staff and owner permissions match the intended roles.

Local unit tests cover catalogue/authentication helpers and public product mapping, not hosted RLS, real database pagination, or security guarantees. The mocked anonymous-probe tests likewise validate tooling, not the hosted database.

## Rollback-only SQL security regression tests

`tests/catalogue_rls.sql` exercises the actual grants and RLS policies after all three migrations are applied. Run it as the database's trusted `postgres` role against a disposable Supabase development database only. It creates synthetic Auth users, catalogue rows, prices, and an assertion helper within one transaction, then rolls everything back. Fixed fixture IDs intentionally fail on collision instead of overwriting data.

Use a SQL runner configured to stop on the first error (for psql, enable `ON_ERROR_STOP`). Run the entire file in a single connection. Success means reaching the final `ROLLBACK` without errors; a failed assertion is not a passing test. If a runner stops early, roll back the transaction or close that connection before continuing. Do not run individual sections or commit the fixtures. Do not use production, real dealer identities, or real prices.

Authored coverage includes anonymous published-product reads and protected-table denial; membership-free users and forged user metadata; approved, unapproved, and suspended dealer access; hidden, draft, archived, and missing prices; global visibility; same-session per-product visibility/archive changes, suspension, and approval revocation; profile isolation; denied self-registration, self-approval, role escalation, inserts, and deletes; staff price editing; owner staff suspension; suspended staff read/write denial; and authoritative-state checks after denied mutations. This coverage remains unexecuted until the SQL suite runs successfully against an approved disposable database.

The SQL suite has been authored but has not been executed against Supabase. It does not replace direct REST tests, authentication/session tests, storage tests, browser checks, or public-cache/metadata inspection. Never infer hosted security from unit tests or SQL review alone.

## Backend verification tooling and next milestone

See `../docs/backend-verification.md` for the staged database, REST, Auth, and enablement checklist. Run `npm run test:security-probe` for mocked local probe tests. With the project URL and public key set in the invoking process, `npm run verify:anonymous` performs read-only anonymous REST checks. It does not load environment files automatically, seed data, apply migrations, or prove RLS on empty tables.

Basic dealer login/logout, proxy session refresh, and the minimal protected account-status page are implemented but disabled by default. The request-scoped server client allows cookie writes only when explicitly used from Server Actions; proxy refresh handles cookies before Server Component rendering.

Hosted migrations, SQL/RLS execution, authenticated direct API tests, and Auth configuration review remain pending. Invitation/password setup, recovery, private account price lookup, and initial staff catalogue workflows are implemented behind disabled gates; implementation is not evidence of hosted security. Full administration and storage policies remain incomplete. Keep authentication and protected-feature gates disabled until their respective verification requirements pass.

Hosted execution requires explicit approval of a disposable target and locally available database/project-administration access. Project-link metadata alone is not permission to modify that project. Never place database passwords, privileged keys, or session tokens in this document or terminal command arguments.