# ICON Sports Melbourne — Vite + TypeScript storefront

Editable source for the ICON Sports Melbourne storefront preview. Open this folder in Cursor, commit it to your private GitHub repository, and import that repository into Vercel.

**Technology:** TypeScript (strict), CSS and [Vite](https://vite.dev/). No framework, runtime dependencies, API keys or database. All 223 images, font files and other assets are included locally in `public/assets/`.

## Start locally

Requires Node.js 20 or newer. From the repository root:

```bash
npm install
npm run dev
```

Open the URL Vite prints (normally **http://localhost:5173/**). Saving a file reloads the browser.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run typecheck` | Strict TypeScript check, no output files |
| `npm run build` | Type-check, then bundle the site into `dist/` |
| `npm run preview` | Serve the built `dist/` folder locally |

## Deploy privately on Vercel

Import your GitHub repository into Vercel with the repository root as the Root Directory. The included `vercel.json` sets everything else:

| Setting | Value |
| --- | --- |
| Framework Preset | Vite |
| Install Command | `npm install` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Environment variables | None required for this frontend preview |

A type error fails the build, so a broken change will not be deployed. URL hash routes work directly without a catch-all rewrite.

**To keep the deployed website private:** in your Vercel project, open **Security → Deployment Protection**, enable **Vercel Authentication** and select **All Deployments**, then save. This protects both preview and production URLs. Visitors must sign in with a Vercel account that has access to the project. Verify the deployed URL in a signed-out or incognito browser before sharing it.

Vercel Authentication for all deployments is available at no additional cost on every plan according to Vercel's 9 September 2026 announcement. A private GitHub repository controls access to the source code; configure Vercel Deployment Protection separately to control access to the website. `vercel.json` does not activate authentication in your Vercel account.

Official references:

- Vite on Vercel: https://vercel.com/docs/frameworks/frontend/vite
- Project configuration: https://vercel.com/docs/project-configuration/vercel-json
- Protect preview and production deployments: https://vercel.com/changelog/protect-production-deployments-for-free-on-every-plan

## Where to make changes

| File or folder | Purpose |
| --- | --- |
| `index.html` | Page shell, metadata, utility bar; loads `src/main.ts` |
| `src/main.ts` | Entry point: imports the styles and starts the app |
| `src/app.ts` | Page rendering, navigation, search, product choices, cart, demo checkout, quote form and contact details |
| `src/catalog.ts` | Product records, clubs, categories, pricing, variations and image references |
| `src/types.ts` | Type definitions for products, clubs, categories, contacts and cart lines |
| `src/styles.css` | Colours, typography, page layouts, menus, product panels, cart and responsive styling |
| `public/assets/` | All local photography, product images, club crests, logos, fonts and font licences; served at `/assets/` |
| `public/assets/hero-team-training.jpg` | Current homepage background photo |
| `assets-manifest.json` | Asset source URLs and credits; paths are relative to `public/` |
| `QA.md` | Existing implementation and browser validation notes |
| `vercel.json` | Vercel build settings |
| `additional-product-candidates.json`, `additional-product-options.json` | Reference product research; the app does not load these files |
| `SOURCE-MANIFEST.json` | Hashes from the original HTML/JS export; they no longer match the TypeScript sources |

Contact information appears in `src/app.ts` and the utility bar in `index.html`. The contact object in `src/catalog.ts` alone does not update every visible contact detail. Search the project for the current email address or phone number when changing contacts.

The homepage image path and its descriptive alternative text are in `src/app.ts`; crop and overlay styling are in `src/styles.css`. Catalogue amounts are used for frontend display and must be verified server-side before accepting real orders.

## What is functional and what is a demo

The frontend includes responsive navigation, sport categories, club shops, product options and personalisation, search, a browser-local shopping bag and a checkout demonstration. The quote form opens an email draft for the visitor to review and send.

**Live payments, server-side orders, stock management, customer accounts and transactional email are not connected.** The Card, PayPal and Apple Pay choices demonstrate the intended checkout UI; they do not charge money. This export is the current mock storefront, ready for further development.

No original Git history, Git remote configuration, access credentials or private Site hosting identity are included. The existing hosted preview is unchanged by this export.

## Included

- Sports equipment navigation with an image-led desktop menu and nested phone menu.
- 24 sport directory entries. Six sports have a curated purchasable demo catalogue; additional sports lead to an equipment enquiry.
- 73 product records: 32 equipment, 30 East Ringwood and 11 Altona Roosters.
- Two complete club stores, each using the original club colours, crest and garment imagery. Five additional clubs link to their existing ICON shops.
- Search, sorting, club and category filters, product panels, deep-link product pages and club sizing guide.
- Size and colour options from the original product pages, variable pricing where required, optional name printing and quantity controls.
- Browser-local cart with money calculations in cents and inclusive GST display.
- Checkout demonstration with pickup/delivery selection and Card, PayPal and Apple Pay UI choices. No payment provider is connected, no card information is collected, and no order is sent to a server.
- Quote form that prepares a mailto enquiry for the visitor to review and send. Equipment requests go to Andy; club and teamwear requests go to Michael.
- Contact details, directions link and showroom collection information from the reference sites.

## Price and production notes

All prices are illustrative and displayed including GST. East Ringwood listing prices were marked ex-GST; they are converted at 10% for this concept. The source product-detail metadata inconsistently labels some of the same amounts as gross, so confirm the price basis before launch. East Ringwood optional personalisation is $5.50 including GST; Altona is $5.00. Equipment prices and dropdowns are based on the source product pages. Altona and East Ringwood source ordering-window dates have passed, so the site explicitly uses a demo window.

Delivery uses the source club examples ($20 East Ringwood and $15 Altona). Equipment and mixed carts use an explicitly indicative $20 preview rate. Bulky freight, multi-fulfilment orders, final GST treatment, lead times and pickup arrangements need merchant configuration.

## Before taking live orders

Connect the merchant's existing store backend or chosen payment service; validate stock, exact prices, production windows and fulfilment rules; add server-side order creation and price verification; add transactional email; confirm returns/privacy/terms; and replace the demo checkout actions with verified hosted-payment sessions. Apple Pay and PayPal availability must reflect the actual merchant setup. Confirm whether Michael remains the preferred primary contact.

## Sources and assets

`assets-manifest.json` records original URLs and local image filenames. Source references include:

- https://melbourne.icon-sports.com.au/pages/front-page-test
- https://melbourne.icon-sports.com.au/sports-equipment
- https://melbourne.icon-sports.com.au/afl
- https://melbourne.icon-sports.com.au/east-ringwood-cc
- https://www.icon-sports.com.au/altona-roosters-rugby
- https://melbourne.icon-sports.com.au/pages/stores

Homepage stock photography: [Soccer Team Training on Outdoor Field](https://www.pexels.com/photo/soccer-team-training-on-outdoor-field-30726603/) by Omar Ramadan / Pexels, used under the [Pexels licence](https://www.pexels.com/license/).

All displayed images and font files are local. Barlow Condensed and DM Sans are loaded from local WOFF2 files. The white ICON mark is tinted in CSS for the white navigation bar.

## Validation

See `QA.md` for checks and browser observations.
