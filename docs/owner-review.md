# Owner review queue

Routine local implementation continues without waiting for feedback. This file records decisions and checks to review later; an unchecked item is not approval or a passed test.

## Current defaults

- Dealer-oriented parts catalogue only: no cart, payments, delivery, reservations, laptops, prebuilts, or working PC builder.
- Twelve confirmed component/peripheral categories; Mars branding and light retail styling.
- Public product information only; private prices remain separate and protected.
- Demo data, noindex metadata, inactive contact destinations, and disabled protected-feature gates remain in place.
- Guided specification templates are convenience inputs for public string specifications, not manufacturer verification or compatibility rules. Staff select the template explicitly; selecting it never changes the product category.
- No paid provider, production tax rule, legal approval, or real business detail is assumed.

## Review when convenient

- [ ] Compare all seven reference screenshots and approve the visual direction using `docs/ui-acceptance.md`.
- [ ] Perform actual 200% browser zoom, manual screen-reader, and physical-device checks.
- [ ] Supply verified business identity, address, hours, contacts, branding, product information, photographs and usage rights.
- [ ] Confirm GST inclusion/exclusion and whether all approved dealers share one price list.
- [ ] Confirm staff/dealer counts, traffic expectations, backup ownership and recovery expectations.
- [ ] Review the draft privacy notice and approve production legal content.
- [ ] Select commercial-eligible hosting, domain and production SMTP after reviewing terms and quotas.
- [ ] Verify guided specification wording with staff using synthetic products; no compatibility guarantee is intended.

## CSV comparison decisions and review

- Read-only database comparison is implemented separately from local file preview. Sending CSV requires an explicit confirmation; no import write is connected.
- SKU matching is exact and case-sensitive. Case-insensitively ambiguous catalogue SKUs are rejected rather than guessed.
- Comparisons are capped at 2,000 catalogue products / CSV rows, show 25 detail rows, and are not transactional snapshots.
- [ ] Staff review the comparison wording and missing-SKU handling using synthetic data after backend verification.
- [ ] Verify enabled comparison interaction, current staff revocation, response privacy and completeness against the disposable verification database.
- [ ] Complete transactional stale-row detection, atomic updates and audit/security tests before implementing or enabling bulk import writes.

## External operations and release blockers

Local implementation and tests do not authorize or prove hosted security. Hosted migrations, provisioning, invitations, email delivery and pushes are not performed as part of routine local work.

- [ ] Identify and explicitly authorize a disposable verification database before hosted migration/data operations.
- [ ] Execute SQL RLS and direct API access tests, including current-status revocation and private-price secrecy.
- [ ] Verify disabled public signup, invitation/recovery configuration, abuse controls and SMTP.
- [ ] Complete enabled dealer/staff browser acceptance against verified backend behavior.
- [ ] Approve production content and launch separately before removing demo/noindex safeguards or enabling protected features.

See `plan.md` for implementation status and `docs/backend-verification.md` for backend prerequisites.