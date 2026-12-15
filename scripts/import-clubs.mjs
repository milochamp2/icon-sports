// Refreshes the club and school shops from the current ICON store:
// src/data/football.json, cricket.json and schools.json.
//
//   npm run import:clubs              all three
//   npm run import:clubs -- schools   just one group
//
// Also saves each crest to public/assets. Prices are kept exactly as the club page
// shows them, because that is what members pay there today (the store adds no tax on top).
// Nothing is written if a page fails.
import { writeFileSync } from 'node:fs';
import { STORE, clean, get, parseDetail, parseListing, pool, tidyName } from './store.mjs';

const ASSETS = new URL('../public/assets/', import.meta.url);

// id -> store pages, and the words to drop from the front of product names.
const FOOTBALL = {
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

// East Ringwood Cricket Club's shop is kept by hand in src/data/catalog.ts.
const CRICKET = {
  'balwyn-cricket-club': [['balwyn-cricket-club'], /^balwyn (cc|cricket club)/i],
  'east-burwood-cc': [['east-burwood-cc'], /^east burwood (cc|cricket club)/i],
  'ferntree-gully-cc': [['ferntree-gully-footballers-cc-2'], /^ferntree gully footballers (cc|cricket club)/i],
  'glen-alvie-cc': [['glen-alvie-cc'], /^glen alvie (cc|cricket club)/i],
  'inverloch-cc': [['inverloch-cricket-club'], /^inverloch (cc|cricket club)/i],
  'knoxfield-cc': [['knoxfield-cricket-club'], /^knoxfield( tecoma)? (cc|cricket club)/i],
  'lilydale-cricket-club': [['lilydale-cricket-club'], /^lilydale (cc|cricket club)/i],
  'longford-cc': [['longford-cc'], /^longford (cc|cricket club)/i],
  'middle-park-cc': [['middle-park-cc-1'], /^middle park (cc|cricket club)/i],
  'mooroolbark-cc': [['mooroolbark-cc'], /^mooroolbark (cc|cricket club)/i],
  'mt-evelyn-cc': [['mt-eveyln-cc'], /^mt ev\w+ (cc|cricket club)/i],
  'mulgrave-wheelers-hill-cc': [['mulgrave-wheelers-hill-cricket-club'], /^(mwhcc|mulgrave[- ]wheelers hill (cc|cricket club))/i],
  'norwood-cricket-club': [['norwood-cricket-club'], /^norwood (cc|cricket club)/i],
  'nyora-cc': [['nyora-cc-1'], /^nyora (cc|cricket club)/i],
  'preston-ycw-cc': [['preston-ycw-district-cc'], /^preston ycw district( (cc|cricket club))?/i],
  'scoresby-cc': [['scoresby-cricket-club'], /^scoresby( (cc|cricket club))?/i],
  'seville-cc': [['seville-cricket-club'], /^seville (cc|cricket club)/i],
  'st-davids-cc': [['st-davids-cricket-club-1'], /^st david'?s (cc|cricket club)/i],
  'surrey-hills-cc': [['surrey-hills-cricket-club'], /^surrey hills (cc|cricket club)/i],
  'tyabb-cc': [['tyabb-cc'], /^tyabb (cc|cricket club)/i],
  'wantirna-south-cc': [['wantirna-south-cricket-club'], /^wantirna south (cc|cricket club)/i],
  'warranwood-cc': [['warranwood-cricket-club'], /^warranwood (cc|cricket club)/i],
  'wurruk-cc': [['wurruk-cc'], /^wurruk (cc|cricket club)/i],
};

const SCHOOLS = {
  'badger-creek-ps': [['badger-creek-primary-school', 'badger-creek-primary-school-staff'], /^badger creek (ps|primary school)/i],
  'bayswater-sc': [['bayswater-sc'], /^bayswater (sc|secondary college)/i],
  'beaumaris-sc': [['beaumaris-sc'], /^beaumaris (sc|secondary college)/i],
  'botanic-ridge-ps': [['botanic-ridge-ps'], /^botanic ridge( (ps|primary school))?/i],
  'doveton-college': [['doveton-college'], /^doveton college/i],
  'grayling-ps': [['grayling-primary-school'], /^grayling (ps|primary school)/i],
  'great-ryrie-ps': [['great-ryrie-primary-school'], /^great ryrie (ps|primary school)/i],
  'john-henry-ps': [['john-henry-primary-school'], /^john henry (ps|primary school)/i],
  'karoo-ps': [['karoo-primary-school'], /^karoo (ps|primary school)/i],
  'mernda-central': [['mernda-central'], /^mernda central( p-12)?/i],
  'ngayuk-college': [['ngayuk-college'], /^ngayuk college/i],
};

// Each group: its store index page (for crests), output file, shops, and the fewest products that count as a good import.
const SIZE_PLACEHOLDER = /choose|select/i;

const GROUPS = {
  football: { index: 'football', out: 'football.json', shops: FOOTBALL, minimum: 150 },
  cricket: { index: 'cricket', out: 'cricket.json', shops: CRICKET, minimum: 150 },
  schools: { index: 'schools', out: 'schools.json', shops: SCHOOLS, minimum: 20 },
};

// The store's listing for this club is a poster, so its crest was cut out by hand.
const KEEP_CREST = { 'emerald-fnc': 'club-emerald-fnc-crest.png' };

const FIXES = [
  [/\*+\s*new (fabric|item)\s*\*+|\bnew item\b/gi, ' '], [/lone sleeve/gi, 'Long Sleeve'], [/\bl\/sleeve\b|\bls$/gi, 'Long Sleeve'], [/floopy/gi, 'Floppy'], [/benaie/gi, 'Beanie'], [/\s+koji\b|coming soon/gi, ' '], [/^\s*(mt evelyn|mooroolbark|balwyn)\s+/i, ' '], [/^(senior)\s+-\s+/i, '$1 '], [/revers[ai]+ble/gi, 'Reversible'], [/!+/g, ' '], [/([a-z])(1\/4)/gi, '$1 $2'],
  [/\*+[^*]*\bnew\b[^*]*\*+/gi, part => part.replace(/\*+|\bnew\b/gi, ' ')], [/\(copy\)|\(?\*?available now\)?|\*+/gi, ' '],
  [/^\s*new\b/i, ' '], [/training shorts fabric/i, 'Training Shorts'], [/warm up top\s+training top/i, 'Training Top'], [/back pack/gi, 'Backpack'],
  [/subzeros?$/i, 'Subzero Jacket'], [/mil(a|e)ngee?\b|milange/gi, 'Melange'], [/reversiable/gi, 'Reversible'], [/taslin/gi, 'Taslan'],
  [/sub\s?zeros?\b/gi, 'Subzero'], [/warm[\s-]?up/gi, 'Warm-Up'], [/\bt[- ]?shirts?\b/gi, 'T-Shirt'], [/jnr/gi, 'Junior'],
  [/\b(1\/4|qtr) ?zip/gi, '1/4 Zip'], [/puffy/gi, 'Puffer'], [/track(ie|y) pants?|trackies/gi, 'Track Pants'], [/\bss\b/gi, 'Short Sleeve'],
];
function productName(raw, prefix) {
  let name = clean(raw).replace(/^[\s*]+/, '').replace(prefix, '');
  for (const [pattern, value] of FIXES) name = name.replace(pattern, value);
  name = name.replace(/\s+/g, ' ').replace(/^[\s\-–:/.]+|[\s\-–:/.]+$/g, '');
  name = tidyName(name.toUpperCase()).replace(/^As Colour/, 'AS Colour').replace(/\bFnc\b/g, 'FNC').replace(/\bTshirt/g, 'T-Shirt').replace(/\b(\d)XL/gi, '$1XL');
  return name.replace(/^./, c => c.toUpperCase());
}

// "MENS M", "kids10" and "MESN 5XL" -> "Men’s M", "Kids 10" and "Men’s 5XL".
function sizeName(raw) {
  let size = raw.trim().toUpperCase().replace(/^KDIS/, 'KIDS').replace(/^SIZE\s+/, '').replace(/^XX S$/, 'XXS').replace(/^SENIOR (LG|MED|S|XL)$/, (_, s) => 'SENIOR ' + ({ LG: 'L', MED: 'M' }[s] ?? s)).replace(/^MESN/, 'MENS').replace(/^(KIDS|JUNIOR|MENS|LADIES)(\d)/, '$1 $2')
    .replace(/\bX[- ]?SMALL\b/, 'XS').replace(/\bSMALL\b/, 'S').replace(/\bMEDIUM\b/, 'M').replace(/(\d?)X[- ]?LARGE\b/, '$1XL').replace(/\bLARGE\b/, 'L').replace(/^XX S$/, 'XXS');
  return size.replace(/^MEN'?S/, 'Men’s').replace(/^(WOMEN'?S|WOMANS)/, 'Women’s').replace(/^(KIDS|LADIES|JUNIOR|SENIOR|ADULT|YOUTH|BABY)/, word => word[0] + word.slice(1).toLowerCase());
}
const SIZE_GROUPS = ['Baby', 'Junior', 'Kids', 'Youth', 'Senior', 'Adult', 'Men’s', 'Women’s', 'Ladies'];
const LETTERS = ['2XS', 'XS', 'S', 'S/M', 'M', 'L', 'L/XL', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL', '7XL', '8XL'];
function sizeRank(size) {
  const group = SIZE_GROUPS.findIndex(name => size.startsWith(name));
  const rest = group < 0 ? size : size.slice(SIZE_GROUPS[group].length).trim();
  const letter = LETTERS.indexOf(rest);
  // Letter sizes without a group sit with the men’s sizes.
  return (group < 0 ? SIZE_GROUPS.indexOf('Men’s') : group) * 1000 + (letter < 0 ? 100 + (parseInt(rest, 10) || 0) : letter);
}
const isSize = value => /^(mens|mesn|men's|women|womans|kids|junior|ladies|baby|\d*x*-?(small|large)|medium)/i.test(value);
/** Club pages file some sizes under "Name", "Colour" or "Quantity"; put them back under Size. */
function tidySizes(detail) {
  const misfiled = detail.options.filter(option => option.name !== 'Size' && option.values.every(isSize));
  const hasSize = detail.options.some(option => option.name === 'Size');
  const renamed = new Set(misfiled.map(option => option.name));
  // The bag sets the quantity, so a "Quantity" dropdown is dropped.
  const options = detail.options.filter(option => option.name !== 'Quantity' && !(hasSize && misfiled.includes(option))).map(option => {
    if (option.name !== 'Size' && !misfiled.includes(option)) return option;
    const values = [...new Set(option.values.filter(value => !SIZE_PLACEHOLDER.test(value)).map(sizeName))].sort((a, b) => sizeRank(a) - sizeRank(b));
    return { name: 'Size', values };
  });
  // Prices per size, named the same way as the options above.
  const variantPrices = detail.variants.filter(variant => !Object.values(variant.options).some(value => SIZE_PLACEHOLDER.test(value))).map(variant => ({
    price: variant.price,
    options: Object.fromEntries(Object.entries(variant.options).filter(([name]) => name !== 'Quantity' && !(hasSize && renamed.has(name)))
      .map(([name, value]) => name === 'Size' || renamed.has(name) ? ['Size', sizeName(value)] : [name, value])),
  }));
  return { options, variantPrices };
}

const wanted = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(GROUPS);
for (const groupName of wanted) {
const { index, out, shops: CLUBS, minimum } = GROUPS[groupName] ?? {};
if (!CLUBS) throw new Error(`Unknown group "${groupName}". Choose from: ${Object.keys(GROUPS).join(', ')}`);
console.log(`\n${groupName}`);
const crests = new Map([...(await get(`${STORE}/${index}`)).matchAll(/<a[^>]+href="\/([^"]+)"[^>]*>(?:(?!<\/a>)[\s\S]){0,900}?<img[^>]+src="([^"]+)"/g)].map(match => [match[1], match[2]]));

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
    const { options, variantPrices } = tidySizes(detail);
    if (!(price > 0) || item.image.includes('no_image')) { console.log(`  ${id}: skipped "${item.name}" (${price > 0 ? 'no photo' : 'no price'})`); continue; }
    const name = productName(item.name, prefix);
    const key = `${name.toLowerCase()} ${price}`;
    if (products.has(key)) continue;
    const product = { id: `${id}-${item.id}`, name, price, image: item.image, options };
    if (new Set(prices).size > 1) {
      const sold = variantPrices.filter(variant => variant.price > 0);
      const valid = sold.every(variant => Object.entries(variant.options).every(([option, value]) => options.find(choice => choice.name === option)?.values.includes(value)));
      if (valid) Object.assign(product, { priceFrom: true, variantPrices: sold });
      else console.log(`  ${id}: "${name}" has prices per size that could not be matched; charging $${price} for every size`);
    }
    products.set(key, {
      ...product,
      description: detail.description, source: item.url,
    });
  }
  let logo = KEEP_CREST[id];
  if (!logo) {
    const crestUrl = crests.get(pages[0]);
    if (!crestUrl) throw new Error(`No crest found for ${id}`);
    logo = `club-${id}.${crestUrl.split('.').pop()}`;
    writeFileSync(new URL(logo, ASSETS), await get(crestUrl, 'bytes'));
  }
  clubs.push({ id, logo: `assets/${logo}`, sizeGuide, source: `${STORE}/${pages[0]}`, products: [...products.values()] });
  console.log(`${id}: ${products.size} products`);
});

const total = clubs.reduce((sum, club) => sum + club.products.length, 0);
if (total < minimum) throw new Error(`Only ${total} products found; keeping the existing file.`);
const order = Object.keys(CLUBS);
clubs.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
writeFileSync(new URL(`../src/data/${out}`, import.meta.url), `[\n${clubs.map(club => JSON.stringify(club)).join(',\n')}\n]\n`);
console.log(`Saved ${total} products for ${clubs.length} clubs.`);
}
