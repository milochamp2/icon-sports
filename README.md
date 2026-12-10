# ICON Sports Melbourne

A responsive storefront built with **React, TypeScript and Vite**, ready to edit in Cursor and keep in GitHub. It includes sports equipment, club shops, custom teamwear, a browser-local cart, quote preparation and a demonstration checkout.

## Open in Cursor

Install **Node.js 22.12 or newer**, open this repository’s root folder in Cursor, then run these commands in its terminal:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`. The demo needs no API keys or environment variables. Keep `package-lock.json` in the repository so `npm ci` uses the recorded dependency versions.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server with live updates. |
| `npm run typecheck` | Check the project with strict TypeScript settings. |
| `npm run test` | Run the Vitest pricing, catalogue and asset URL tests. |
| `npm run build` | Type-check and generate the production site in `dist/`. |
| `npm run preview` | Serve the existing production build locally; run the build first. |

Edit the source files below and rebuild when ready. Vite regenerates `dist/`.

## Source guide

| File or folder | What to edit |
| --- | --- |
| `src/main.tsx`, `src/App.tsx` | Application setup, hash routes, shared layout and dialogs. |
| `src/pages/` | Home, equipment, club directory, club store, teamwear, contacts, quotes and checkout. |
| `src/components/` | Header, footer, product cards/details, search, cart drawer, modals and motion. |
| `src/data/catalog.ts` | Central products, clubs, categories, sports and contact details. |
| `src/types.ts` | TypeScript models for the catalogue and cart. |
| `src/lib/catalog.ts` | Price calculation, AUD formatting, catalogue lookups and portable asset URLs. |
| `src/context/CartContext.tsx` | Cart state, validation and browser storage. |
| `src/styles/` | Global branding, responsive layouts, commerce, information pages and animations. |
| `src/styles/marquee.css` | Compact brand ribbons, solid/outline typography, badges, loop styling and reduced-motion layout. |
| `public/assets/` | Local photos, logos, product images and font files. |
| `assets-manifest.json` | Original asset URLs, filenames and credits. |

Update products and contacts in `src/data/catalog.ts`. Product `options` define dropdowns; `variantPrices` define prices for matching options; `personalisable` and `personalisationPrice` control name printing. Prices are in **AUD including GST**.

If changing the showroom phone, also update its displayed number and `tel:` links in `src/components/Header.tsx` and `src/components/Footer.tsx`.

Put replacement images in `public/assets/` and reference them as `assets/filename.jpg`, using the `asset()` helper in components. The homepage uses `hero-team-training.jpg`. Brand colours are CSS variables in `src/styles/global.css`. Navigation uses hash routes such as `#equipment/afl` and `#club/east-ringwood`; Vite’s relative base also supports deployment under a subdirectory.

## Deploy to Vercel

Import the GitHub repository into Vercel using the repository root. Use the settings below; `vercel.json` already defines the framework, install, build and output settings. The Node requirement is recorded in `package.json`.

| Setting | Value |
| --- | --- |
| Framework preset | **Vite** |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | A supported version **22.12 or newer** |

### Keep the review site private

**Explicitly enable Vercel Authentication and choose All Deployments** in the Vercel project’s **Security / Deployment Protection** settings. Save the setting so both preview and production URLs require authorised access. This is a Vercel project setting; the repository and `vercel.json` do not enable it automatically.

Vercel confirmed All Deployments authentication is available on every plan in its [September 2026 update](https://vercel.com/changelog/protect-production-deployments-for-free-on-every-plan).

## Included experience

- 24 sport directory entries, with demo products across six sports; other sports offer an equipment enquiry.
- 73 products: 32 equipment, 30 East Ringwood and 11 Altona Roosters.
- Two complete club store previews; five additional clubs link to their current ICON shops.
- Search, sorting, filters, product options, selected-garment personalisation, sizing help and cart editing.
- Responsive layouts, keyboard-accessible dialogs and reduced-motion support.
- Compact scrolling brand ribbons with alternating solid/outlined typography, ICON seals, custom stripe marks and a clear 44px pause/play control. Speed adapts to the measured text width; reduced motion displays the slogans as static wrapping content.

## Demo and production boundaries

**Checkout is a demonstration.** Card, PayPal and Apple Pay are interface choices; no payment provider is connected, no card details are collected, no real order is created and no confirmation email is sent. Checkout contact/address fields remain in the current page. Cart lines and garment personalisation persist in browser storage under `icon-demo-cart-v2`.

**Quote requests prepare an email.** Equipment requests are addressed to Andy; other enquiries go to Michael. The visitor reviews the message, opens their email app and sends it themselves. The website does not submit or store quote requests on a server.

Prices, availability and ordering windows are illustrative. East Ringwood listing prices were marked ex-GST and converted at 10%; its source detail metadata was inconsistent, so confirm the basis before launch. Name printing is $5.50 for eligible East Ringwood items and $5 for Altona. Delivery uses $20 for East Ringwood, $15 for Altona and an indicative $20 for equipment/mixed carts. Confirm bulky freight, split fulfilment and pickup arrangements.

For live trading, connect the merchant backend and payment provider, verify prices and inventory server-side, create orders and transactional emails, configure fulfilment, and supply the final store policies. There is currently no account system, inventory integration or order administration backend.

## Sources and attribution

The supplied design and catalogue references are:

- [ICON Melbourne home reference](https://melbourne.icon-sports.com.au/pages/front-page-test)
- [Sports equipment](https://melbourne.icon-sports.com.au/sports-equipment) and [AFL](https://melbourne.icon-sports.com.au/afl)
- [East Ringwood club shop](https://melbourne.icon-sports.com.au/east-ringwood-cc)
- [Altona Roosters club shop](https://www.icon-sports.com.au/altona-roosters-rugby)
- [ICON locations and contacts](https://melbourne.icon-sports.com.au/pages/stores)
- [Epic Party Hire interaction reference](https://epicpartyhire.com.au/)

Homepage photograph: [Soccer Team Training on Outdoor Field](https://www.pexels.com/photo/soccer-team-training-on-outdoor-field-30726603/) by **Omar Ramadan / Pexels**, under the [Pexels licence](https://www.pexels.com/license/). Original ICON and club image sources are recorded in `assets-manifest.json`. Barlow Condensed and DM Sans font files are served locally. Interface icons use Lucide React.

See `QA.md` for validation records and browser observations.
