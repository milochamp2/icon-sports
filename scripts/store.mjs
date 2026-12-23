// Reads the public pages of the current ICON store. Shared by the import scripts.

import { tidySizes } from './sizes.mjs';

export const STORE = 'https://melbourne.icon-sports.com.au';
const CONCURRENCY = 3;

const ENTITIES = { amp: '&', quot: '"', apos: "'", nbsp: ' ', lt: '<', gt: '>', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', deg: '°', frac12: '½', reg: '®', trade: '™', times: '×', bull: '•' };
const decode = text => text
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&([a-z0-9]+);/gi, (match, name) => ENTITIES[name.toLowerCase()] ?? match);
// The store double-encodes some text (&amp;amp;), so decode twice.
export const clean = html => decode(decode(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' '))).replace(/\s+/g, ' ').trim();
export const withGst = exGst => Math.round(exGst * 110) / 100;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// The store limits how fast it can be read, and answers 429 past that. Stay at one page a second,
// and when it does say 429, every reader waits for as long as it asks (a minute if it does not say).
const GAP = 1000;
let nextTurn = 0;
async function takeTurn() {
  for (let wait; (wait = nextTurn - Date.now()) > 0;) await sleep(wait);
  nextTurn = Date.now() + GAP;
}

export async function get(url, as = 'text') {
  for (let attempt = 1; ; attempt++) {
    await takeTurn();
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (response.status === 429) {
        const seconds = Number(response.headers.get('retry-after')) || 60;
        console.log(`  The store asked us to slow down; waiting ${seconds}s.`);
        nextTurn = Math.max(nextTurn, Date.now() + Math.min(seconds, 600) * 1000);
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return as === 'bytes' ? Buffer.from(await response.arrayBuffer()) : await response.text();
    } catch (error) {
      if (attempt === 4) throw new Error(`${url}: ${error.cause?.message ?? error.message}`);
      await sleep(attempt * 2000);
    }
  }
}

/** Puts items back in the order they had before, with new ones last. The store shuffles its lists on every visit. */
export function keepOrder(items, before) {
  const place = new Map(before.map((item, index) => [item.id, index]));
  return items.sort((a, b) => (place.get(a.id) ?? Infinity) - (place.get(b.id) ?? Infinity) || a.id.localeCompare(b.id, 'en', { numeric: true }));
}

/** Colours come shuffled too: an unnumbered list with the same choices as before keeps its order. */
export function keepChoices(product, before) {
  for (const option of product.options) {
    const old = before?.options.find(other => other.name === option.name)?.values;
    if (option.name !== 'Size' && old?.length === option.values.length && old.every(value => option.values.includes(value))) option.values = old;
  }
  return product;
}

/** Stops an import that has lost over a fifth of its products: far more often a broken page than a real clear-out. */
export function refuseBigDrop(before, after) {
  if (after < before * 0.8 && process.env.ALLOW_DROP !== '1') throw new Error(`Only ${after} products found, down from ${before}; keeping the existing file. Set ALLOW_DROP=1 if this is right.`);
}

export async function pool(items, worker) {
  const queue = [...items];
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length) { await worker(queue.shift()); await sleep(150); }
  }));
}

// "KOOKABURRA AFL BALL" -> "Kookaburra AFL Ball"; mixed-case names are left alone.
const KEEP_UPPER = new Set(['AFL', 'PVC', 'SSA', 'KPI', 'BOA', 'ACME', 'LED', 'EVA', 'PU', 'TPE', 'BBQ', 'NBL', 'FIFA', 'KB', 'HD', 'UV', 'PK', 'XL', 'XXL', 'XS', 'II', 'III', 'GN', 'GM', 'GST', 'GPS', 'ABS', 'PE', 'DVD', 'USB', 'NRL', 'T20', 'JNR/SNR']);
export function tidyName(raw) {
  if (/[a-z]{3}/.test(raw)) return raw;
  return raw.split(' ').map(word => {
    if (KEEP_UPPER.has(word.replace(/[(),]/g, '')) || /^[^A-Z]*$/.test(word)) return word;
    if (/\d/.test(word)) return word.replace(/^[A-Z]{3,}(?=[-(])/, part => KEEP_UPPER.has(part) ? part : part[0] + part.slice(1).toLowerCase()).replace(/(\d)(CM|MM|KG|GM|ML|M|G|L|PC|PK)\b/g, (_, n, unit) => n + unit.toLowerCase());
    if (/^(CM|MM|KG|ML|X|OF|AND|FOR|WITH|THE|TO|IN|ON)$/.test(word)) return word.toLowerCase();
    return word.toLowerCase().replace(/(^|[-/(&"'])([a-z])/g, (m, lead, c, at) => (lead === "'" && at > 0 ? m : lead + c.toUpperCase()));
  }).join(' ').replace(/^./, c => c.toUpperCase());
}

export const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', '4XL', '5XL'];
const tidyValue = label => (/^[a-z]+$/.test(label) || /^[A-Z]{4,}$/.test(label)) && !SIZE_ORDER.includes(label) ? label[0].toUpperCase() + label.slice(1).toLowerCase() : label.replace(/^size\s*(\d+)$/i, 'Size $1');
function sortValues(values) {
  if (values.every(value => SIZE_ORDER.includes(value.label))) return values.sort((a, b) => SIZE_ORDER.indexOf(a.label) - SIZE_ORDER.indexOf(b.label));
  if (values.every(value => /\d/.test(value.label))) return values.sort((a, b) => a.label.localeCompare(b.label, 'en', { numeric: true }));
  return values;
}

export function parseListing(html) {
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

function parseOptions(html) {
  const options = [...html.matchAll(/<select[^>]*variant-select[^>]*data-attribute="([^"]*)"[^>]*>([\s\S]*?)<\/select>/g)].map(([, key, body]) => ({
    key,
    // Some products leave their only dropdown unnamed; it is always the size.
    name: key ? tidyName(key.replace(/[_-]+/g, ' ').trim().toUpperCase()) : 'Size',
    values: sortValues([...body.matchAll(/data-value="([^"]+)"[^>]*>([\s\S]*?)<\/option>/g)]
      .map(([, value, label]) => ({ key: value, label: tidyValue(clean(label)) })).filter(value => value.label)),
  })).filter(option => option.values.length);
  // The store labels some S/M/L choices "Custom".
  for (const option of options) {
    if (option.name === 'Custom' && !options.some(other => other.name === 'Size') && option.values.every(value => SIZE_ORDER.includes(value.label))) option.name = 'Size';
  }
  return options;
}

function variantData(html) {
  const raw = html.match(/var variant_data = (\{.*?\});<\/script>/)?.[1];
  return raw ? JSON.parse(raw) : {};
}

// "size~small,colour~red" -> { Size: 'Small', Colour: 'Red' }, or null if it is not a full choice.
function chosenOptions(key, options) {
  const picked = Object.fromEntries(key.split(',').map(part => part.split('~')));
  const chosen = {};
  for (const option of options) {
    const label = option.values.find(value => value.key === picked[option.key])?.label;
    if (!label) return null;
    chosen[option.name] = label;
  }
  return options.length ? chosen : null;
}

/**
 * Reads a product page's stock, or returns null if the page does not sell a product.
 * The store only counts stock when "tracked" is on. With it off, a 0 means nothing and the item is still sold.
 * Club and school pages (`club`) get the same size names as the imported products.
 */
export function parseStock(html, club = false) {
  const input = html.match(/<input[^>]*name="quantity"[^>]*>/)?.[0];
  // A sold-out page swaps the quantity box for "Out of stock."
  const soldOut = !input && /class="add-to-basket-out-of-stock-message">\s*Out of stock/i.test(html);
  const tracked = input?.match(/data-tracked="([^"]*)"/)?.[1];
  if (!soldOut && tracked === undefined) return null;
  if (!soldOut && tracked !== '1') return { state: 'untracked' };
  const count = value => value === '' || value == null || !Number.isFinite(Number(value)) ? null : Math.max(0, Number(value));
  const options = parseOptions(html);
  let variants = Object.entries(variantData(html).stocks ?? {}).flatMap(([key, value]) => {
    const chosen = chosenOptions(key, options);
    return chosen ? [{ options: chosen, left: count(value) }] : [];
  });
  if (club) variants = tidySizes({ options: options.map(option => ({ name: option.name, values: option.values.map(value => value.label) })), variants }).variants;
  return { state: 'tracked', left: soldOut && !variants.length ? 0 : options.length ? null : count(input?.match(/data-stock="([^"]*)"/)?.[1]), variants };
}

export function parseDetail(html, priceOf = withGst) {
  const options = parseOptions(html);
  const variants = Object.entries(variantData(html).prices ?? {}).flatMap(([key, data]) => {
    const chosen = chosenOptions(key, options);
    return chosen ? [{ options: chosen, price: priceOf(Number(data.ex_vat_price) || 0) }] : [];
  });
  const start = html.indexOf('id="row-product-description-default"');
  const end = html.indexOf('container-fluid-product-', start);
  const description = start < 0 ? '' : clean(html.slice(html.indexOf('>', start) + 1, end < 0 ? start + 6000 : html.lastIndexOf('<', end)));
  // The store's product code, such as BUFFUN033. ICON's price list has the same item as SSAFUN033.
  const sku = clean(html.match(/SKU:<\/span>\s*<span[^>]*>([^<]*)</)?.[1] ?? '').trim();
  return { options: options.map(({ name, values }) => ({ name, values: values.map(value => value.label) })), variants, description: description.slice(0, 700), sku };
}
