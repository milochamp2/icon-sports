// Order rules shared by the website and the payment server, so both always agree on the price.
import type { CartItem, Product } from '../types';
import { getProduct, productPrice } from './catalog';

export const MAX_QUANTITY = 99;
/** Stripe takes 100 lines per order; one is kept for delivery. */
export const MAX_LINES = 99;

export type Delivery = 'pickup' | 'delivery';
export type Billing = 'Purchase order' | 'Invoice';

export interface OrderRequest {
  items: Pick<CartItem, 'productId' | 'quantity' | 'options' | 'personalisation'>[];
  delivery: Delivery;
  customer: { firstName: string; lastName: string; email: string; phone: string };
  address?: { street: string; suburb: string; state: string; postcode: string };
}

export interface AccountRequest extends OrderRequest {
  accountNumber: string;
  billing: Billing;
  poNumber: string;
  organisation: string;
  accountsEmail: string;
}

export interface PricedLine { product: Product; options: Record<string, string>; personalisation: string; quantity: number; unitCents: number }

export function normaliseOptions(product: Product, candidate: unknown): Record<string, string> | null {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return null;
  const input = candidate as Record<string, unknown>;
  const options: Record<string, string> = {};
  for (const option of product.options) {
    const value = input[option.name] ?? (option.values.length === 1 ? option.values[0] : undefined);
    if (typeof value !== 'string' || !option.values.includes(value)) return null;
    options[option.name] = value;
  }
  return options;
}

export function cleanPersonalisation(product: Product, value: unknown): string {
  return product.personalisable && typeof value === 'string' ? value.trim().slice(0, 24) : '';
}

/** Prices every line from the catalogue. Returns null if anything in the order is not for sale as described. */
export function priceOrder(items: unknown): PricedLine[] | null {
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_LINES) return null;
  const lines: PricedLine[] = [];
  for (const item of items as Record<string, unknown>[]) {
    const product = typeof item?.productId === 'string' ? getProduct(item.productId) : undefined;
    const quantity = Number(item?.quantity);
    if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return null;
    const options = normaliseOptions(product, item.options);
    if (!options) return null;
    const personalisation = cleanPersonalisation(product, item.personalisation);
    const unitCents = Math.round(productPrice(product, options, personalisation) * 100);
    if (unitCents <= 0) return null;
    lines.push({ product, options, personalisation, quantity, unitCents });
  }
  return lines;
}

const isAltona = (item: { productId: string }) => getProduct(item.productId)?.club === 'altona-roosters';

/** Home delivery price in dollars. */
export function orderShipping(items: { productId: string }[]): number {
  if (!items.length) return 0;
  return items.every(isAltona) ? 15 : 20;
}

export function pickupLocation(items: { productId: string }[]): string {
  const hasAltona = items.some(isAltona);
  if (hasAltona && !items.every(isAltona)) return 'Altona kit: club pickup. Other items: ICON showroom, Mitcham.';
  return hasAltona ? 'Collection through Altona Roosters Rugby Club.' : 'ICON showroom, 10 Redland Drive, Mitcham VIC 3132.';
}

/** "Size: Men’s M, Name: SMITH" */
export function describeLine({ options, personalisation }: Pick<PricedLine, 'options' | 'personalisation'>): string {
  return [
    ...Object.entries(options).filter(([name, value]) => !(name === 'Option' && value === 'Standard')).map(([name, value]) => `${name}: ${value}`),
    ...(personalisation ? [`Name: ${personalisation}`] : []),
  ].join(', ');
}
