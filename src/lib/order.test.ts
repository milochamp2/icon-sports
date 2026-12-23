import { describe, expect, it, vi } from 'vitest';
import { orderShipping } from './order';

// Fixed sample products, so a price change in the store does not break these tests.
vi.mock('../../src/data/equipment.json', async () => ({ default: (await import('../../tests/equipment-sample.json')).default }));
vi.mock('../../src/data/price-list.json', () => ({ default: { finishedSports: [], products: [], laterCodes: [] } }));

const bowling = { productId: 'equipment-2471', options: {}, personalisation: '' };

describe('delivery', () => {
  it('uses ICON’s equipment rates: $20 metro, $40 regional, free over $500', () => {
    expect(orderShipping([{ ...bowling, quantity: 1 }])).toBe(20);
    expect(orderShipping([{ ...bowling, quantity: 1 }], 'regional')).toBe(40);
    expect(orderShipping([{ ...bowling, quantity: 5 }], 'regional')).toBe(0);
  });
  it('keeps club kit on its own rate', () => {
    expect(orderShipping([{ productId: 'east-58076', quantity: 1, options: { Size: 'Kids 12' }, personalisation: '' }], 'regional')).toBe(20);
    expect(orderShipping([])).toBe(0);
  });
});
