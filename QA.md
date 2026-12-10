# Storefront validation

## Source checks

- JavaScript syntax validation for application and catalogue.
- All product IDs unique; 73 products with valid positive prices and populated option lists.
- Every catalogue product, category and club image exists locally.
- Corrected four sport-directory image paths.
- Confirmed option-price mapping for Patrick Speed Hurdles.
- Escaped dynamic text before insertion into HTML.

## Browser checks

Inspected the actual rendered site with the cloud browser at desktop size and inside a 390 x 844 phone viewport.

- Homepage, category grid, club features and featured equipment rendered with original images and local fonts.
- Phone navigation: opened menu, expanded AFL, entered Footballs.
- Phone product panel: image, readable option fields, quantity and Add to bag; document width and scroll width were both 390px, with no horizontal page overflow.
- Selected a red, size-5 SSA leather football and added it to the cart: $66.
- Selected Kids 12 for an East Ringwood junior singlet, added BAYLISS personalisation and quantity two: $77.
- Opened and closed the club sizing guide; size, name and quantity persisted.
- Searched for hurdles, selected 20 inch and quantity two: $33, giving a combined $176 subtotal.
- Checkout delivery selection changed total to $196, including $17.82 GST.
- Increased hurdles to quantity three from the checkout cart drawer: the checkout summary updated to $212.50 including delivery and $19.32 GST, retaining entered customer details, delivery choice and payment selection.
- Completed demo checkout with sample information; confirmation reported six items and $212.50, explicitly stated no real payment/order/email, and cleared the demo cart.
- Prepared an equipment quote with sample details. The resulting mailto targeted Andy and contained the expected enquiry. No email was sent.

## Fixes during validation

- Made the white ICON source logo visible on the white header using CSS brand tint.
- Fixed checkout summaries becoming stale after cart edits, preserving the checkout form.
- Clarified mixed pickup destinations.
- Increased phone input font sizes, compacted category switching, and adjusted phone heading wrapping.
- Preserved product option state when viewing a size guide.
- Prevented the cart drawer repeating its opening animation after quantity edits.

## Intended limitations

This is a frontend storefront preview. Payment choices are demonstrative. Prices, stock, order windows and delivery are not production configuration. Five club cards open their current external shops, and lower-priority sport categories offer a quote path. No customer authentication, order administration or live payment backend is included.

## Homepage photo update — 10 December 2026

Replaced the homepage photo with a local Pexels stock image of a football team training. Verified the image, headline contrast and responsive crop visually at desktop width and in a 390px phone preview. Phone content width and scroll width both measured 375px; no horizontal overflow. Temporary preview harness removed before publishing.
