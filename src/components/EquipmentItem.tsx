import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { ImageOff } from 'lucide-react';
import type { Product } from '../types';
import { asset, money, productPrice } from '../lib/catalog';
import { useCart } from '../context/CartContext';

export interface EquipmentItemProps {
  product: Product;
  onSelect: (product: Product) => void;
  /** "grid" is a browsing card; "list" is a quick-order row with options inline. */
  view: 'grid' | 'list';
}

function ProductImage({ product }: { product: Product }) {
  return product.image
    ? <img src={asset(product.image)} alt="" loading="lazy" decoding="async" />
    : <span className="shop-no-image"><ImageOff size={24} aria-hidden="true" />Photo coming</span>;
}

export function EquipmentItem({ product, onSelect, view }: EquipmentItemProps) {
  const { addItem } = useCart();
  const id = useId();
  const [options, setOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(product.options.map(option => [option.name, option.values.length === 1 ? option.values[0] : ''])));
  const [quantity, setQuantity] = useState('1');

  const choices = product.options.filter(option => option.values.length > 1);
  const chosen = choices.every(option => options[option.name]);
  const price = productPrice(product, options);
  const canOrder = product.price > 0;
  const inlineOptions = view === 'list';

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (addItem(product, options, '', Number(quantity))) setQuantity('1');
  };

  const priceLabel = <p className="shop-price">
    {canOrder ? <>{product.priceFrom && !chosen && <small>From </small>}<strong>{money(price)}</strong><small> inc GST</small></> : <strong>Price on request</strong>}
  </p>;

  return <article className={`shop-item shop-item-${view}`}>
    <button type="button" className="shop-item-image" onClick={() => onSelect(product)} aria-label={`View ${product.name}`}><ProductImage product={product} /></button>
    <div className="shop-item-info">
      <h3><button type="button" onClick={() => onSelect(product)}>{product.name}</button></h3>
      {priceLabel}
    </div>
    {!canOrder ? <a className="shop-add shop-add-outline" href="#quote?type=equipment">Request price</a>
      : choices.length > 0 && !inlineOptions ? <button type="button" className="shop-add shop-add-outline" onClick={() => onSelect(product)}>Choose options</button>
        : <form className="shop-order" onSubmit={submit}>
          {choices.map((option, index) => <label key={option.name} className="shop-option">
            <span className="catalog-sr-only">{option.name} for {product.name}</span>
            <select id={`${id}-${index}`} value={options[option.name]} onChange={event => setOptions(current => ({ ...current, [option.name]: event.target.value }))} required>
              <option value="">{option.name}</option>
              {option.values.map(value => <option key={value}>{value}</option>)}
            </select>
          </label>)}
          <input className="shop-qty" type="number" min={1} max={99} step={1} required value={quantity} onChange={event => setQuantity(event.target.value)} aria-label={`Quantity of ${product.name}`} />
          <button type="submit" className="shop-add">Add</button>
        </form>}
  </article>;
}
