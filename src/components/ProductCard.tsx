import { Plus } from 'lucide-react';
import type { Product } from '../types';
import { asset, categoryName, getClub, money } from '../lib/catalog';
import { isSoldOut } from '../lib/stock';
import { useStock } from '../lib/useStock';
import { StockStatus } from './StockStatus';
import '../styles/commerce.css';

export interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  const club = product.club ? getClub(product.club) : undefined;
  const category = club?.shortName ?? categoryName(product.category);
  const hasPriceRange = Boolean(product.priceFrom || product.variantPrices?.some(variant => variant.price !== product.price));

  const stock = useStock(product.id);

  return (
    <article className={'commerce-product-card' + (isSoldOut(stock) ? ' is-sold-out' : '')}>
      <button type="button" className="commerce-product-image" onClick={() => onSelect(product)} aria-label={'View ' + product.name}>
        {product.badge && <span className="commerce-product-badge">{product.badge}</span>}
        <img src={asset(product.image)} alt={product.name} loading="lazy" decoding="async" />
        <span className="commerce-product-image-action" aria-hidden="true"><Plus size={20} /></span>
      </button>
      <div className="commerce-product-info">
        <span className="commerce-product-category">{category}</span>
        <button type="button" className="commerce-product-name" onClick={() => onSelect(product)}>{product.name}</button>
        <div className="commerce-product-price-row">
          <span className="commerce-product-price">{hasPriceRange && <small>From </small>}{money(product.price)}</span>
          <span className="commerce-product-tax">incl. GST</span>
        </div>
        <StockStatus stock={stock} />
        <button type="button" className="commerce-product-options" onClick={() => onSelect(product)}>
          {product.options.some(option => option.values.length > 1) ? 'Choose options' : 'View product'}<Plus size={15} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
