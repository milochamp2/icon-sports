// Brings every product, price, size and photo up to date with the ICON store.
//
//   npm run sync
//
// GitHub runs this on a timer (.github/workflows/sync-products.yml). Each part is imported on
// its own, so one broken page does not hold back the rest. Ends with an error if any part failed.
import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';

const FILES = ['equipment', 'football', 'cricket', 'basketball', 'netball', 'more-clubs', 'schools'];
const GROUPS = ['football', 'cricket', 'basketball', 'netball', 'more', 'schools'];

const read = () => new Map(FILES.flatMap(file => JSON.parse(readFileSync(`src/data/${file}.json`, 'utf8')))
  .flatMap(row => row.products?.map(product => ({ ...product, shop: row.id })) ?? { ...row, shop: 'equipment' })
  .map(product => [product.id, product]));

const problems = [];
const closed = [];
function run(label, ...args) {
  console.log(`\n== ${label}`);
  const { status, stdout, stderr } = spawnSync(process.execPath, args, { encoding: 'utf8', maxBuffer: 1e8 });
  console.log(stdout + stderr);
  const marked = word => stdout.split('\n').filter(line => line.startsWith(`${word} `)).map(line => line.slice(word.length + 1));
  closed.push(...marked('CLOSED'));
  if (status === 0) return;
  const lines = marked('PROBLEM');
  problems.push(...lines);
  const crash = stderr.match(/Error: (.*)/)?.[1];
  if (crash || !lines.length) problems.push(`${label}: ${crash ?? 'import failed'}`);
}

const before = read();
run('equipment', 'scripts/import-equipment.mjs');
for (const group of GROUPS) run(group, 'scripts/import-clubs.mjs', group);
run('photos', 'scripts/import-photos.mjs');
const after = read();

const label = product => `${product.name} (${product.shop}), $${product.price}`;
const sections = {
  'New products': [...after.values()].filter(product => !before.has(product.id)).map(label),
  'Removed products': [...before.values()].filter(product => !after.has(product.id)).map(label),
  'Price changes': [...after.values()].filter(product => before.has(product.id) && before.get(product.id).price !== product.price)
    .map(product => `${product.name} (${product.shop}): $${before.get(product.id).price} → $${product.price}`),
  'Taken off the ICON store, still shown here': closed,
  Problems: problems,
};
const summary = `# ICON store update\n\n${after.size} products\n${Object.entries(sections)
  .map(([title, lines]) => `\n## ${title}: ${lines.length}\n\n${lines.map(line => `- ${line}`).join('\n')}\n`).join('')}`;
console.log(summary);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
if (problems.length) process.exitCode = 1;
