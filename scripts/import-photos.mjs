// Saves a copy of every product photo in public/assets/products and points the catalogue at it,
// so the shop does not wait on the old store's image server. Runs after each product import.
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { pool } from './store.mjs';

const FOLDER = 'public/assets/products';
const files = ['src/data/equipment.json', 'src/data/football.json', 'src/data/cricket.json', 'src/data/basketball.json', 'src/data/netball.json', 'src/data/more-clubs.json', 'src/data/schools.json'];
const catalogues = files.map((file) => JSON.parse(readFileSync(file, 'utf8')));
const products = catalogues.flatMap((rows) => rows.flatMap((row) => row.products ?? row));
const remote = [...new Set(products.map((product) => product.image).filter((image) => /^https:/.test(image)))];
// The store names every photo by a unique code, so the last part of the address is enough.
const fileName = (url) => new URL(url).pathname.split('/').pop().toLowerCase();

mkdirSync(FOLDER, { recursive: true });
const failed = [];
await pool(remote, async (url) => {
  const target = `${FOLDER}/${fileName(url)}`;
  if (existsSync(target)) return;
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error(`answered ${response.status}`);
      writeFileSync(target, Buffer.from(await response.arrayBuffer()));
      return;
    } catch (error) {
      if (attempt === 5) failed.push(`${url}: ${error.message}`);
      else await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
});

// A photo that could not be copied keeps its original address, and is tried again next time.
for (const product of products) {
  if (/^https:/.test(product.image) && existsSync(`${FOLDER}/${fileName(product.image)}`)) product.image = `assets/products/${fileName(product.image)}`;
}
files.forEach((file, index) => writeFileSync(file, `[\n${catalogues[index].map((row) => JSON.stringify(row)).join(",\n")}\n]\n`));

if (!failed.length) {
  const used = new Set(products.map((product) => product.image.split('/').pop()));
  for (const file of readdirSync(FOLDER)) if (!used.has(file)) unlinkSync(`${FOLDER}/${file}`);
}
console.log(`${products.length} products, ${readdirSync(FOLDER).length} photos saved, ${failed.length} could not be copied`);
if (failed.length) console.log(failed.join('\n'));
