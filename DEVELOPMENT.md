# Development milestones

## 1. Initial scaffold — source created, build validated
- Next.js App Router, TypeScript, Tailwind CSS, ESLint configuration.
- Responsive homepage, catalogue search/category filtering/pagination, product details.
- 1,200 synthetic demo records; no confidential prices.
- Dealer-access information page explicitly states login is not implemented.
- Initial Supabase migration and setup documentation.
- Node.js/npm/Git installed; dependency installation completed with zero reported vulnerabilities and a generated lockfile.
- TypeScript and production build passed. Minor lint configuration warning fixed; final rerun pending.
- Owner approved Supabase-only, clean retail design, and peripherals; GST label pending confirmation.
- Public Supabase client foundation added. The initial raw HTTP probe returned 401, but the subsequent supabase-js request reached PostgREST and returned PGRST205 (public.categories missing). Public settings work for that request; review/apply the migration before integration. Both Supabase packages are installed; lint and TypeScript checks pass.
- Pending: browser review, automated tests, SQL/RLS tests, and initial local commit. No remote push requested.

## 2. Supabase integration
- Apply reviewed migrations to a development project.
- Generate TypeScript database types.
- Add request-scoped server clients and browser clients using the public key.
- Replace demo repository with indexed, paginated published-product queries.
- Keep private schema unexposed; test grants and RLS with direct API requests.
- Add image records, storage policies, public contact settings, and bounded audit records.

## 3. Authentication and protected pricing
- Staff-created invitations only; disable public signup.
- Implement invitation acceptance, login/logout, recovery, and session handling using current Next.js/Supabase guidance.
- Bootstrap owner through trusted administration.
- Test current approval/active state, account isolation, and role-escalation attempts.
- Retrieve dealer prices separately, without shared caching.
- Implement global/per-product visibility; no price sorting/filtering when unauthorised.
- Verify prices never enter public metadata, HTML, indexes, or shared caches.
- Configure and test production SMTP before sending real invitations.

## 4. Staff administration
- Protected product/category forms and specification validation.
- INR price editing, stock status, publication, global toggle.
- Image size/type limits and pre-upload optimisation.
- Dealer creation/approval/suspension; owner-only staff permissions.
- CSV preview/import/export and bulk stock/price updates.
- Sensitive change records and destructive-action confirmations.
- Non-developer acceptance testing and handover guide.

## 5. Validation and launch
- Add automated repository/form tests and Playwright catalogue/auth/admin flows.
- Test anonymous/unapproved/suspended/approved/staff/owner identities against database policies.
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