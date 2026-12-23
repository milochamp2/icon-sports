import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Fixed sample products, so a price change in the store does not break these tests.
vi.mock('../src/data/equipment.json', async () => ({ default: (await import('../tests/equipment-sample.json')).default }));
vi.mock('../src/data/price-list.json', () => ({ default: { finishedSports: [], products: [], laterCodes: [] } }));

const stripe = vi.hoisted(() => ({
  checkout: { sessions: { create: vi.fn(), retrieve: vi.fn() } },
  customers: { create: vi.fn() },
  invoices: { create: vi.fn(), addLines: vi.fn() },
}));
vi.mock('stripe', () => ({ default: class { constructor() { return stripe; } } }));

import { GET, POST } from './checkout';
import { POST as checkAccount } from './account';

/** A product page as the ICON store sends it. */
const page = ({ stock, tracked }: { stock: number; tracked: 0 | 1 }) => new Response(`<input type="number" name="quantity" data-stock="${stock}" data-tracked="${tracked}" />`);
const url = 'https://shop.example/api/checkout';
const send = async (body: unknown, handler = POST) => {
  const response = await handler(new Request(url, { method: 'POST', body: JSON.stringify(body) }));
  return { status: response.status, body: await response.json() };
};
const get = async (query = '') => (await GET(new Request(url + query))).json();

const order = {
  method: 'card', delivery: 'pickup', requestId: 'request-0000000001',
  items: [{ productId: 'equipment-2036', quantity: 3, options: { Size: '9 inch' }, personalisation: '', price: 0.01 }],
  customer: { firstName: 'Alex', lastName: 'Lee', email: 'alex@example.com', phone: '' },
};
const delivered = { ...order, delivery: 'delivery', address: { street: '1 Sample St', suburb: 'Mitcham', state: 'VIC', postcode: '3132' } };
const onAccount = { ...order, method: 'account', accountNumber: '10021', billing: 'Purchase order', poNumber: 'PO-7', organisation: 'Sample Primary', accountsEmail: 'accounts@example.com' };

beforeEach(() => {
  vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_abc');
  vi.stubEnv('SCHOOL_ACCOUNTS', '10021, AB-200');
  vi.stubGlobal('fetch', vi.fn(async () => page({ stock: 0, tracked: 0 })));
  vi.spyOn(console, 'error').mockImplementation(() => {});
  stripe.checkout.sessions.create.mockResolvedValue({ url: 'https://checkout.stripe.com/pay' });
  stripe.customers.create.mockResolvedValue({ id: 'cus_1' });
  stripe.invoices.create.mockResolvedValue({ id: 'in_12345678' });
  stripe.invoices.addLines.mockResolvedValue({});
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); vi.restoreAllMocks(); });

describe('payment status', () => {
  it('says whether Stripe is off, in test mode or live', async () => {
    expect(await get()).toEqual({ payments: 'test' });
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_live_abc');
    expect(await get()).toEqual({ payments: 'live' });
    vi.stubEnv('STRIPE_SECRET_KEY', '');
    expect(await get()).toEqual({ payments: 'off' });
    vi.stubEnv('SCHOOL_ACCOUNTS', '');
    expect(await get()).toEqual({ payments: 'off', demoAccount: 'DEMO1001' });
  });

  it('only reports a payment as paid when Stripe does', async () => {
    stripe.checkout.sessions.retrieve.mockResolvedValue({ id: 'cs_test_abcdefgh1', payment_status: 'paid', amount_total: 3960 });
    expect(await get('?session_id=cs_test_abcdefgh1')).toEqual({ paid: true, reference: 'BCDEFGH1', totalCents: 3960 });
    stripe.checkout.sessions.retrieve.mockResolvedValue({ id: 'cs_test_abcdefgh1', payment_status: 'unpaid', amount_total: 3960 });
    expect(await get('?session_id=cs_test_abcdefgh1')).toMatchObject({ paid: false });
    expect(await get('?session_id=../refunds')).toEqual({ paid: false });
  });
});

describe('paying by card', () => {
  it('uses catalogue prices and ignores any price the browser sends', async () => {
    expect(await send(order)).toEqual({ status: 200, body: { url: 'https://checkout.stripe.com/pay' } });
    const [session, options] = stripe.checkout.sessions.create.mock.calls[0];
    expect(session.line_items).toHaveLength(1);
    expect(session.line_items[0]).toMatchObject({ quantity: 3, price_data: { currency: 'aud', unit_amount: 1320, product_data: { description: 'Size: 9 inch' } } });
    expect(session.payment_intent_data).toMatchObject({ description: 'ICON website order: Alex Lee', metadata: { source: 'ICON website' } });
    expect(session.success_url).toBe('https://shop.example/?session_id={CHECKOUT_SESSION_ID}#checkout');
    expect(options).toEqual({ idempotencyKey: 'request-0000000001' });
  });

  it('adds delivery at the metro or regional rate', async () => {
    await send(delivered);
    const [session] = stripe.checkout.sessions.create.mock.calls[0];
    expect(session.line_items[1].price_data).toMatchObject({ unit_amount: 2000, product_data: { name: 'Delivery (Melbourne metro)' } });
    expect(session.payment_intent_data.shipping.address.postal_code).toBe('3132');
    await send({ ...delivered, region: 'regional' });
    const [regional] = stripe.checkout.sessions.create.mock.calls[1];
    expect(regional.line_items[1].price_data).toMatchObject({ unit_amount: 4000, product_data: { name: 'Delivery (regional)' } });
  });

  it.each([
    ['an unknown product', { ...order, items: [{ ...order.items[0], productId: 'nope' }] }],
    ['an option that is not sold', { ...order, items: [{ ...order.items[0], options: { Size: '99 inch' } }] }],
    ['a negative quantity', { ...order, items: [{ ...order.items[0], quantity: -1 }] }],
    ['a price-on-request item', { ...order, items: [{ productId: 'equipment-3977', quantity: 1, options: {} }] }],
    ['an empty bag', { ...order, items: [] }],
    ['no email', { ...order, customer: { ...order.customer, email: 'x' } }],
    ['delivery without an address', { ...order, delivery: 'delivery' }],
    ['nonsense', null],
  ])('refuses %s', async (_, body) => {
    expect(await send(body)).toEqual({ status: 400, body: { error: 'invalid-order' } });
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
  });

  it('reports Stripe problems without leaking them, and stays off without a key', async () => {
    stripe.checkout.sessions.create.mockRejectedValue(new Error('secret detail'));
    expect(await send(order)).toEqual({ status: 502, body: { error: 'unavailable' } });
    vi.stubEnv('STRIPE_SECRET_KEY', '');
    expect(await send(order)).toEqual({ status: 503, body: { error: 'payments-off' } });
  });
});

describe('charging a school account', () => {
  it('saves a draft invoice that is not sent automatically', async () => {
    expect(await send(onAccount)).toEqual({ status: 200, body: { reference: '12345678', totalCents: 3960 } });
    expect(stripe.invoices.create.mock.calls[0][0]).toMatchObject({
      auto_advance: false, collection_method: 'send_invoice', currency: 'aud',
      description: expect.stringMatching(/^ICON website order\. /), metadata: { source: 'ICON website' },
      custom_fields: [{ name: 'Account', value: '10021' }, { name: 'PO number', value: 'PO-7' }],
    });
    expect(stripe.invoices.addLines.mock.calls[0][1].lines.map((line: { amount: number }) => line.amount)).toEqual([3960]);
  });

  it('refuses unknown accounts before anything reaches Stripe', async () => {
    expect(await send({ ...onAccount, accountNumber: '99999' })).toEqual({ status: 422, body: { error: 'invalid-account' } });
    expect(await send({ ...onAccount, poNumber: ' ' })).toEqual({ status: 400, body: { error: 'invalid-order' } });
    expect(stripe.customers.create).not.toHaveBeenCalled();
  });

  it('checks a number, forgiving case, spaces and dashes', async () => {
    const valid = async (accountNumber: unknown) => (await send({ accountNumber }, checkAccount)).body.valid;
    expect(await valid('10021')).toBe(true);
    expect(await valid(' ab 200 ')).toBe(true);
    expect(await valid('1002')).toBe(false);
    expect(await valid('')).toBe(false);
    expect(await valid(10021)).toBe(false);
    expect(await valid('DEMO1001')).toBe(false);
  });

  it('never accepts the demo number once Stripe is connected', async () => {
    vi.stubEnv('SCHOOL_ACCOUNTS', '');
    expect((await send({ accountNumber: 'DEMO1001' }, checkAccount)).body.valid).toBe(false);
    vi.stubEnv('STRIPE_SECRET_KEY', '');
    expect((await send({ accountNumber: 'demo1001' }, checkAccount)).body.valid).toBe(true);
  });
});

describe('stock at checkout', () => {
  const simple = { ...order, items: [{ productId: 'equipment-2471', quantity: 3, options: {}, personalisation: '' }] };

  it('refuses card and account orders for more than the store has', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => page({ stock: 2, tracked: 1 })));
    const refused = { status: 409, body: { error: 'sold-out', items: [{ name: '10 Pin Bowling Set', options: '', left: 2 }] } };
    expect(await send(simple)).toEqual(refused);
    expect(await send({ ...onAccount, items: simple.items })).toEqual(refused);
    expect(stripe.checkout.sessions.create).not.toHaveBeenCalled();
    expect(stripe.invoices.create).not.toHaveBeenCalled();
  });
  it('sells an item the store does not count, even when it says 0', async () => {
    expect((await send(simple)).status).toBe(200);
  });
  it('still sells when the store cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('connection reset'); }));
    expect((await send(simple)).status).toBe(200);
  });
});
