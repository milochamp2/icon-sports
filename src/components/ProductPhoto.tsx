import { ImageOff } from 'lucide-react';
import { asset } from '../lib/catalog';

/** A product's photo, or a plain "Photo coming" tile for price list products ICON has not photographed yet. */
export function ProductPhoto({ image, alt, label = true }: { image: string; alt: string; label?: boolean }) {
  return image ? <img src={asset(image)} alt={alt} />
    : <span className="product-no-photo" role={alt ? 'img' : undefined} aria-label={alt || undefined}><ImageOff size={label ? 26 : 18} aria-hidden="true" />{label && 'Photo coming'}</span>;
}
