// Reads live stock from a product's page on the ICON store.
import { parseStock } from '../scripts/store.mjs';
import { getProduct } from '../src/lib/catalog';
import type { Stock } from '../src/lib/stock';

const UNKNOWN: Stock = { state: 'unknown' };

export async function readStock(productId: string, signal: AbortSignal): Promise<Stock> {
  const product = getProduct(productId);
  const source = product?.source;
  if (!source) return UNKNOWN;
  // The store drops a connection now and then, so ask twice.
  for (let attempt = 0; attempt < 2 && !signal.aborted; attempt++) {
    try {
      const response = await fetch(source, { signal });
      if (!response.ok) continue;
      const stock = parseStock(await response.text(), Boolean(product.club));
      if (stock) return stock;
      // A product taken off the store sends visitors to its section page instead.
      return new URL(response.url).pathname !== new URL(source).pathname ? { state: 'gone' } : UNKNOWN;
    } catch { /* try again */ }
  }
  return UNKNOWN;
}
