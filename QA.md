# React + TypeScript storefront validation

Validated 10 December 2026. This record describes the redesigned React application, replacing the earlier plain-JavaScript preview.

## Build and data checks

- Strict TypeScript checking passed across the complete application.
- Six Vitest tests passed: preserved catalogue counts, actual option pricing, eligible name-printing charges, cents-safe arithmetic, zero-cost options and root/subdirectory asset paths.
- Migration preserves 73 products, seven club records, 24 sports and all original product options and source metadata.
- Source images and fonts are served from the local `public/assets/` directory.
- Production build uses `tsc --noEmit && vite build`; the deployment output is `dist/`.

## Browser observations

Reviewed the actual application in Chromium at desktop width and in a 390 × 844 iframe representing a phone screen (375px content width with the browser scrollbar).

- Homepage: new stock training photograph, athletic typography, cyan scrolling ribbon, services, category cards, product cards and club features rendered. The Explore your game control smoothly scrolled to the sports section.
- Phone homepage and football collection: document width equalled scroll width at 375px, with no horizontal page overflow. Main navigation switches to a full-height menu.
- Phone navigation: expanded Sports equipment → AFL, then opened Footballs. Category tiles, sort control, search and two-column product layout rendered.
- Desktop mega menu: changing to Netball exposes shared Training bibs through `#equipment/all/bibs`, and the route contains products.
- Search: the Training bibs suggestion returned SSA mesh bibs and the netball bib set. Selecting a result opened the product panel.
- Product options: selected Blue / Medium SSA mesh bibs and added one to the bag. The saved line displayed the chosen options and $7.70.
- Bag: increased quantity to two; subtotal became $15.40 and included GST $1.40.
- Demo checkout: entered sample data, used free collection and completed the demonstration. Confirmation displayed two items and $15.40, explicitly said that no real payment/order/email occurred, and cleared the bag.
- East Ringwood: branded navy/blue/red club page, official crest, garment imagery and 30-product collection rendered; desktop document width equalled scroll width.
- Quote: prepared a sample equipment enquiry. Review displayed Andy’s recipient address, expected subject and full draft body. No email was opened or sent.

## Interaction and accessibility implementation

- Smooth navigation and return-to-top; passive scroll handling and requestAnimationFrame-based hero parallax/progress.
- Scroll-reveal transitions and two looping text ribbons; explicit pause/play controls affect both ribbons. Hovering or retaining focus on Play does not prevent resuming.
- `prefers-reduced-motion` disables decorative movement and changes scripted scrolling to instant. This behavior was checked in the implementation; an OS-level preference toggle was not simulated.
- Dialogs use labelled titles, Escape dismissal, focus trapping, focus restoration and inert background content. The focusable selector includes accordion summary controls.
- Forms use associated labels, required-field validation and readable option controls.

## Integration fixes

- Corrected shared-category mega-menu routes to avoid empty sport-specific results.
- Search includes display category/sport names and club names, matching individual words rather than only exact phrases.
- Included accordion summary controls in dialog keyboard navigation.

## Scope and limits

This is a front-end storefront preview. It does not connect to a payment gateway, create real orders or send transactional emails. Cart data persists locally; demo checkout contact details are not persisted or transmitted. Quotes prepare mailto drafts for the visitor to review and send.

Two club collections are implemented in the preview. Five other clubs open their current external shops. Some sports offer an enquiry path instead of a populated demonstration catalogue. Prices, stock, order windows and fulfilment require merchant verification before trading.

Testing covers the flows above, not an exhaustive cross-browser, device or automated accessibility certification.

## Scrolling brand feature update — 10 December 2026

- Replaced the narrow basic ticker with an oversized brand feature: a separate navy header rail, large alternating solid/outlined type, ICON badges, sports-stripe separators and a fine ruled background. The lower dark ribbon uses the same design system.
- Desktop check at the available browser viewport: main lettering measured 114.49px, full feature height 238.34px and control height 44px.
- Phone check at 375px content width: lettering measured 60px, feature height 175.59px, and document scroll width remained 375px.
- Both duplicate text groups measured exactly the same width at desktop and phone sizes, with no gap between groups, preserving the continuous loop boundary.
- Clicked Pause: both ribbon animation states became paused. Clicked Play while the control retained focus: both returned to running.
- Reviewed reduced-motion source rules: no moving track, one wrapped visual copy, no duplicate, and the slogans exposed once to assistive technology.
- Strict TypeScript check passed after the component update.

## Compact banner adjustment — 10 December 2026

- Reduced lettering, badges, stripe marks, spacing and header height while preserving the outlined/solid brand design and continuous animation.
- Latest desktop check: lettering 61.34px and complete ribbon height 147px (previously 114.49px and 238.34px).
- Latest phone check: lettering 34px and complete ribbon height 108.03px (previously 60px and 175.59px). Document width and scroll width both remained 375px.
- Pause/play target remains 44px high. Its focus outline is inset to remain visible inside the slimmer header.
