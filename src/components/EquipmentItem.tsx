import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { ImageOff } from 'lucide-react';
import type { Product } from '../types';
import { asset, money, productPrice } from '../lib/catalog';
import { swatch } from '../lib/colours';
import { isSoldOut, stockLeft } from '../lib/stock';
import { useStock } from '../lib/useStock';
import { useCart } from '../context/CartContext';
import { StockStatus } from './StockStatus';

export interface EquipmentItemProps {
  product: Product;
  onSelect: (product: Product) => void;
  /** "grid" is a photo to browse; "list" is an order row with options inline. */
  view: 'grid' | 'list';
}

const MAX_SWATCHES = 5;

function ProductImage({ product }: { product: Product }) {
  return product.image
    ? <img src={asset(product.image)} alt="" loading="lazy" decoding="async" />
    : <span className="shop-no-image"><ImageOff size={24} aria-hidden="true" />Photo coming</span>;
}

function Price({ product, amount, from }: { product: Product; amount: number; from: boolean }) {
  return <span className="shop-price">{product.price > 0 ? <>{from && 'From '}{money(amount)} <small>incl. GST</small></> : 'Price on request'}</span>;
}

function Swatches({ product }: { product: Product }) {
  const names = product.options.find(option => /^colou?r$/i.test(option.name))?.values ?? [];
  const known = names.flatMap(name => { const background = swatch(name); return background ? [{ name, background }] : []; });
  if (known.length < 2) return null;
  const shown = known.slice(0, MAX_SWATCHES);
  return <span className="shop-swatches" role="img" aria-label={`${names.length} colours`}>
    {shown.map(({ name, background }) => <i key={name} style={{ background }} />)}
    {names.length > shown.length && <small>+{names.length - shown.length}</small>}
  </span>;
}

export function EquipmentItem({ product, onSelect, view }: EquipmentItemProps) {
  if (view === 'list') return <OrderRow product={product} onSelect={onSelect} />;
  return <GridCard product={product} onSelect={onSelect} />;
}

function GridCard({ product, onSelect }: Omit<EquipmentItemProps, 'view'>) {
  const stock = useStock(product.id);
  return <article className={'shop-card' + (isSoldOut(stock) ? ' is-sold-out' : '')}>
    <button type="button" onClick={() => onSelect(product)}>
      <span className="shop-card-image"><ProductImage product={product} /></span>
      <span className="shop-card-name">{product.name}</span>
      <Price product={product} amount={product.price} from={Boolean(product.priceFrom)} />
      <StockStatus stock={stock} />
      <Swatches product={product} />
    </button>
  </article>;
}

function OrderRow({ product, onSelect }: Omit<EquipmentItemProps, 'view'>) {
  const { addItem } = useCart();
  const id = useId();
  const [options, setOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries(product.options.map(option => [option.name, option.values.length === 1 ? option.values[0] : ''])));
  const [quantity, setQuantity] = useState('1');
  const choices = product.options.filter(option => option.values.length > 1);
  const chosen = choices.every(option => options[option.name]);

  const stock = useStock(product.id);
  const soldOut = isSoldOut(stock, options);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (addItem(product, options, '', Number(quantity))) setQuantity('1');
  };

  return <article className="shop-row">
    <button type="button" className="shop-row-image" onClick={() => onSelect(product)} aria-label={`View ${product.name}`}><ProductImage product={product} /></button>
    <div className="shop-row-info">
      <button type="button" className="shop-row-name" onClick={() => onSelect(product)}>{product.name}</button>
      <Price product={product} amount={productPrice(product, options)} from={Boolean(product.priceFrom) && !chosen} />
      <StockStatus stock={stock} options={options} />
    </div>
    {product.price <= 0 ? <a className="shop-add shop-add-outline" href="#quote?type=equipment">Request price</a>
      : <form className="shop-order" onSubmit={submit}>
        {choices.map((option, index) => <label key={option.name} className="shop-option">
          <span className="catalog-sr-only">{option.name} for {product.name}</span>
          <select id={`${id}-${index}`} value={options[option.name]} onChange={event => setOptions(current => ({ ...current, [option.name]: event.target.value }))} required>
            <option value="">{option.name}</option>
            {option.values.map(value => { const out = isSoldOut(stock, { ...options, [option.name]: value }); return <option key={value} value={value} disabled={out}>{value}{out && ' (unavailable)'}</option>; })}
          </select>
        </label>)}
        <input className="shop-qty" type="number" min={1} max={stockLeft(stock, options) || 99} disabled={soldOut} step={1} required value={quantity} onChange={event => setQuantity(event.target.value)} aria-label={`Quantity of ${product.name}`} />
        <button type="submit" className="shop-add" disabled={soldOut}>Add</button>
      </form>}
  </article>;
}
