# UI acceptance — review procedure

Status: all 26 desktop/mobile review captures refreshed, including the information
pages and current shared footer; visual approval and manual checks are pending.
Passing capture tests means evidence was generated, not that the design was accepted.
`plan.md` remains the project status source of truth.

## Generate review evidence

Run from the repository root with Microsoft Edge installed:

```powershell review-commands.ps1
npm run build
npx playwright test --config playwright.review.config.ts
npx playwright show-report playwright-report/ui-review
```

Playwright manages and stops its own production server on port 3100. The review
configuration inherits forced demo catalogue mode and disabled dealer authentication.
Reports and attachments are local ignored artefacts, not production assets.

The suite captures full pages at 390 × 844 and 1920 × 951 for homepage, catalogue,
processor filtering, product detail, empty search, missing product, disabled login,
about, visit, contact, draft privacy, open components navigation, and open search
(26 captures total). These are normal-zoom browser captures, not physical-device or
actual browser-zoom evidence.

Latest refresh: production build and all 26 review-capture tests passed. This refresh
includes the information-page footer links. The seven reference mappings below have
not been visually verified; capture generation does not constitute comparison or
owner approval.

## Compare all seven owner references

Open the attached Mars captures alongside the originals in `vedant/`. First identify
the route, viewport, scroll position, and open-panel state in each reference. Record
those details below; do not assume each reference is a different page or that its
image dimensions equal the browser viewport. If needed, update the capture cases to
match the confirmed reference state and dimensions before making a direct comparison.

| Reference | Confirmed route/state/viewport | Corresponding Mars capture | Differences / decision |
| --- | --- | --- | --- |
| `vedant/1.png` | Pending review | Pending mapping | Pending |
| `vedant/2.png` | Pending review | Pending mapping | Pending |
| `vedant/3.png` | Pending review | Pending mapping | Pending |
| `vedant/4.png` | Pending review | Pending mapping | Pending |
| `vedant/5.png` | Pending review | Pending mapping | Pending |
| `vedant/6.png` | Pending review | Pending mapping | Pending |
| `vedant/7.png` | Pending review | Pending mapping | Pending |

Compare header height, content width, navigation alignment, hero proportions,
category organisation, spacing, typography, card density, image treatment, sidebar,
specification readability, and footer. Record actionable differences with screenshots
and severity. Request owner approval after fixes and fresh captures.

Intentional differences: Mars branding, synthetic-data labels, representative photo
disclosures, private-price placeholders, GST pending confirmation, inert enquiries,
and no cart/checkout. Do not copy reference branding or unlicensed artwork.

## Actual 200% browser zoom — manual

1. Start the demo locally and open it in a normal Edge window at 100% zoom.
2. Use Edge's browser menu to set **200%**; verify the displayed zoom value.
   Do not substitute CSS zoom, device scale factor, or a smaller emulated viewport.
3. Review homepage, catalogue, product, disabled login, empty search, and 404.
4. Operate navigation/search, filters, pagination, breadcrumbs, and related products
   using the keyboard. Confirm visible focus, legible content, no overlapping controls
   or lost functionality, and no page-level horizontal scrolling.
5. Check open navigation/search states and specification-table readability.
6. Record browser version, original window dimensions, zoom, route, result, and
   evidence. Restore 100% zoom afterwards.

## Screen reader — manual

Use NVDA with Edge on Windows (or record another supported reader/browser pairing).
Check landmarks, heading order, link/button names, image descriptions, specification
table headers, search/filter labels, expanded/collapsed announcements, Escape focus
return, keyboard navigation, empty/404 explanations, and disabled enquiry/login
messaging. Confirm no focus trap and a sensible reading order on desktop and mobile
layouts. Record reader/browser versions and issues; axe results alone do not pass this.

## Physical devices — manual

Use at least one actual phone and one desktop browser; include tablet testing when
available. Record device, OS, browser, orientation, and route. Test touch targets,
menu/search dismissal, on-screen keyboard, filtering/pagination, product tables,
rotation, scrolling/sticky header, and slow image loading. Browser touch emulation
does not count as physical-device acceptance. Use demo mode without exposing secrets.

## Acceptance record

| Check | Reviewer / environment | Evidence / issues | Result |
| --- | --- | --- | --- |
| All seven reference comparisons | Pending | Pending | Not reviewed |
| Owner design approval | Pending | Pending | Not approved |
| Actual 200% browser zoom | Pending | Pending | Not tested |
| Manual screen reader | Pending | Pending | Not tested |
| Physical devices | Pending | Pending | Not tested |
| Enabled-auth account UI | Backend verification prerequisite | Separate protected test run required | Not tested |

Do not enable authentication, connect private prices, remove demo/noindex safeguards,
or mark launch complete based on these capture tests.