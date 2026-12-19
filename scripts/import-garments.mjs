// Refreshes the blank garments shown in the printing preview from AS Colour's website.
//   npm run import:garments
// Reads one product page per garment for its colours, then saves a front and back
// photo of every colour. AS Colour offers these photos to its customers at ascolour.com.au/downloads.
// Its robots.txt asks for ten seconds between pages, so please keep PAGE_GAP. Photos already saved
// are skipped; delete public/assets/garments to fetch them all again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://www.ascolour.com.au';
const PAGE_GAP = 10_000, PHOTO_GAP = 1000;
const DATA = new URL('../src/data/garments.json', import.meta.url);
const PHOTOS = new URL('../public/assets/garments/', import.meta.url);

/** `photo` is how AS Colour starts the file names of that style's photos. */
const STYLES = {
  tee: { style: 'Classic Tee', code: '5026', page: 'classic-tee-5026', photo: /^5026_CLASSIC_TEE_/ },
  singlet: { style: 'Barnard Tank', code: '5025', page: 'barnard-tank-5025', photo: /^5025_BARNARD_TANK_/ },
  longsleeve: { style: 'Classic L/S Tee', code: '5071', page: 'classic-l-s-tee-5071', photo: /^5071_CLASSIC_(LONGSLEEVE|LS_TEE|LS)_/ },
  hoodie: { style: 'Supply Hood', code: '5101', page: 'supply-hood-5101', photo: /^5101_SUPPLY_HOOD_/ },
  crew: { style: 'Supply Crew', code: '5100', page: 'supply-crew-5100', photo: /^5100_SUPPLY_CREW_/ },
  cap: { style: 'Access Cap', code: '1130', page: 'access-cap-1130', photo: /^1130_ACCESS_CAP_/, noBack: true, width: 1000 },
};

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function get(url, headers) {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
}

mkdirSync(PHOTOS, { recursive: true });
const garments = {};
const wanted = [];
for (const [id, { style, code, page, photo, noBack, width = 750 }] of Object.entries(STYLES)) {
  if (Object.keys(garments).length) await sleep(PAGE_GAP);
  const url = `${SITE}/${page}/`;
  const html = await (await get(url)).text();

  const files = new Map();
  for (const match of html.matchAll(/(https:\/\/cdn11\.bigcommerce\.com\/[\w-]+\/images\/stencil)\/[^/"]+\/(products\/\d+\/\d+\/(\w+?)__[\d.]+\.(?:jpg|png))/g)) {
    if (photo.test(match[3])) files.set(match[3].replace(photo, ''), `${match[1]}/${width}w/${match[2]}`);
  }

  const colours = [];
  for (const [, title, value] of html.matchAll(/title="([^"]+)" style="background-color: (#[0-9A-F]{6})"/gi)) {
    const key = title.trim().replaceAll(' ', '_').toUpperCase();
    const name = title[0].toUpperCase() + title.slice(1).toLowerCase();
    if (colours.some(colour => colour.name === name)) continue;
    // Some caps are pictured at an angle, with the front view as an extra photo.
    const front = files.get(`${key}_FRONT`) ?? files.get(key), back = files.get(`${key}_BACK`);
    if (!front || (!noBack && !back)) { console.log(`PROBLEM ${style}: no photo of ${name}, left out`); continue; }
    const file = `${code}-${key.toLowerCase().replaceAll('_', '-')}`;
    wanted.push([`${file}.webp`, front]);
    if (!noBack) wanted.push([`${file}-back.webp`, back]);
    colours.push({ name, value, image: file });
  }
  if (!colours.length) throw new Error(`${style}: no colours found. Has AS Colour changed its pages?`);
  garments[id] = { style, code, url, colours };
  console.log(`${style} ${code}: ${colours.length} colours`);
}

let saved = 0;
for (const [file, url] of wanted) {
  const to = new URL(file, PHOTOS);
  if (existsSync(to)) continue;
  const response = await get(url, { Accept: 'image/webp' });
  if (response.headers.get('content-type') !== 'image/webp') throw new Error(`${url}: not a WebP photo`);
  writeFileSync(to, Buffer.from(await response.arrayBuffer()));
  saved++;
  await sleep(PHOTO_GAP);
}
const text = JSON.stringify(garments, null, 1) + '\n';
if (!existsSync(DATA) || readFileSync(DATA, 'utf8') !== text) writeFileSync(DATA, text);
console.log(`${wanted.length} photos, ${saved} new.`);
