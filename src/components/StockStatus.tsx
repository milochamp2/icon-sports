import '../styles/shop.css';
import type { Stock } from '../lib/stock';
import { isSoldOut, stockLeft } from '../lib/stock';

const LOW = 5;

/** "In stock" is only said when the store has counted it. Items it does not count are "Available". */
export function StockStatus({ stock, options }: { stock: Stock | undefined; options?: Record<string, string> }) {
  const left = stockLeft(stock, options ?? {});
  const [kind, label] = isSoldOut(stock, options) ? ['out', 'Unavailable']
    : left !== null && left <= LOW ? ['low', `Only ${left} left`]
    : stock?.state === 'tracked' ? ['in', 'In stock']
    : stock?.state === 'untracked' ? ['in', 'Available']
    : ['', ''];
  // The empty line holds its space so cards do not jump when the answer arrives.
  return <span className={'stock' + (kind && ` stock-${kind}`)}>{label}</span>;
}
