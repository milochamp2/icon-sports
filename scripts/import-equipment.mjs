// Refreshes src/data/equipment.json from the public pages of the current ICON store.
//
//   npm run import:equipment
//
// Reads each sport's listing pages, then each product page for its sizes, colours and
// prices. Prices are stored including 10% GST (the store publishes them ex GST).
// Products without a price are kept and shown as "Request price".
// Nothing is written if a page fails, so a bad run cannot empty the shop.
import { writeFileSync } from 'node:fs';

const STORE = 'https://melbourne.icon-sports.com.au';
const OUT = new URL('../src/data/equipment.json', import.meta.url);
const CONCURRENCY = 3;

// Store page -> sport id used by this site.
const SPORT_PAGES = {
  afl: 'afl', 'netball-1': 'netball', basketball: 'basketball', 'cricket-1': 'cricket', 'soccer-1': 'soccer',
  'fitness-gym': 'fitness', athletics: 'athletics', 'rugby-1': 'rugby', badminton: 'badminton',
  'baseball-softball': 'baseball-softball-t-ball', 'fun-games': 'fun-games', golf: 'golf',
  'ground-marking-1': 'ground-marking', gymnastics: 'gymnastics', handball: 'handball', hockey: 'hockey',
  tennissquashracquetball: 'racquet-sports', 'ribbons-pinned-medals': 'ribbons-medals', storage: 'storage',
  swimming: 'swimming', 'table-tennis': 'table-tennis', volleyball: 'volleyball', waterpolo: 'waterpolo',
};

const ENTITIES = { amp: '&', quot: '"', apos: "'", nbsp: ' ', lt: '<', gt: '>', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', deg: '°', frac12: '½', reg: '®', trade: '™', times: '×', bull: '•' };
const decode = text => text
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&([a-z0-9]+);/gi, (match, name) => ENTITIES[name.toLowerCase()] ?? match);
// The store double-encodes some text (&amp;amp;), so decode twice.
const clean = html => decode(decode(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' '))).replace(/\s+/g, ' ').trim();
const withGst = exGst => Math.round(exGst * 110) / 100;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.text();
    } catch (error) {
      if (attempt === 4) throw new Error(`${url}: ${error.message}`);
      await sleep(attempt * 2000);
    }
  }
}

async function pool(items, worker) {
  const queue = [...items];
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) { await worker(queue.shift()); await sleep(150); }
  }));
}

// "KOOKABURRA AFL BALL" -> "Kookaburra AFL Ball"; mixed-case names are left alone.
const KEEP_UPPER = new Set(['AFL', 'PVC', 'SSA', 'KPI', 'BOA', 'ACME', 'LED', 'EVA', 'PU', 'TPE', 'BBQ', 'NBL', 'FIFA', 'KB', 'HD', 'UV', 'PK', 'XL', 'XXL', 'XS', 'II', 'III', 'GN', 'GM', 'GST', 'GPS', 'ABS', 'PE', 'DVD', 'USB', 'NRL', 'T20', 'JNR/SNR']);
function tidyName(raw) {
  if (/[a-z]{3}/.test(raw)) return raw;
  return raw.split(' ').map(word => {
    if (KEEP_UPPER.has(word.replace(/[(),]/g, '')) || /^[^A-Z]*$/.test(word)) return word;
    if (/\d/.test(word)) return word.replace(/^[A-Z]{3,}(?=[-(])/, part => KEEP_UPPER.has(part) ? part : part[0] + part.slice(1).toLowerCase()).replace(/(\d)(CM|MM|KG|GM|ML|M|G|L|PC|PK)\b/g, (_, n, unit) => n + unit.toLowerCase());
    if (/^(CM|MM|KG|ML|X|OF|AND|FOR|WITH|THE|TO|IN|ON)$/.test(word)) return word.toLowerCase();
    return word.toLowerCase().replace(/(^|[-/(&"'])([a-z])/g, (m, lead, c, at) => (lead === "'" && at > 0 ? m : lead + c.toUpperCase()));
  }).join(' ').replace(/^./, c => c.toUpperCase());
}

const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL', '5XL'];
const tidyValue = label => (/^[a-z]+$/.test(label) || /^[A-Z]{4,}$/.test(label)) && !SIZE_ORDER.includes(label) ? label[0].toUpperCase() + label.slice(1).toLowerCase() : label.replace(/^size\s*(\d+)$/i, 'Size $1');
function sortValues(values) {
  if (values.every(value => SIZE_ORDER.includes(value.label))) return values.sort((a, b) => SIZE_ORDER.indexOf(a.label) - SIZE_ORDER.indexOf(b.label));
  if (values.every(value => /\d/.test(value.label))) return values.sort((a, b) => a.label.localeCompare(b.label, 'en', { numeric: true }));
  return values;
}

function parseListing(html) {
  return html.split(/<div class="product\s+col-/).slice(1).flatMap(block => {
    const id = block.match(/data-product-id="(\d+)"/)?.[1];
    const href = block.match(/class="product-block-image-link" href="([^"]+)"/)?.[1];
    const name = block.match(/product-block-name[^>]*>([\s\S]*?)<\/h4>/)?.[1];
    if (!id || !href || !name) return [];
    return [{
      id, name: clean(name), url: new URL(decode(href), STORE).href,
      image: block.match(/<img\s+src="([^"]+)"/)?.[1] ?? '',
      category: clean(block.match(/data-category="([^"]*)"/)?.[1] ?? ''),
      price: Number((block.match(/\$([\d,]+\.\d\d)/)?.[1] ?? '0').replace(/,/g, '')),
    }];
  });
}

function parseDetail(html) {
  const options = [...html.matchAll(/<select[^>]*variant-select[^>]*data-attribute="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)].map(([, key, body]) => ({
    key,
    name: tidyName(key.replace(/[_-]+/g, ' ').trim().toUpperCase()),
    values: sortValues([...body.matchAll(/data-value="([^"]+)"[^>]*>([\s\S]*?)<\/option>/g)]
      .map(([, value, label]) => ({ key: value, label: tidyValue(clean(label)) })).filter(value => value.label)),
  })).filter(option => option.values.length);
  // The store labels some S/M/L choices "Custom".
  for (const option of options) {
    if (option.name === 'Custom' && !options.some(other => other.name === 'Size') && option.values.every(value => SIZE_ORDER.includes(value.label))) option.name = 'Size';
  }
  const raw = html.match(/var variant_data = (\{.*?\});<\/script>/)?.[1];
  const prices = raw ? JSON.parse(raw).prices ?? {} : {};
  const variants = Object.entries(prices).flatMap(([key, data]) => {
    const picked = Object.fromEntries(key.split(',').map(part => part.split('~')));
    const chosen = {};
    for (const option of options) {
      const label = option.values.find(value => value.key === picked[option.key])?.label;
      if (!label) return [];
      chosen[option.name] = label;
    }
    return options.length ? [{ options: chosen, price: withGst(Number(data.ex_vat_price) || 0) }] : [];
  });
  const start = html.indexOf('id="row-product-description-default"');
  const end = html.indexOf('container-fluid-product-', start);
  const description = start < 0 ? '' : clean(html.slice(html.indexOf('>', start) + 1, end < 0 ? start + 6000 : html.lastIndexOf('<', end)));
  return { options: options.map(({ name, values }) => ({ name, values: values.map(value => value.label) })), variants, description: description.slice(0, 700) };
}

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

const products = [];
await pool(found.values(), async item => {
  const detail = parseDetail(await get(item.url));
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
    description: detail.description, source: item.url,
  });
  if (products.length % 50 === 0) console.log(`  ${products.length}/${found.size}`);
});

if (products.length < 100) throw new Error(`Only ${products.length} products found; keeping the existing file.`);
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
products.sort((a, b) => a.name.localeCompare(b.name));
writeFileSync(OUT, `[\n${products.map(product => JSON.stringify(product)).join(',\n')}\n]\n`);
console.log(`Saved ${products.length} products.`);
