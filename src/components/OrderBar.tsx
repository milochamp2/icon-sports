import { useCart } from '../context/CartContext';
import { money } from '../lib/catalog';
import '../styles/order-bar.css';

/** Running order total while shopping. Shown to guests too, so nobody loses sight of their order. */
export function OrderBar({ onReview }: { onReview: () => void }) {
  const { count, subtotal } = useCart();
  if (!count) return null;
  return <div className="order-bar" role="region" aria-label="Your order">
    <div className="container">
      <p><strong>{count} {count === 1 ? 'item' : 'items'}</strong><span>{money(subtotal)} inc GST</span></p>
      <button type="button" className="btn btn-primary" onClick={onReview}>Review order</button>
    </div>
  </div>;
}
