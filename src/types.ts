/** Selectable options shown on a product, such as Size or Colour. */
export interface ProductOption {
  name: string;
  values: string[];
}

/** An inclusive unit price for a matching combination of options. */
export interface ProductVariantPrice {
  options: Record<string, string>;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  sport: string;
  /** Every sport this product is sold under; equipment can belong to several. */
  sports?: string[];
  image: string;
  club: string | null;
  options: ProductOption[];
  personalisable: boolean;
  personalisationPrice?: number;
  description: string;
  details: string[];
  source: string;
  badge?: string | null;
  variantPrices?: ProductVariantPrice[];
  priceFrom?: boolean;
  sourceOptionsVerified?: boolean;
  taxNormalized?: boolean;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  /** The rest of the club's name, such as "Football Netball Club". */
  type?: string;
  sport: string;
  color: string;
  secondaryColor: string;
  logo: string;
  description: string;
  source: string;
  deliveryNote: string;
  sizeGuide?: string;
  shippingPrice?: number;
  previewUnavailable?: boolean;
}

/** The four equipment sections in the main menu. */
export type Department = 'sport' | 'fitness' | 'play' | 'accessories';

/** A type of equipment, such as "Whistles". */
export interface Category {
  id: string;
  name: string;
  department: Department;
  image: string;
}

export interface Sport {
  id: string;
  name: string;
  image: string;
}

export interface Contact {
  name: string;
  role: string;
  email: string;
  /** A second address, shown on the Contact page only. Forms use the first. */
  otherEmail?: string;
  phone: string;
}

export interface StoreContacts {
  teamwear: Contact;
  equipment: Contact;
  /** Everyone else on the Contact page. */
  team: { name: string; title?: string; phone: string; email?: string }[];
  address: string;
  phone: string;
  email: string;
}

export interface StoreData {
  products: Product[];
  clubs: Club[];
  categories: Category[];
  contacts: StoreContacts;
  sports: Sport[];
  currency: 'AUD';
  pricesIncludeGst: boolean;
}

/** A browser-local cart line. Prices are always recalculated from the catalogue. */
export interface CartItem {
  key: string;
  productId: string;
  quantity: number;
  options: Record<string, string>;
  personalisation: string;
}
