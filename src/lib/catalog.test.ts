import { afterEach, describe, expect, it, vi } from 'vitest';
import { clubs, products, sports } from '../data/catalog';
import { categories, equipmentType } from '../data/equipment';
import { asset, equipmentFor, getProduct, groupsFor, money, productPrice, sportName, equipmentInSection, searchProducts } from './catalog';
import { clubSports } from '../data/club-sports';
import { cricketClubs, footballClubs, isSchool, otherClubs, schoolClubs } from '../data/shops';
import type { Product } from '../types';

function requiredProduct(id: string): Product {
  const product = getProduct(id);
  if (!product) throw new Error(`Missing catalogue product: ${id}`);
  return product;
}

afterEach(() => vi.unstubAllEnvs());

describe('catalogue migration', () => {
  it('retains club products, clubs and sports without duplicate IDs', () => {
    expect(products.filter((product) => product.club === 'east-ringwood')).toHaveLength(30);
    expect(products.filter((product) => product.club === 'altona-roosters')).toHaveLength(11);
    expect(new Set(products.map((product) => product.id)).size).toBe(products.length);
    expect(clubs).toHaveLength(80);
    expect(clubs.filter((club) => club.previewUnavailable)).toHaveLength(0);
    expect(sports).toHaveLength(24);
  });
});

describe('club and school shops', () => {
  it('puts every club shop in one sport section', () => {
    const listed = clubSports.flatMap((section) => section.clubs.map((club) => club.id)).sort();
    expect(listed).toEqual(clubs.filter((club) => !isSchool(club)).map((club) => club.id).sort());
    expect(clubSports.slice(0, 4).map((section) => [section.name, section.clubs.length])).toEqual([['Football', 28], ['Cricket', 24], ['Basketball', 4], ['Netball', 6]]);
  });
  it('gives every shop a crest and a range that can be ordered', () => {
    expect([footballClubs.length, cricketClubs.length, schoolClubs.length]).toEqual([27, 23, 11]);
    for (const club of [...footballClubs, ...cricketClubs, ...otherClubs, ...schoolClubs]) {
      const range = products.filter((product) => product.club === club.id);
      expect(club.logo, club.name).toMatch(/^assets\/club-/);
      expect(range.length, club.name).toBeGreaterThan(0);
      expect(range.length, club.name).toBeGreaterThan(club.sport === 'school' ? 0 : 2);
      for (const product of range) {
        expect(product.price, product.name).toBeGreaterThan(0);
        expect(product.image, product.name).toBeTruthy();
        expect(product.image, product.name).toMatch(/^assets\/products\//);
        for (const option of product.options) {
          expect(option.values.length, product.name).toBeGreaterThan(0);
          for (const value of option.values) expect(value, product.name).not.toMatch(/select|choose|^size /i);
        }
        for (const variant of product.variantPrices ?? []) for (const [name, value] of Object.entries(variant.options)) {
          expect(product.options.find((option) => option.name === name)?.values, product.name).toContain(value);
        }
      }
    }
  });
});

describe('imported equipment range', () => {
  const equipment = equipmentFor();

  it('is complete enough to sell from', () => {
    expect(equipment.length).toBeGreaterThan(400);
    for (const item of equipment) {
      expect(item.name, item.id).toBeTruthy();
      expect(item.name + item.description, item.id).not.toMatch(/&[a-z]+;|<[a-z]/i);
      expect(item.price, item.id).toBeGreaterThanOrEqual(0);
    }
  });

  it('puts every product in a real category and at least one real sport', () => {
    const groupIds = categories.map((group) => group.id);
    const sportIds = sports.map((sport) => sport.id);
    for (const item of equipment) {
      expect(groupIds, item.name).toContain(item.category);
      expect(item.sports?.length, item.name).toBeGreaterThan(0);
      for (const sport of item.sports ?? []) expect(sportIds, sportName(sport)).toContain(sport);
    }
    expect(groupsFor(equipment).reduce((total, { count }) => total + count, 0)).toBe(equipment.length);
  });

  it('prices every variant with options the product actually offers', () => {
    for (const item of equipment) for (const variant of item.variantPrices ?? []) {
      expect(variant.price, item.name).toBeGreaterThan(0);
      for (const [name, value] of Object.entries(variant.options)) {
        expect(item.options.find((option) => option.name === name)?.values, item.name).toContain(value);
      }
    }
  });

  it('sorts mixed store categories by what the product is', () => {
    expect(equipmentType('accessories', 'Netball Coaches Board')).toBe('coaching-boards');
    expect(equipmentType('accessories', 'Cricket Bat Grips')).toBe('grips');
    expect(equipmentType('accessories', 'Silicone Nose Clips')).toBe('swimming');
    expect(equipmentType('volleyball', 'SSA Mesh Carry Bag')).toBe('bags');
    expect(equipmentType('nets-stands', 'Racquet Stand')).toBe('storage');
    expect(equipmentType('squash', 'Wilson Hammer Team Orange Squash Racquet')).toBe('bats-racquets');
    expect(equipmentType('a-new-store-category', 'Anything')).toBe('other');
  });

  it('gives every category a photo and no more than a handful of leftovers', () => {
    for (const type of categories) expect(type.image, type.name).toBeTruthy();
    expect(equipment.filter((item) => item.category === 'other').length).toBeLessThan(6);
  });

  it('splits the range into departments without losing anything', () => {
    const total = ['sport', 'fitness', 'play', 'accessories'].reduce((sum, id) => sum + equipmentInSection(id).length, 0);
    expect(total).toBe(equipment.length);
    expect(equipmentInSection('afl').every((item) => item.sports?.includes('afl'))).toBe(true);
  });

  it('finds products by name, type or sport', () => {
    expect(searchProducts(equipment, 'mesh bibs').map((item) => item.name)).toContain('SSA Sports Mesh Bibs');
    expect(searchProducts(equipment, 'cricket gloves').length).toBeGreaterThan(0);
    expect(searchProducts(equipment, 'zzz')).toHaveLength(0);
  });
});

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

describe('portable asset URLs', () => {
  it('supports root hosting and a repository subdirectory without duplicate prefixes', () => {
    vi.stubEnv('BASE_URL', '/');
    expect(asset('assets/icon-logo.png')).toBe('/assets/icon-logo.png');
    vi.stubEnv('BASE_URL', '/icon-shop/');
    expect(asset('assets/icon-logo.png')).toBe('/icon-shop/assets/icon-logo.png');
    expect(asset('/assets/icon-logo.png')).toBe('/icon-shop/assets/icon-logo.png');
    expect(asset('./assets/icon-logo.png')).toBe('/icon-shop/assets/icon-logo.png');
    expect(asset('/icon-shop/assets/icon-logo.png')).toBe('/icon-shop/assets/icon-logo.png');
  });

  it('leaves external image URLs intact', () => {
    vi.stubEnv('BASE_URL', '/icon-shop/');
    const source = 'https://example.com/product.png';
    expect(asset(source)).toBe(source);
    expect(asset('//example.com/product.png')).toBe('//example.com/product.png');
  });
});
