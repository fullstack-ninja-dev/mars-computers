# Backend verification gate

Status: local verification tooling authored; hosted schema, RLS, REST, and Auth verification remain pending. Keep `DEALER_AUTH_ENABLED` disabled and the catalogue in demo mode until the relevant gates pass. Manual UI acceptance remains a separate prerequisite for release.

## 1. Review and prepare a disposable database

- Confirm project ownership and explicitly approve the target before applying anything.
- Use a disposable Supabase development project, not production.
- Review all three migrations in `supabase/migrations/` in order, including product auditing before enabling staff writes. The foundation migration is for a fresh schema only.
- Keep `private` out of exposed API schemas. Never disable RLS to fix queries.
- Do not use real prices or dealer details as test fixtures.
- Bootstrap test owner/staff membership only through trusted project administration. JWT user metadata must never grant roles.
- Current foundation gives all active staff catalogue, price, dealer, and settings management; only owners manage staff membership. Per-staff granular permissions are not implemented and must be reviewed before administration expands.

## 2. Execute database policy tests

Run the entire `supabase/tests/catalogue_rls.sql` in one trusted postgres connection with stop-on-error enabled. All fixtures and its helper must reach the final rollback. On error, roll back or close the connection. Record date, migration versions, target environment (no credentials), runner, and result.

This test is not executed by npm tests. A reviewed SQL file is not a passing policy test.

## 3. Run the read-only anonymous REST probe

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the invoking process, then run `npm run verify:anonymous`. The script reads process environment only; it does not load `.env` files automatically. Use a publishable or legacy anon key, never a secret/service-role key.

The probe:
- Sends only GET requests, with no dealer session, redirects, or response-body logging.
- Requires a working public products endpoint.
- Rejects any returned unpublished product.
- Requires each protected-table query to return SQL permission denial or an empty array.
- Fails on missing tables, invalid keys, unexpected response formats, or connectivity errors.

Empty tables can make permissive policies look secure. This smoke check cannot prove isolation on its own. Run seeded SQL and controlled direct API tests as well. The probe may inspect a hosted project only with its supplied public configuration; it performs no provisioning or writes.

`npm run test:security-probe` tests the probe locally using mocked responses. It does not contact Supabase.

### Read-only catalogue pagination probe

After approval and migration application, populate a disposable project with 101–2,000 published synthetic products. With the same public configuration in the invoking process, run `npm run verify:pagination`. It does not load environment files automatically.

The probe makes anonymous GET requests selecting only product IDs and publication status, ordered by ID in pages of 100. It requires exact Content-Range counts, complete pages, stable counts, strictly increasing unique UUIDs and published-only results. Empty/single-page catalogues and catalogues above the bound fail rather than count as multi-page evidence. Response bodies and identifiers are not logged.

This checks REST offset pagination only, not application search/filter mapping, query performance, role isolation or a transactional snapshot. Stable counts cannot detect every concurrent replacement. Run against stable synthetic fixtures and separately exercise the application's live catalogue/search/filter queries. `npm run test:security-probe` includes six mocked pagination tests; these do not contact Supabase.

## 4. Controlled authenticated API matrix

Use synthetic accounts and known synthetic rows in the disposable project. Never paste tokens into documentation, terminal command history, screenshots, or issue reports. Use the public key plus each account's real Auth session, not a service-role key or fabricated JWT. Exercise actual REST requests independently of UI:

| Identity / change | Required result |
| --- | --- |
| Anonymous | Published catalogue only; no private prices or account/control records |
| Signed-in account without dealer/staff membership | No prices; no protected writes |
| Approved active dealer | Only published, non-null, dealer-visible prices while global visibility is enabled |
| Dealer reading another profile | No other dealer rows |
| Unapproved / suspended dealer | No private prices |
| Dealer role/self-approval/price/settings writes | Denied or zero affected rows; authoritative data unchanged |
| Contact-only / draft / archived / missing-price product | No dealer price |
| Disable global visibility in trusted administration | Same dealer session immediately loses price access |
| Revoke approval / suspend dealer | Same session immediately loses price access |
| Active staff | Intended catalogue, price, dealer, settings management; cannot create/promote staff |
| Owner | Can manage staff membership |
| Suspend staff | Same session loses management and confidential-price access |

Record HTTP status, row counts, and pass/fail only. Confirm stored state after denied mutations. Mutating tests need separate approval and a disposable target; the anonymous probe does not perform them.

## 5. Supabase Auth configuration review

Verify in project administration:
- Public email signup is disabled; self-registration via direct Auth API is rejected.
- Anonymous Auth and unused login providers are disabled.
- Site URL and redirect allowlist contain only intended development/production origins, with no broad production wildcards.
- Verify invitation/password setup and recovery against live Auth and custom email templates before dealer onboarding. Gated forms/actions and local tests exist; delivery, token expiry/reuse, abuse controls, and cross-device session revocation remain unverified. See `dealer-email-flows.md`.
- Production SMTP, sender identity, rate limits, and delivery are verified before invitations/recovery are used. Do not assume default email delivery is production-ready.
- Staff MFA policy and enforcement are decided before privileged administration launches.
- No secret/service-role key appears in browser code, public environment variables, logs, or committed files.

Login/logout, request-scoped server clients, proxy session refresh, and the minimal account-status page already exist behind a disabled feature flag. They are not evidence that hosted Auth configuration is safe.

## 6. Enable only after evidence

After schema, SQL, direct API, and Auth gates pass, test enabled login/account rendering, logout, refresh, session expiry, invalid credentials, and suspended/unapproved account messaging in development. Inspect responses for private data and shared-cache leakage.

Private account price lookup, invitation/password setup, recovery, staff catalogue/status editing, owner audit viewing, local CSV preview, and bounded stock CSV export are implemented behind disabled gates. Test their enabled rendering and real permissions before use. Storage, full product forms, dealer/staff provisioning, private price management, and bulk import writes remain pending. Do not enable features merely because an anonymous smoke probe passes.

Verify owner-only audit reads, denied direct audit writes, actor attribution, retention, and atomic rollback if an audit trigger fails. Stock/publication edits must reject stale timestamps. CSV exports must deny unauthorized requests and fail rather than silently truncate; exports are not transactional snapshots.

## Evidence record

| Gate | Status | Evidence |
| --- | --- | --- |
| Migration review / disposable target approval | Pending | |
| Applied schema and database pagination | Pending | |
| Rollback-only SQL suite | Pending | |
| Hosted anonymous REST probe | Pending | |
| Authenticated REST matrix / same-session revocation | Pending | |
| Auth signup/provider/redirect configuration | Pending | |
| SMTP, invitation/recovery templates and delivery | Pending live verification and abuse controls | |
| Enabled-auth/admin/pricing browser and cache checks | Pending | |
| Audit policies, retention, edit conflicts and export completeness | Pending database/live verification | |
| Owner release approval / manual UI acceptance | Pending | |

Do not put secrets, private amounts, or personal account information in this record.