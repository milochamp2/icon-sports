export interface ProductOption {
  name: string;
  values: string[];
}

export interface VariantPrice {
  options: Record<string, string>;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  sport: string;
  image: string;
  club: string | null;
  options: ProductOption[];
  personalisable: boolean;
  personalisationPrice?: number;
  description: string;
  details: string[];
  source: string;
  sourceOptionsVerified: boolean;
  badge?: string | null;
  taxNormalized?: boolean;
  variantPrices?: VariantPrice[];
  priceFrom?: boolean;
}

export interface Category {
  id: string;
  name: string;
  image: string;
  description: string;
  sport: string;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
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

export interface Contact {
  name: string;
  role: string;
  email: string;
  phone: string;
}

export interface Contacts {
  teamwear: Contact;
  equipment: Contact;
  address: string;
  phone: string;
  email: string;
}

export interface StoreData {
  products: Product[];
  clubs: Club[];
  categories: Category[];
  contacts: Contacts;
  currency: string;
  pricesIncludeGst: boolean;
}

export interface CartItem {
  key: string;
  id: string;
  options: Record<string, string>;
  personalisation: string;
  quantity: number;
}
