// Stock rules shared by the website and the payment server. Counts come from the ICON store.
import type { CartItem } from '../types';

export type Stock =
  /** The store could not be reached. */
  | { state: 'unknown' }
  /** The store sells it but does not count it. */
  | { state: 'untracked' }
  /** The store no longer sells it. */
  | { state: 'gone' }
  /** The store counts it. `left` is null where a count is missing. */
  | { state: 'tracked'; left: number | null; variants: { options: Record<string, string>; left: number | null }[] };

type Options = Record<string, string>;

/** How many are left, or null when there is no count to go by. */
export function stockLeft(stock: Stock | undefined, options: Options): number | null {
  if (stock?.state === 'gone') return 0;
  if (stock?.state !== 'tracked') return null;
  if (!stock.variants.length) return stock.left;
  const match = stock.variants.find(variant => Object.entries(variant.options).every(([name, value]) => options[name] === value));
  // We sell some items, such as bags, without the store's size choice.
  if (!match) return stock.variants.every(variant => variant.left === 0) ? 0 : null;
  return match.left;
}

/** True when nothing matching the choices made so far can be bought. Unmade choices are ''. */
export function isSoldOut(stock: Stock | undefined, options: Options = {}): boolean {
  if (stock?.state !== 'tracked' || !stock.variants.length) return stockLeft(stock, options) === 0;
  const matches = stock.variants.filter(variant => Object.entries(variant.options).every(([name, value]) => !options[name] || options[name] === value));
  return matches.length > 0 && matches.every(variant => variant.left === 0);
}

type Line = Pick<CartItem, 'productId' | 'options' | 'quantity'>;

/** Order lines asking for more than the store has, counting the same item across lines. */
export function shortLines<T extends Line>(lines: T[], stocks: Record<string, Stock | undefined>): { line: T; left: number }[] {
  const key = (line: Line) => JSON.stringify([line.productId, Object.entries(line.options).sort()]);
  const wanted = new Map<string, number>();
  for (const line of lines) wanted.set(key(line), (wanted.get(key(line)) ?? 0) + line.quantity);
  return lines.flatMap(line => {
    const left = stockLeft(stocks[line.productId], line.options);
    return left !== null && wanted.get(key(line))! > left ? [{ line, left }] : [];
  });
}
