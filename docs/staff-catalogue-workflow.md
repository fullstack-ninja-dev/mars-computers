# Staff catalogue workflow

## Status and enablement

Draft creation, public-detail editing, stock/publication edits, owner audit viewing, CSV preview, and stock/publication export are implemented locally. Authentication and administration remain disabled by default. Mocked page/action tests and disabled-route browser tests do not establish live database security or enabled browser usability.

Before enabling staff writes:
- Apply reviewed migrations, including product auditing, to a disposable development database and execute the rollback-only SQL suite.
- Verify direct API grants/RLS, active staff and owner permissions, suspended-account denial, audit retention, and stale-edit conflicts.
- Verify enabled forms with synthetic accounts, including narrow-screen and keyboard interaction.
- Review MFA enforcement and granular staff permissions. The current database grants broad catalogue, dealer, pricing, and settings permissions to active staff; application controls are not substitutes for API policies.
- Enable the server-only authentication, live catalogue, administration, and write gates only after their verification requirements pass.

## Create a draft

1. Open `/admin` and choose **Create draft product**.
2. Enter a unique SKU and lowercase hyphenated URL slug. Choose an existing category.
3. Supply verified public name, brand, model, description, and specifications.
4. Confirm the details are suitable for public display and submit.

Creation always starts with `draft` publication, `enquire` availability, and no featured placement. It inserts no price. Duplicate SKU/slug, invalid category, or database errors prevent creation; the workflow never overwrites an existing product.

Category creation, category changes, SKU/slug changes, and image uploads are not supported yet. Guided specification templates are available for all twelve confirmed categories.

## Review public details

Use **Review or edit public details** beside a product. These fields become public when published. Never put confidential prices, dealer information, credentials, or internal notes in them.

Choose a field template matching the product category, then enter verified manufacturer specifications in the labelled guided inputs. Template selection does not change the product category or erase existing/custom values. No defaults are invented, and these public strings do not validate component compatibility.

Advanced JSON remains available for custom keys and deletions. Specifications allow at most 50 string values, 100 characters per key, 1,000 characters per value, and 20,000 JSON characters total. Nested objects, arrays, numeric values, and reserved prototype-related keys are rejected. Invalid existing JSON is preserved and opened for repair instead of silently rewritten. Oversized guided edits announce an error and preserve the previous payload. At 50 entries, new guided keys are disabled while existing keys remain editable.

These controls have local helper, rendering and isolated DOM interaction coverage; enabled staff browser usability and hosted write/security verification remain pending.

The editor does not accept price or membership changes. It does not change category, SKU, or URL slug.

## Stock and publication

On `/admin`, select publication and availability, confirm, and save:
- `draft`: hidden from public catalogue.
- `published`: publicly visible; does not itself enable dealer pricing.
- `archived`: hidden from public catalogue.
- Availability is a label, not an inventory count or checkout reservation.

Verify product details and actual availability before publishing. Archive rather than deleting; no delete interface is provided.

## Conflicts and errors

Edits match the product's last-seen `updated_at` timestamp. If another update happened or access was revoked, the action does not claim success. Reload and review current values before retrying; do not repeatedly resubmit an old form.

Validation/provider failures redirect to the dashboard with generic errors. Unsaved form values are not retained, and the user must reopen the editor. Inline field-specific feedback and durable unsaved drafts remain future usability work.

A successful redirect is not an independent database audit: live API and audit-trigger verification remain required.

## Audit and CSV

Owners can view the latest 100 product-change records at `/admin/audit`. Records store changed field names and initiating identity in the database, not old/new values. The viewer omits actor identities. Retention is capped at 10,000 entries; records older than 90 days are pruned when products change, not by a scheduled job. This is not a permanent, tamper-proof compliance archive or a backup.

See `stock-csv-workflow.md` for local preview and protected export. No import or bulk write button is connected.

## Remaining administration work

Private price management/global visibility controls, dealer/staff provisioning, approval and suspension interfaces, granular permissions, image uploads/storage policies, category management, additional guided-form refinement, transactional bulk import, and non-developer live usability review remain pending.