import { describe, expect, it } from 'vitest';
import { equipment } from './equipment';
import priceList from './price-list.json';

const finished = new Set(priceList.finishedSports);

describe('equipment from ICON’s price list', () => {
  it('lists every finished product once, at its RRP', () => {
    expect(new Set(equipment.map(product => product.id)).size).toBe(equipment.length);
    const listed = equipment.filter(product => !product.source || product.sports?.some(sport => finished.has(sport)));
    for (const item of priceList.products) {
      const product = listed.find(candidate => candidate.price === item.price && candidate.name.toLowerCase().startsWith(item.name.toLowerCase().slice(0, 6)));
      expect(product, item.code).toBeDefined();
    }
  });
  it('shows only the price list in finished sports', () => {
    const inFinished = equipment.filter(product => product.sports?.some(sport => finished.has(sport)));
    expect(inFinished.length).toBe(priceList.products.filter(item => finished.has(item.sport)).length);
    expect(inFinished.every(product => !product.variantPrices)).toBe(true);
  });
  it('keeps the store’s products in sports still to come', () => {
    expect(equipment.some(product => product.sports?.includes('netball'))).toBe(true);
  });
});
