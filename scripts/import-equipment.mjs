// Refreshes src/data/equipment.json from the public pages of the current ICON store.
//
//   npm run import:equipment
//
// Reads each sport's listing pages, then each product page for its sizes, colours and
// prices. Prices are stored including 10% GST (the store publishes them ex GST).
// Products without a price are kept and shown as "Request price".
// A product whose page fails stays as it was, and the run ends with an error.
import { readFileSync, writeFileSync } from 'node:fs';
import { STORE, get, keepChoices, parseDetail, parseListing, pool, refuseBigDrop, slug, tidyName, withGst } from './store.mjs';

const OUT = new URL('../src/data/equipment.json', import.meta.url);

// Store page -> sport id used by this site.
const SPORT_PAGES = {
  afl: 'afl', 'netball-1': 'netball', basketball: 'basketball', 'cricket-1': 'cricket', 'soccer-1': 'soccer',
  'fitness-gym': 'fitness', athletics: 'athletics', 'rugby-1': 'rugby', badminton: 'badminton',
  'baseball-softball': 'baseball-softball-t-ball', 'fun-games': 'fun-games', golf: 'golf',
  'ground-marking-1': 'ground-marking', gymnastics: 'gymnastics', handball: 'handball', hockey: 'hockey',
  tennissquashracquetball: 'racquet-sports', 'ribbons-pinned-medals': 'ribbons-medals', storage: 'storage',
  swimming: 'swimming', 'table-tennis': 'table-tennis', volleyball: 'volleyball', waterpolo: 'waterpolo',
};

const found = new Map();
await pool(Object.entries(SPORT_PAGES), async ([page, sport]) => {
  let last = 1;
  for (let number = 1; number <= last; number++) {
    const html = await get(`${STORE}/${page}?pg=${number}`);
    last = Math.max(last, ...[...html.matchAll(/href="\?pg=(\d+)"/g)].map(match => Number(match[1])));
    for (const item of parseListing(html)) {
      const existing = found.get(item.id);
      if (existing) existing.sports.add(sport); else found.set(item.id, { ...item, sports: new Set([sport]) });
    }
  }
  console.log(`${sport}: ${[...found.values()].filter(item => item.sports.has(sport)).length} products`);
});
console.log(`${found.size} unique products. Reading options and prices…`);

const previous = JSON.parse(readFileSync(OUT, 'utf8'));
const known = new Map(previous.map(product => [product.id, product]));
const products = [];
await pool(found.values(), async item => {
  let page;
  try { page = await get(item.url); }
  catch (error) {
    const kept = known.get(`equipment-${item.id}`);
    if (kept) products.push(kept);
    process.exitCode = 1;
    console.log(`PROBLEM equipment: ${kept ? 'kept the existing' : 'could not add'} "${tidyName(item.name)}" (${error.message})`);
    return;
  }
  const detail = parseDetail(page);
  const prices = detail.variants.map(variant => variant.price).filter(price => price > 0);
  const base = prices.length ? Math.min(...prices) : withGst(item.price);
  const varies = new Set(detail.variants.map(variant => variant.price)).size > 1;
  const name = tidyName(item.name);
  products.push({
    id: `equipment-${item.id}`, name, price: base,
    category: slug(item.category),
    sports: Object.values(SPORT_PAGES).filter(sport => item.sports.has(sport)),
    image: item.image.includes('no_image') ? '' : item.image, options: detail.options,
    ...(varies ? { variantPrices: detail.variants } : {}),
    description: detail.description, source: item.url, ...(detail.sku ? { sku: detail.sku } : {}),
  });
  if (products.length % 50 === 0) console.log(`  ${products.length}/${found.size}`);
});

// Pages load in any order, so sort first: the same store must always give the same file.
products.sort((a, b) => a.name.localeCompare(b.name, 'en') || a.id.localeCompare(b.id, 'en', { numeric: true }));
for (const product of products) keepChoices(product, known.get(product.id));
// The store lists some products twice, once per sport. Merge only exact matches;
// the same name at a different price is kept so nobody is charged the wrong amount.
const merged = new Map();
for (const product of products) {
  const key = JSON.stringify([product.name.toLowerCase(), product.price, product.options]);
  const first = merged.get(key);
  if (!first) { merged.set(key, product); continue; }
  first.sports = [...new Set([...first.sports, ...product.sports])];
  first.image ||= product.image;
  first.description ||= product.description;
}
products.splice(0, products.length, ...merged.values());
refuseBigDrop(previous.length, products.length);
writeFileSync(OUT, `[\n${products.map(product => JSON.stringify(product)).join(',\n')}\n]\n`);
console.log(`Saved ${products.length} products.`);
