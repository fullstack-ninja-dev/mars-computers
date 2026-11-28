# Stock/publication CSV workflow

## Implemented scope

Authenticated active staff can access `/admin/import` and `/admin/export` only when authentication, live catalogue mode, and staff administration are enabled. These gates remain disabled by default.

- Preview reads a selected file in the browser. It does not upload files or write database records.
- Export returns stock/publication fields only, never confidential prices or dealer details.
- Import writes, SKU matching against the database, and bulk conflict resolution are not implemented.

## File format

Use exactly these three headers, in order:

`sku,status,availability`

Publication values: `draft`, `published`, `archived`.

Availability values: `in_stock`, `limited_stock`, `out_of_stock`, `enquire`.

SKUs must start with an ASCII letter or digit, contain 1–100 characters, and use only letters, digits, dot, underscore, slash or hyphen. This intentionally rejects spreadsheet formula prefixes and whitespace. Existing catalogue SKUs outside this format cause export to fail rather than creating a misleading file.

Preview accepts UTF-8 BOM, CRLF, quoted fields and escaped quotes. Syntax-valid CSV fields still need to meet SKU/status validation. Duplicate SKUs are compared case-insensitively; repeated rows are reported and excluded from the valid-row count. The first occurrence is retained for preview only, not import.

Limits: 1,000,000 UTF-8 bytes and 2,000 data rows. Preview displays at most 100 errors and 25 valid rows. Any reported error must be corrected before a future import workflow could proceed.

## Export safeguards and limitations

The protected endpoint checks current staff membership, uses a session-scoped RLS client, and sends private/no-store, no-referrer, noindex and nosniff headers. The download has a fixed filename.

Reads use pages of at most 500 rows and exact row counts. Catalogues above 2,000 products, missing counts, truncated responses, changing page counts, duplicate SKUs, incompatible fields or provider errors do not produce a partial file.

Pagination is not a transactional database snapshot. Count checks cannot detect every concurrent update, including same-count insert/delete replacements or stock changes during export. Treat the file as a working reference, not a guaranteed consistent backup. Database snapshots/exports and restore ownership remain separate launch requirements.

No private-price or account export is provided.

## Staff procedure

1. Download the current stock/publication CSV if live administration has been verified and enabled.
2. Keep an unchanged local copy. Edit only supported fields using the enumerated values.
3. Preview the edited file locally and correct every error.
4. No import button exists yet. For now, use separately enabled, confirmed per-product status edits in `/admin`; reload and review if a conflict occurs.
5. Do not distribute draft catalogue exports publicly or put passwords, dealer details, or prices into these CSV files.

## Verification still required

Local parser/export tests and disabled-route browser tests do not establish live RLS or enabled rendering. Verify actual staff/owner sessions, suspended staff denial, response row caps, error handling, UTF-8 downloads and non-developer usability before enabling administration.

A future bulk importer needs server-side revalidation, database SKU matching, all-or-nothing updates, stale-row detection, explicit confirmation, bounded audit records and no silent overwriting.