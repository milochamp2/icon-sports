import { categories, clubs, products, sports } from '../data/catalog';
import type { Category, Club, Product, Sport } from '../types';

const currencyFormatter = new Intl.NumberFormat('en-AU', {
  style: 'currency',
  currency: 'AUD',
});

/** Convert each monetary component before adding, avoiding floating-point totals. */
function toCents(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Math.sign(amount) * Number.EPSILON) * 100);
}

export function money(amount: number): string {
  return currencyFormatter.format(toCents(amount) / 100);
}

/** Returns a GST-inclusive unit price in dollars, including eligible name printing. */
export function productPrice(
  product: Product,
  options: Record<string, string> = {},
  personalisation = '',
): number {
  const variant = product.variantPrices?.find(({ options: variantOptions }) =>
    Object.entries(variantOptions).every(([name, value]) => options[name] === value),
  );
  const baseCents = toCents(variant?.price ?? product.price);
  const printCents = product.personalisable && personalisation.trim()
    ? toCents(product.personalisationPrice ?? 5)
    : 0;
  return (baseCents + printCents) / 100;
}

function titleCase(id: string): string {
  return id.split('-').map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

export function categoryName(id: string): string {
  return categories.find((category) => category.id === id)?.name ?? titleCase(id);
}

/** Equipment for one sport, or the whole range when no sport (or "all") is given. */
export function equipmentFor(sport?: string): Product[] {
  return products.filter((product) => !product.club && (!sport || sport === 'all' || product.sports?.includes(sport)));
}

/** Equipment in one section: a department ("accessories"), a sport ("afl") or "all". */
export function equipmentInSection(section: string): Product[] {
  const types = new Set(categories.filter((type) => type.department === section).map((type) => type.id));
  return types.size ? equipmentFor().filter((product) => types.has(product.category)) : equipmentFor(section);
}

/** Products where every word appears in the name, type, sport or club. */
export function searchProducts(items: Product[], query: string): Product[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    const text = [item.name, categoryName(item.category), ...(item.sports ?? [item.sport]).map(sportName), item.club ? getClub(item.club)?.name ?? '' : ''].join(' ').toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

/** Categories that contain at least one of these products, with how many. */
export function groupsFor(items: Product[]): { group: Category; count: number }[] {
  return categories
    .map((group) => ({ group, count: items.filter((item) => item.category === group.id).length }))
    .filter(({ count }) => count > 0);
}

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

export function getClub(id: string): Club | undefined {
  return clubs.find((club) => club.id === id);
}

export function getSport(id: string): Sport | undefined {
  return sports.find((sport) => sport.id === id);
}

export function sportName(id: string): string {
  return getSport(id)?.name ?? titleCase(id);
}

/** Resolve public assets for either a domain root or a GitHub Pages subdirectory. */
export function asset(path: string): string {
  const value = path.trim();
  if (!value) return '';
  if (/^[a-z][a-z\d+.-]*:/i.test(value) || value.startsWith('//') || value.startsWith('#')) {
    return value;
  }

  const configuredBase = import.meta.env.BASE_URL || '/';
  const base = configuredBase.endsWith('/') ? configuredBase : `${configuredBase}/`;

  // Also accept an already-prefixed path without duplicating its base directory.
  if (base !== '/' && value.startsWith(base)) return value;

  const relative = value.replace(/^(?:\.\/)+/, '').replace(/^\/+/, '');
  return `${base}${relative}`;
}
