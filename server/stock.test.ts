import { afterEach, describe, expect, it, vi } from 'vitest';
import { keepOrder, parseStock } from '../scripts/store.mjs';
import { tidySizes } from '../scripts/sizes.mjs';
import { isSoldOut, shortLines, stockLeft } from '../src/lib/stock';
import type { Stock } from '../src/lib/stock';
import { GET } from './stock';

// Fixed sample products, so a price change in the store does not break these tests.
vi.mock('../src/data/equipment.json', async () => ({ default: (await import('../tests/equipment-sample.json')).default }));

const sizes = `<select class="form-control variant-select" data-attribute="size" id="variant-select-size">
  <option data-value="small">Small</option><option data-value="large">Large</option></select>
  <input type="number" name="quantity" value="1" data-stock="15" data-tracked="1" />
  <script>var variant_data = {"prices":{},"stocks":{"size~small":"0","size~large":"15"}};</script>`;
const hoodie: Stock = { state: 'tracked', left: null, variants: [{ options: { Size: 'Small' }, left: 0 }, { options: { Size: 'Large' }, left: 15 }] };

afterEach(() => { vi.unstubAllGlobals(); });

describe('reading a store page', () => {
  it('reads the count for each size', () => expect(parseStock(sizes)).toEqual(hoodie));
  it('uses our size names for club products', () => {
    expect(parseStock(sizes, true)).toMatchObject({ variants: [{ options: { Size: 'S' }, left: 0 }, { options: { Size: 'L' }, left: 15 }] });
  });
  it('ignores the number when the store is not counting', () => {
    expect(parseStock('<input name="quantity" data-stock="0" data-tracked="0">')).toEqual({ state: 'untracked' });
  });
  it('reads a sold-out page, which has no quantity box', () => {
    const soldOut = '<p class="add-to-basket-out-of-stock-message">\n  Out of stock. </p>';
    expect(parseStock(soldOut)).toEqual({ state: 'tracked', left: 0, variants: [] });
    expect(parseStock(sizes.replace(/<input.*>/, soldOut))).toEqual(hoodie);
  });
  it('knows when the page is not a product', () => expect(parseStock('<h1>Coaches boards</h1>')).toBeNull());
});

describe('stock rules', () => {
  it('marks one size sold out without closing the product', () => {
    expect(isSoldOut(hoodie)).toBe(false);
    expect(isSoldOut(hoodie, { Size: '' })).toBe(false);
    expect(isSoldOut(hoodie, { Size: 'Small' })).toBe(true);
    expect(stockLeft(hoodie, { Size: 'Large' })).toBe(15);
  });
  it('treats unknown, uncounted and removed products correctly', () => {
    expect(isSoldOut(undefined)).toBe(false);
    expect(isSoldOut({ state: 'unknown' })).toBe(false);
    expect(isSoldOut({ state: 'untracked' })).toBe(false);
    expect(isSoldOut({ state: 'gone' })).toBe(true);
  });
  it('adds up the same size across lines, such as two printed names', () => {
    const line = { productId: 'hoodie', options: { Size: 'Large' }, quantity: 8 };
    expect(shortLines([line], { hoodie })).toEqual([]);
    expect(shortLines([line, { ...line }], { hoodie })).toHaveLength(2);
  });
});

describe('GET /api/stock', () => {
  const ask = (id: string) => GET(new Request(`https://shop.example/api/stock?id=${id}`));
  const reply = (body: string, url: string) => Object.defineProperty(new Response(body), 'url', { value: url });

  it('only looks up products in the catalogue', async () => {
    const store = vi.fn();
    vi.stubGlobal('fetch', store);
    expect((await ask('https://example.com')).status).toBe(404);
    expect(store).not.toHaveBeenCalled();
  });
  it('says a product is gone when the store sends visitors elsewhere', async () => {
    vi.stubGlobal('fetch', async () => reply('<h1>Games</h1>', 'https://melbourne.icon-sports.com.au/indoor-games'));
    expect(await (await ask('equipment-2471')).json()).toEqual({ state: 'gone' });
  });
  it('does not guess, or cache, when the store fails', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 500 }));
    const response = await ask('equipment-2471');
    expect(await response.json()).toEqual({ state: 'unknown' });
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });
});

describe('product update', () => {
  it('keeps sizes the store filed under Quantity, and drops a real quantity list', () => {
    expect(tidySizes({ options: [{ name: 'Quantity', values: ['Kids 8', 'Mens M'] }], variants: [{ options: { Quantity: 'Mens M' }, price: 40 }] }))
      .toEqual({ options: [{ name: 'Size', values: ['Kids 8', 'Men’s M'] }], variants: [{ options: { Size: 'Men’s M' }, price: 40 }] });
    expect(tidySizes({ options: [{ name: 'Quantity', values: ['1', '2'] }], variants: [] }).options).toEqual([]);
  });
  it('keeps products in the same order, with new ones last', () => {
    expect(keepOrder([{ id: 'c' }, { id: 'new' }, { id: 'a' }], [{ id: 'a' }, { id: 'b' }, { id: 'c' }]).map(({ id }) => id)).toEqual(['a', 'c', 'new']);
  });
});
