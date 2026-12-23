// Turns ICON's price list spreadsheet into src/data/price-list.json.
//   npm run import:prices -- "C:\path\to\price list.xlsx"
// Only products with a sport and group, such as "AFL/footballs", are kept: those are the ones ICON has
// finished. For a sport where every product is finished, the website shows only ICON's list, apart from store
// products whose code the spreadsheet files somewhere not yet finished (`laterCodes`), such as pumps under General PE.
// Panel rates are school prices, so they are never written to the website's code.
import { writeFileSync } from 'node:fs';
import { readXlsx } from './xlsx.mjs';

const OUT = new URL('../src/data/price-list.json', import.meta.url);
const path = process.argv[2];
if (!path) { console.error('Give the spreadsheet: npm run import:prices -- "price list.xlsx"'); process.exit(1); }

const words = text => String(text ?? '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
/** ICON's sport names, in the words they are written with, and the website's sport. */
const SPORTS = {
  'afl': 'afl', 'athletics': 'athletics', 'badminton': 'badminton', 'baseball softball t ball': 'baseball-softball-t-ball',
  'basketball': 'basketball', 'clothing': 'clothing', 'cricket': 'cricket', 'fitness': 'fitness', 'fun and games': 'fun-games',
  'golf': 'golf', 'ground marking': 'ground-marking', 'gymnastics': 'gymnastics', 'handball': 'handball', 'hockey': 'hockey',
  'netball': 'netball', 'racquet sports': 'racquet-sports', 'ribbons pinned and medals': 'ribbons-medals', 'rugby': 'rugby',
  'soccer': 'soccer', 'storage': 'storage', 'swimming': 'swimming', 'table tennis': 'table-tennis', 'volleyball': 'volleyball',
  'waterpolo': 'waterpolo', 'general pe multi sport': null,
};
/** Spelling in ICON's group names, and one way of writing each. */
const SPELLING = {
  discuss: 'discus', tatapes: 'tapes', kump: 'jump', javeling: 'javelin', racquests: 'racquets', shuttlecoacks: 'shuttlecocks',
  basktballs: 'basketballs', coachers: 'coaches', traning: 'training', stopwatchers: 'stopwatches', dumbells: 'dumbbells', and: '&',
  hurdle: 'hurdles', helmet: 'helmets', bat: 'bats', ball: 'balls', kettlebell: 'kettlebells', stopwatch: 'stopwatches', timer: 'timers', baton: 'batons',
};
const UNITS = [[/^(each)?$/, ''], [/^(pair|pr)$/, 'Pair'], [/^(doz|dzn|dozen)$/, 'Dozen'], [/^set\s*(\d+)$/, 'Set of $1'], [/^(pk|pack)\s*(\d+)$/, 'Pack of $2'],
  [/^(\d+)\s*pack$/, 'Pack of $1'], [/^tube\s*(\d+)$/, 'Tube of $1'], [/^box\s*(\d+)$/, 'Box of $1']];

/** "Set:4" -> "Set of 4", "Each:" -> "". Anything unexpected is shown as ICON wrote it. */
function unit(text) {
  const plain = String(text ?? '').toLowerCase().replace(/[:\s]+/g, ' ').trim();
  for (const [pattern, label] of UNITS) if (pattern.test(plain)) return plain.replace(pattern, label);
  return String(text).replace(/:$/, '').trim();
}

const sheets = readXlsx(path);
const sheet = Object.values(sheets).find(rows => rows.some(row => row?.some(cell => /product code/i.test(cell))));
if (!sheet) throw new Error('No sheet has a "Product Code" heading.');
const headingRow = sheet.findIndex(row => row?.some(cell => /product code/i.test(cell)));
const heading = sheet[headingRow].map(cell => String(cell ?? ''));
const column = pattern => { const index = heading.findIndex(cell => pattern.test(cell)); if (index < 0) throw new Error(`No ${pattern} column.`); return index; };
const at = { code: column(/code/i), name: column(/name/i), unit: column(/unit/i), price: column(/rrp|list price/i), category: column(/sport|categor/i) };
const sportNames = Object.keys(SPORTS).sort((a, b) => b.length - a.length);

const products = [], problems = [], sportRows = {}, later = new Set();
const codeKey = code => code.toUpperCase().replace(/\s+/g, '').replace(/^(SSA|BUF)/, '');
for (const row of sheet.slice(headingRow + 1)) {
  const code = String(row?.[at.code] ?? '').trim(), name = String(row?.[at.name] ?? '').replace(/\s+/g, ' ').trim();
  if (!code || !name) continue;
  const category = words(row[at.category]);
  const sportName = sportNames.find(sport => category === sport || category.startsWith(`${sport} `));
  if (sportName === undefined) { problems.push(`${code} ${name}: unknown sport "${row[at.category]}"`); continue; }
  const sport = SPORTS[sportName];
  const group = category.slice(sportName.length).trim().split(' ').filter(Boolean).map(word => SPELLING[word] ?? word).join(' ');
  if (sport) (sportRows[sport] ??= []).push(Boolean(group));
  if (!group || !sport) { later.add(codeKey(code)); continue; }
  const price = Number(row[at.price]);
  if (!(price > 0)) { problems.push(`${code} ${name}: no RRP`); continue; }
  products.push({ code, name, unit: unit(row[at.unit]), price: Math.round(Number(price.toFixed(6)) * 100) / 100, sport, group });
}

const finishedSports = Object.entries(sportRows).filter(([, rows]) => rows.every(Boolean)).map(([sport]) => sport).sort();
writeFileSync(OUT, JSON.stringify({ finishedSports, products, laterCodes: [...later].sort() }, null, 1) + '\n');
console.log(`${products.length} finished products. Sports shown only from this list: ${finishedSports.join(', ')}`);
for (const problem of problems) console.log(`PROBLEM ${problem}`);
