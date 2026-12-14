// Refreshes src/data/football.json from the football club pages of the current ICON store.
//
//   npm run import:clubs
//
// Also saves each club's crest to public/assets. Prices are kept exactly as the club page
// shows them, because that is what members pay there today (the store adds no tax on top).
// Nothing is written if a page fails.
import { writeFileSync } from 'node:fs';
import { STORE, clean, get, parseDetail, parseListing, pool, tidyName } from './store.mjs';

const OUT = new URL('../src/data/football.json', import.meta.url);
const ASSETS = new URL('../public/assets/', import.meta.url);

// id -> store pages, and the words to drop from the front of product names.
const CLUBS = {
  'east-ringwood-fc': [['east-ringwood-senior-football-club'], /^east ringwood (fc|football club)/i],
  'east-ringwood-jfc': [['east-ringwood-jfc'], /^east ringwood jfc/i],
  'north-ringwood-fc': [['north-ringwood-football-club'], /^north ringwood fc/i],
  'mooroolbark-fc': [['mooroolbark-senior-football-club'], /^mooroolbark( (snr|senior|fnc|fc))*/i],
  'beaconsfield-fc': [['beaconsfield-football-club'], /^beaconsfield fc/i],
  'scoresby-fnc': [['scoresby-fnc'], /^scoresby\s+fnc/i],
  'emerald-fnc': [['emerald-fnc'], /^emerald( fnc)?/i],
  'kilsyth-fnc': [['kilsyth-fnc'], /^kilsyth fnc/i],
  'blackburn-fnc': [['blackburn-football-netball-club'], /^blackburn fnc/i],
  'woori-yallock-fnc': [['woori-yallack-fnc'], /^woori yallock/i],
  'healesville-fnc': [['healesville-football-netball-club'], /^healesville\s+fnc/i],
  'dromana-jfnc': [['dromana-jfnc'], /^dromana jfnc/i],
  'tyabb-fnc': [['tyabb-fnc'], /^tyabb fnc/i],
  'wandin-fnc': [['wandin-football-netball-club'], /^wandin fnc/i],
  'sale-fnc': [['sale-football-netball-club-embroidered-items', 'sale-football-netball-club-sublimation-items'], /^sfnc/i],
  'st-bedes-mentone-tigers': [['st-bedesmentone-tigers-afc'], /^st bedes mentone? tigers fc/i],
  'parkdale-vultures': [['parkdale-vultures-fnc'], /^parkdale vultures/i],
  'southside-jfc': [['southside-junior-football-club'], /^southside jnr fc/i],
  'forest-hill-fc': [['forest-hill-football-club'], /^(forest hill football club|fhfn?c)/i],
  'nunawading-fnc': [['nunawading-football-netball-club'], /^nunawading( fnc)?/i],
  'moorabbin-fc': [['moorabbin-fc'], /^moorabbin fc/i],
  'templestowe-fc': [['templestowe-football-club'], /^templestowe (football club|fc|football)/i],
  'echuca-united-fnc': [['echuca-united-fnc'], /^echuca united( fnc)?/i],
  'doncaster-east-fc': [['doncaster-east-football-club'], /^doncaster east fc/i],
  'heatherton-fnc': [['heatherton-fnc'], /^heatherton fnc/i],
  'croydon-north-mloc': [['croydon-north-football-club'], /^croydon (nth|north) mloc/i],
  'aquinas-ocfc': [['aquinas-old-collegians'], /^aquinas( ocfc)?/i],
};

// The store's listing for this club is a poster, so its crest was cut out by hand.
const KEEP_CREST = { 'emerald-fnc': 'club-emerald-fnc-crest.png' };

const FIXES = [
  [/\*+[^*]*\bnew\b[^*]*\*+/gi, part => part.replace(/\*+|\bnew\b/gi, ' ')], [/\(copy\)|\(?\*?available now\)?|\*+/gi, ' '],
  [/^\s*new\b/i, ' '], [/training shorts fabric/i, 'Training Shorts'], [/warm up top\s+training top/i, 'Training Top'], [/back pack/gi, 'Backpack'],
  [/subzeros?$/i, 'Subzero Jacket'], [/mil(a|e)ngee?\b|milange/gi, 'Melange'], [/reversiable/gi, 'Reversible'], [/taslin/gi, 'Taslan'],
  [/sub\s?zeros?\b/gi, 'Subzero'], [/warm[\s-]?up/gi, 'Warm-Up'], [/\bt[- ]?shirts?\b/gi, 'T-Shirt'], [/jnr/gi, 'Junior'],
  [/\b(1\/4|qtr) ?zip/gi, '1/4 Zip'], [/puffy/gi, 'Puffer'], [/track(ie|y) pants?|trackies/gi, 'Track Pants'], [/\bss\b/gi, 'Short Sleeve'],
];
function productName(raw, prefix) {
  let name = clean(raw).replace(prefix, '');
  for (const [pattern, value] of FIXES) name = name.replace(pattern, value);
  name = name.replace(/\s+/g, ' ').replace(/^[\s\-–:/.]+|[\s\-–:/.]+$/g, '');
  name = tidyName(name.toUpperCase()).replace(/^As Colour/, 'AS Colour').replace(/\bFnc\b/g, 'FNC').replace(/\bTshirt/g, 'T-Shirt').replace(/\b(\d)XL/gi, '$1XL');
  return name.replace(/^./, c => c.toUpperCase());
}

// "MENS M", "kids10" and "MESN 5XL" -> "Men’s M", "Kids 10" and "Men’s 5XL".
function sizeName(raw) {
  let size = raw.trim().toUpperCase().replace(/^MESN/, 'MENS').replace(/^(KIDS|JUNIOR|MENS|LADIES)(\d)/, '$1 $2')
    .replace(/\bX[- ]?SMALL\b/, 'XS').replace(/\bSMALL\b/, 'S').replace(/\bMEDIUM\b/, 'M').replace(/(\d?)X[- ]?LARGE\b/, '$1XL').replace(/\bLARGE\b/, 'L');
  return size.replace(/^MEN'?S/, 'Men’s').replace(/^(WOMEN'?S|WOMANS)/, 'Women’s').replace(/^(KIDS|LADIES|JUNIOR|ADULT|YOUTH|BABY)/, word => word[0] + word.slice(1).toLowerCase());
}
const GROUPS = ['Baby', 'Junior', 'Kids', 'Youth', 'Adult', 'Men’s', 'Women’s', 'Ladies'];
const LETTERS = ['2XS', 'XS', 'S', 'S/M', 'M', 'L', 'L/XL', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL', '7XL', '8XL'];
function sizeRank(size) {
  const group = GROUPS.findIndex(name => size.startsWith(name));
  const rest = group < 0 ? size : size.slice(GROUPS[group].length).trim();
  const letter = LETTERS.indexOf(rest);
  // Letter sizes without a group sit with the men’s sizes.
  return (group < 0 ? GROUPS.indexOf('Men’s') : group) * 1000 + (letter < 0 ? 100 + (parseInt(rest, 10) || 0) : letter);
}
const isSize = value => /^(mens|mesn|men's|women|womans|kids|junior|ladies|baby|\d*x*-?(small|large)|medium)/i.test(value);
/** Club pages file some sizes under "Name", "Colour" or "Quantity"; put them back under Size. */
function tidySizes(detail) {
  const misfiled = detail.options.filter(option => option.name !== 'Size' && option.values.every(isSize));
  const hasSize = detail.options.some(option => option.name === 'Size');
  const options = detail.options.filter(option => !(hasSize && misfiled.includes(option))).map(option => {
    if (option.name !== 'Size' && !misfiled.includes(option)) return option;
    const values = [...new Set(option.values.filter(value => !/choose/i.test(value)).map(sizeName))].sort((a, b) => sizeRank(a) - sizeRank(b));
    return { name: 'Size', values };
  });
  return options;
}

const crests = new Map([...(await get(`${STORE}/football`)).matchAll(/<a[^>]+href="\/([^"]+)"[^>]*>(?:(?!<\/a>)[\s\S]){0,900}?<img[^>]+src="([^"]+)"/g)].map(match => [match[1], match[2]]));

const clubs = [];
await pool(Object.entries(CLUBS), async ([id, [pages, prefix]]) => {
  const products = new Map();
  let sizeGuide = '';
  for (const page of pages) for (const item of parseListing(await get(`${STORE}/${page}`))) {
    if (/size (chart|guide)/i.test(item.name)) { sizeGuide ||= item.image; continue; }
    const detail = parseDetail(await get(item.url), price => price);
    const prices = detail.variants.map(variant => variant.price).filter(price => price > 0);
    let price = prices.length ? Math.min(...prices) : item.price;
    if (item.price > 0 && price > item.price * 2) { console.log(`  ${id}: "${item.name}" lists at $${item.price} but its sizes say $${price}; kept $${item.price}`); price = item.price; }
    const options = tidySizes(detail);
    if (!(price > 0) || item.image.includes('no_image')) { console.log(`  ${id}: skipped "${item.name}" (${price > 0 ? 'no photo' : 'no price'})`); continue; }
    const name = productName(item.name, prefix);
    const key = `${name.toLowerCase()} ${price}`;
    if (products.has(key)) continue;
    if (new Set(prices).size > 1) throw new Error(`${item.url} has different prices per size, which this script does not handle yet`);
    products.set(key, {
      id: `${id}-${item.id}`, name, price, image: item.image, options,
      description: detail.description, source: item.url,
    });
  }
  let logo = KEEP_CREST[id];
  if (!logo) {
    const crestUrl = crests.get(pages[0]);
    if (!crestUrl) throw new Error(`No crest found for ${id}`);
    const response = await fetch(crestUrl);
    if (!response.ok) throw new Error(`Crest for ${id}: HTTP ${response.status}`);
    logo = `club-${id}.${crestUrl.split('.').pop()}`;
    writeFileSync(new URL(logo, ASSETS), Buffer.from(await response.arrayBuffer()));
  }
  clubs.push({ id, logo: `assets/${logo}`, sizeGuide, source: `${STORE}/${pages[0]}`, products: [...products.values()] });
  console.log(`${id}: ${products.size} products`);
});

const total = clubs.reduce((sum, club) => sum + club.products.length, 0);
if (total < 150) throw new Error(`Only ${total} products found; keeping the existing file.`);
const order = Object.keys(CLUBS);
clubs.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
writeFileSync(OUT, `[\n${clubs.map(club => JSON.stringify(club)).join(',\n')}\n]\n`);
console.log(`Saved ${total} products for ${clubs.length} clubs.`);
