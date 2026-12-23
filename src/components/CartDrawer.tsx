import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import type { CartItem } from '../types';
import { categoryName, getClub, getProduct, money, productPrice } from '../lib/catalog';
import { shortLines } from '../lib/stock';
import { useStocks } from '../lib/useStock';
import { useCart } from '../context/CartContext';
import { Modal } from './Modal';
import { ProductPhoto } from './ProductPhoto';
import '../styles/commerce.css';

export interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
}

/** `left` is set when the store has fewer than the bag asks for. */
function CartLine({ item, left, onClose }: { item: CartItem; left?: number; onClose: () => void }) {
  const { updateQuantity, removeItem } = useCart();
  const product = getProduct(item.productId);
  const [draftQuantity, setDraftQuantity] = useState(String(item.quantity));

  useEffect(() => setDraftQuantity(String(item.quantity)), [item.quantity]);
  if (!product) return null;
  const club = product.club ? getClub(product.club) : undefined;
  const unitPrice = productPrice(product, item.options, item.personalisation);
  const optionText = Object.entries(item.options)
    .filter(([name, value]) => !(name === 'Option' && value === 'Standard'))
    .map(([name, value]) => name + ': ' + value).join(' · ');

  const commitQuantity = () => {
    const value = Number(draftQuantity);
    if (Number.isInteger(value) && value >= 1 && value <= 99) updateQuantity(item.key, value);
    else setDraftQuantity(String(item.quantity));
  };

  return (
    <article className="commerce-cart-line">
      <a className="commerce-cart-image" href={'#product/' + product.id} onClick={onClose}><ProductPhoto image={product.image} alt={product.name} label={false} /></a>
      <div className="commerce-cart-line-info">
        <span className="commerce-product-category">{club?.shortName ?? categoryName(product.category)}</span>
        <a className="commerce-cart-name" href={'#product/' + product.id} onClick={onClose}>{product.name}</a>
        {optionText && <p className="commerce-cart-options">{optionText}</p>}
        {item.personalisation && <p className="commerce-cart-options">Name: <strong>{item.personalisation}</strong></p>}
        {left !== undefined && <p className="commerce-cart-short" role="status">{left ? `Only ${left} left. Please lower the quantity.` : 'Unavailable. Please remove this item.'}</p>}
        <div className="commerce-cart-line-bottom">
          <div className="commerce-quantity commerce-quantity-small">
            <button type="button" onClick={() => updateQuantity(item.key, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={'Decrease quantity of ' + product.name}><Minus size={14} /></button>
            <input
              type="number" min={1} max={99} step={1}
              value={draftQuantity}
              onChange={event => setDraftQuantity(event.target.value)}
              onBlur={commitQuantity}
              onKeyDown={event => { if (event.key === 'Enter') { commitQuantity(); event.currentTarget.blur(); } }}
              aria-label={'Quantity of ' + product.name}
            />
            <button type="button" onClick={() => updateQuantity(item.key, item.quantity + 1)} disabled={item.quantity >= 99} aria-label={'Increase quantity of ' + product.name}><Plus size={14} /></button>
          </div>
          <strong className="commerce-cart-line-price">{money(Math.round(unitPrice * 100) * item.quantity / 100)}</strong>
        </div>
        <button type="button" className="commerce-remove" onClick={() => removeItem(item.key)} aria-label={'Remove ' + product.name}><Trash2 size={13} aria-hidden="true" />Remove</button>
      </div>
    </article>
  );
}

export function CartDrawer({ open, onClose, onCheckout }: CartDrawerProps) {
  const { items, count, subtotal } = useCart();
  const stocks = useStocks(open ? items.map(item => item.productId) : [], true);
  const short = new Map(shortLines(items, stocks).map(({ line, left }) => [line.key, left]));

  return (
    <Modal open={open} onClose={onClose} title={'Your bag (' + count + ')'} className="commerce-cart-panel" variant="panel">
      <div className="commerce-cart">
        {items.length ? (
          <>
            <div className="commerce-cart-items">{items.map(item => <CartLine key={item.key} item={item} left={short.get(item.key)} onClose={onClose} />)}</div>
            <div className="commerce-cart-summary">
              <div className="commerce-summary-line"><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
              <div className="commerce-summary-line commerce-summary-muted"><span>Includes GST</span><span>{money(Math.round(subtotal * 100 / 11) / 100)}</span></div>
              <p>Delivery calculated at checkout. Free pickup available.</p>
              <button type="button" className="btn btn-primary commerce-full-width" disabled={short.size > 0} onClick={() => { onClose(); onCheckout(); }}>Continue to checkout</button>
              <button type="button" className="commerce-continue" onClick={onClose}>Continue shopping</button>
              <small>Pay by card or charge to your school account</small>
            </div>
          </>
        ) : (
          <div className="commerce-cart-empty">
            <div className="commerce-empty-icon"><ShoppingBag size={32} strokeWidth={1.3} aria-hidden="true" /></div>
            <span className="eyebrow">A NEW SEASON STARTS HERE</span>
            <h3>Your next essentials<br />are waiting.</h3>
            <p>Fill your bag with club kit, training gear and game-day favourites.</p>
            <a href="#equipment" className="btn btn-dark" onClick={onClose}>Shop equipment</a>
            <a href="#clubs" className="commerce-inline-link" onClick={onClose}>Find your club</a>
          </div>
        )}
      </div>
    </Modal>
  );
}

export default CartDrawer;
