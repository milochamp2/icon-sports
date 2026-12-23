import { describe, expect, it, vi } from 'vitest';
import type { Product } from '../types';
import { getProduct, money, productPrice } from './catalog';

// Fixed sample products, so a price change in the store does not break these tests.
vi.mock('../../src/data/equipment.json', async () => ({ default: (await import('../../tests/equipment-sample.json')).default }));
vi.mock('../../src/data/price-list.json', () => ({ default: { finishedSports: [], products: [], laterCodes: [] } }));

function requiredProduct(id: string): Product {
  const product = getProduct(id);
  if (!product) throw new Error(`Missing catalogue product: ${id}`);
  return product;
}

describe('inclusive unit prices', () => {
  it('charges the actual selected hurdle size instead of always using the lowest price', () => {
    const hurdle = requiredProduct('equipment-2036');
    expect(productPrice(hurdle, { Size: '6 inch' })).toBe(11);
    expect(productPrice(hurdle, { Size: '9 inch' })).toBe(13.2);
    expect(productPrice(hurdle, { Size: '12 inch' })).toBe(14.3);
    expect(productPrice(hurdle, { Size: '20 inch' })).toBe(16.5);
  });

  it('uses each club’s printing fee and does not charge for blank or ineligible names', () => {
    const singlet = requiredProduct('east-58076');
    const hoodie = requiredProduct('altona-9460');
    const football = requiredProduct('equipment-2022');
    expect(productPrice(singlet, { Size: 'Kids 12' }, 'BAYLISS')).toBe(38.5);
    expect(productPrice(hoodie, {}, 'BAYLISS')).toBe(80);
    expect(productPrice(singlet, {}, '   ')).toBe(33);
    expect(productPrice(football, {}, 'BAYLISS')).toBe(66);
  });

  it('adds monetary components as cents and respects a zero printing fee', () => {
    const sample: Product = {
      ...requiredProduct('east-58076'),
      price: 0.1,
      personalisationPrice: 0.2,
    };
    expect(productPrice(sample, {}, 'NAME')).toBe(0.3);
    expect(productPrice({ ...sample, personalisationPrice: 0 }, {}, 'NAME')).toBe(0.1);
    expect(money(productPrice(sample, {}, 'NAME'))).toBe('$0.30');
  });
});
