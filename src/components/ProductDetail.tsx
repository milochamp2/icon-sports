import { useEffect, useId, useState } from 'react';
import type { FormEvent } from 'react';
import { Check, ChevronDown, Minus, Plus, Ruler, ShoppingBag, Truck } from 'lucide-react';
import type { Product } from '../types';
import { asset, categoryName, getClub, money, productPrice, sportName } from '../lib/catalog';
import { useCart } from '../context/CartContext';
import { Modal } from './Modal';
import '../styles/commerce.css';

export interface ProductDetailProps {
  product: Product | null;
  onClose: () => void;
}

function initialOptions(product: Product | null): Record<string, string> {
  return Object.fromEntries((product?.options ?? []).map(option => [option.name, option.values.length === 1 ? option.values[0] : '']));
}

export function ProductDetail({ product, onClose }: ProductDetailProps) {
  const { addItem } = useCart();
  const [options, setOptions] = useState<Record<string, string>>(() => initialOptions(product));
  const [personalisation, setPersonalisation] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const id = useId();

  useEffect(() => {
    setOptions(initialOptions(product));
    setPersonalisation('');
    setQuantity(1);
    setAdded(false);
  }, [product]);

  const club = product?.club ? getClub(product.club) : undefined;
  const unitPrice = product ? productPrice(product, options, personalisation) : 0;
  const personalisationPrice = product?.personalisationPrice ?? 5;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!product || !event.currentTarget.reportValidity()) return;
    if (addItem(product, options, personalisation, quantity)) setAdded(true);
  };

  return (
    <Modal open={Boolean(product)} onClose={onClose} title="Product details" className="commerce-product-dialog" variant="center">
      {product && (
        <div className="commerce-detail">
          <div className="commerce-detail-visual">
            {product.badge && <span className="commerce-detail-badge">{product.badge}</span>}
            <img src={asset(product.image)} alt={product.name} />
            <p>Part of the ICON Sports collection</p>
          </div>
          <div className="commerce-detail-copy">
            <span className="eyebrow">{club ? club.shortName + ' · Club collection' : sportName(product.sport) + ' · ' + categoryName(product.category)}</span>
            <h2>{product.name}</h2>
            <div className="commerce-detail-price" aria-live="polite">
              {product.price > 0 ? <><strong>{product.priceFrom && product.options.some(option => !options[option.name]) ? 'From ' : ''}{money(unitPrice)}</strong><span>AUD incl. GST</span></> : <strong>Price on request</strong>}
            </div>
            <p className="commerce-detail-description">{product.description || 'Get your team game ready. Choose your options and add this essential to your kit.'}</p>
            {product.price <= 0 ? <a href="#quote?type=equipment" className="btn btn-dark" onClick={onClose}>Request a price</a> : <form onSubmit={submit} className="commerce-product-form">
              <div className="commerce-option-grid">
                {product.options.map((option, index) => (
                  <div className="commerce-field" key={option.name}>
                    <label htmlFor={id + '-option-' + index}>{option.name}{option.values.length > 1 && <span aria-hidden="true"> *</span>}</label>
                    <div className="commerce-select-wrap">
                      <select
                        id={id + '-option-' + index}
                        name={option.name}
                        value={options[option.name] ?? ''}
                        onChange={event => { setOptions(current => ({ ...current, [option.name]: event.target.value })); setAdded(false); }}
                        required
                      >
                        {option.values.length > 1 && <option value="">Select {option.name.toLowerCase()}</option>}
                        {option.values.map(value => <option key={value} value={value}>{value}</option>)}
                      </select>
                      <ChevronDown size={16} aria-hidden="true" />
                    </div>
                  </div>
                ))}
              </div>
              {product.personalisable && (
                <div className="commerce-field">
                  <label htmlFor={id + '-name'}>Make it personal <span>+{money(personalisationPrice)}</span></label>
                  <input
                    id={id + '-name'}
                    name="personalisation"
                    placeholder="Add a name (optional)"
                    value={personalisation}
                    onChange={event => { setPersonalisation(event.target.value); setAdded(false); }}
                    maxLength={24}
                    autoComplete="off"
                    aria-describedby={id + '-name-help'}
                  />
                  <small id={id + '-name-help'}>Up to 24 characters. Check your spelling before adding.</small>
                </div>
              )}
              <div className="commerce-detail-add">
                <div className="commerce-quantity" aria-label="Product quantity">
                  <button type="button" onClick={() => setQuantity(value => Math.max(1, value - 1))} disabled={quantity <= 1} aria-label="Decrease quantity"><Minus size={16} /></button>
                  <input
                    type="number"
                    name="quantity"
                    min={1}
                    max={99}
                    step={1}
                    value={quantity}
                    onChange={event => { setQuantity(event.target.value === '' ? 1 : Number(event.target.value)); setAdded(false); }}
                    aria-label="Quantity"
                    required
                  />
                  <button type="button" onClick={() => setQuantity(value => Math.min(99, value + 1))} disabled={quantity >= 99} aria-label="Increase quantity"><Plus size={16} /></button>
                </div>
                <button type="submit" className="btn btn-dark commerce-add-button"><ShoppingBag size={18} aria-hidden="true" />Add to bag{quantity > 1 && <span> · {money(Math.round(unitPrice * 100) * quantity / 100)}</span>}</button>
              </div>
              {added && (
                <div className="commerce-added" role="status">
                  <Check size={19} aria-hidden="true" />
                  <div><strong>Added to your bag.</strong><div><button type="button" onClick={onClose}>Continue shopping</button><a href="#checkout" onClick={onClose}>Go to checkout</a></div></div>
                </div>
              )}
            </form>}
            <div className="commerce-delivery-note"><Truck size={19} aria-hidden="true" /><span>{club?.deliveryNote ?? 'Local pickup or delivery. Choose at checkout.'}</span></div>
            <details className="commerce-accordion" open>
              <summary>Product details<ChevronDown size={17} aria-hidden="true" /></summary>
              <ul>{(product.details.length ? product.details : ['Selected from the ICON Sports range.', 'Choose the available options to build your order.']).map(detail => <li key={detail}>{detail}</li>)}</ul>
            </details>
            <details className="commerce-accordion">
              <summary>{product.club ? 'Sizing & personalisation' : 'Delivery & team orders'}<ChevronDown size={17} aria-hidden="true" /></summary>
              {product.club ? (
                <div>
                  <p>Check your garment size before ordering. Personalisation is applied exactly as entered.</p>
                  {product.club === 'east-ringwood' ? <a className="commerce-inline-link" href={asset('assets/product-59014.png')} target="_blank" rel="noreferrer"><Ruler size={17} />View East Ringwood size guide</a> : <a className="commerce-inline-link" href="mailto:michael@icon-sports.com.au">Ask Michael about sizing</a>}
                </div>
              ) : <p>Ordering for the whole team or need bulky equipment? Ask Andy for a tailored quote at <a href="mailto:andy@ssa-sports.com.au">andy@ssa-sports.com.au</a>.</p>}
            </details>
            <p className="commerce-preview-caption">Store preview. Pricing, availability and delivery to be confirmed before live ordering.</p>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default ProductDetail;
