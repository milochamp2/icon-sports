// /api/checkout
//   GET                     is Stripe connected?
//   GET ?session_id=cs_...  did this card payment go through?
//   POST { method: 'card' }     starts a Stripe payment page
//   POST { method: 'account' }  saves a draft invoice in Stripe for ICON to check and send
//
// Prices always come from the catalogue here. Anything the browser says about price is ignored.
import Stripe from 'stripe';
import { money } from '../src/lib/catalog';
import { describeLine, hasEquipment, orderShipping, priceOrder } from '../src/lib/order';
import type { AccountRequest, OrderRequest, PricedLine } from '../src/lib/order';
import { shortLines } from '../src/lib/stock';
import { DEMO_ACCOUNT, demoAccountWorks, isSchoolAccount } from './accounts';
import { readStock } from './store-stock';

const INVOICE_DUE_DAYS = 30;
/** If the store has not said an item is sold out by then, the order goes ahead. */
const STOCK_CHECK_MS = 6000;
const STOCK_CHECKS_AT_ONCE = 6;

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

function stripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  return key ? new Stripe(key) : null;
}

const text = (value: unknown, max: number) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

interface Order extends Omit<OrderRequest, 'items'> { lines: PricedLine[]; shippingCents: number; totalCents: number }

/** 'Delivery (regional)' for equipment, 'Home delivery' for club kit. */
const deliveryName = (order: Order) => order.region ? `Delivery (${order.region === 'regional' ? 'regional' : 'Melbourne metro'})` : 'Home delivery';

function readOrder(body: Record<string, any>): Order | null {
  const lines = priceOrder(body.items);
  if (!lines || (body.delivery !== 'pickup' && body.delivery !== 'delivery')) return null;
  const customer = {
    firstName: text(body.customer?.firstName, 100), lastName: text(body.customer?.lastName, 100),
    email: text(body.customer?.email, 150), phone: text(body.customer?.phone, 30),
  };
  if (!customer.firstName || !customer.lastName || !isEmail(customer.email)) return null;
  const address = body.delivery === 'delivery' ? {
    street: text(body.address?.street, 200), suburb: text(body.address?.suburb, 100),
    state: text(body.address?.state, 3), postcode: text(body.address?.postcode, 4),
  } : undefined;
  if (address && (!address.street || !address.suburb || !address.state || !/^\d{4}$/.test(address.postcode))) return null;
  const region = body.region === 'regional' ? 'regional' : 'metro';
  const shippingCents = address ? orderShipping(lines.map(line => ({ productId: line.product.id, quantity: line.quantity, options: line.options, personalisation: line.personalisation })), region) * 100 : 0;
  const totalCents = lines.reduce((sum, line) => sum + line.unitCents * line.quantity, shippingCents);
  return { lines, delivery: body.delivery, ...(address && hasEquipment(lines.map(line => ({ productId: line.product.id }))) ? { region } : {}), customer, address, shippingCents, totalCents };
}

/** Items the store has too few of, such as { name: 'Club hoodie', options: 'Size: Small', left: 0 }. */
async function soldOutItems(lines: PricedLine[]) {
  const signal = AbortSignal.timeout(STOCK_CHECK_MS);
  const waiting = [...new Set(lines.map(line => line.product.id))];
  const stocks: Parameters<typeof shortLines>[1] = {};
  await Promise.all(Array.from({ length: STOCK_CHECKS_AT_ONCE }, async () => {
    for (let id = waiting.shift(); id; id = waiting.shift()) stocks[id] = await readStock(id, signal);
  }));
  return shortLines(lines.map(line => ({ ...line, productId: line.product.id })), stocks)
    .map(({ line, left }) => ({ name: line.product.name, options: describeLine({ options: line.options, personalisation: '' }), left }));
}

const fullName = ({ customer }: Order) => `${customer.firstName} ${customer.lastName}`;

function shippingDetails(order: Order) {
  return order.address && {
    name: fullName(order), ...(order.customer.phone ? { phone: order.customer.phone } : {}),
    address: { line1: order.address.street, city: order.address.suburb, state: order.address.state, postal_code: order.address.postcode, country: 'AU' },
  };
}

/** Symphony's shop uses the same Stripe account, so our orders say where they came from. */
const ORDER_LABEL = 'ICON website order';

const orderNotes = (order: Order) => ({
  source: 'ICON website',
  customer_name: fullName(order),
  customer_phone: order.customer.phone || 'not given',
  receive: order.address ? deliveryName(order) : 'Collection',
});

async function payByCard(client: Stripe, order: Order, origin: string, idempotencyKey?: string): Promise<Response> {
  const metadata = orderNotes(order);
  const session = await client.checkout.sessions.create({
    mode: 'payment',
    customer_email: order.customer.email,
    line_items: [...order.lines.map(line => {
      const description = describeLine(line);
      return {
        quantity: line.quantity,
        price_data: {
          currency: 'aud', unit_amount: line.unitCents,
          product_data: { name: line.product.name, ...(description ? { description } : {}), metadata: { product_id: line.product.id, club: line.product.club ?? 'equipment' } },
        },
      };
    }), ...(order.shippingCents ? [{ quantity: 1, price_data: { currency: 'aud', unit_amount: order.shippingCents, product_data: { name: deliveryName(order) } } }] : [])],
    payment_intent_data: { description: `${ORDER_LABEL}: ${fullName(order)}`, metadata, receipt_email: order.customer.email, ...(order.address ? { shipping: shippingDetails(order) } : {}) },
    metadata,
    success_url: `${origin}/?session_id={CHECKOUT_SESSION_ID}#checkout`,
    cancel_url: `${origin}/#checkout`,
  }, { idempotencyKey });
  return json({ url: session.url });
}

async function chargeToAccount(client: Stripe | null, order: Order, body: Record<string, any>, idempotencyKey?: string): Promise<Response> {
  const account: Pick<AccountRequest, 'accountNumber' | 'billing' | 'poNumber' | 'organisation' | 'accountsEmail'> = {
    accountNumber: text(body.accountNumber, 30), billing: body.billing === 'Invoice' ? 'Invoice' : 'Purchase order',
    poNumber: text(body.poNumber, 40), organisation: text(body.organisation, 120), accountsEmail: text(body.accountsEmail, 150),
  };
  if (!isSchoolAccount(account.accountNumber)) return json({ error: 'invalid-account' }, 422);
  if (!account.organisation || !isEmail(account.accountsEmail) || (account.billing === 'Purchase order' && !account.poNumber)) return json({ error: 'invalid-order' }, 400);
  if (!client) return json({ error: 'payments-off' }, 503);
  const soldOut = await soldOutItems(order.lines);
  if (soldOut.length) return json({ error: 'sold-out', items: soldOut }, 409);

  const key = (step: string) => idempotencyKey ? { idempotencyKey: `${idempotencyKey}-${step}` } : undefined;
  const metadata = { ...orderNotes(order), account_number: account.accountNumber };
  const customer = await client.customers.create({ name: account.organisation, email: account.accountsEmail, metadata }, key('customer'));
  const shipping = shippingDetails(order);
  // Left as a draft: ICON checks the order in Stripe, then sends it.
  const invoice = await client.invoices.create({
    customer: customer.id, currency: 'aud', collection_method: 'send_invoice', days_until_due: INVOICE_DUE_DAYS, auto_advance: false,
    custom_fields: [{ name: 'Account', value: account.accountNumber }, ...(account.poNumber ? [{ name: 'PO number', value: account.poNumber }] : [])],
    description: `${ORDER_LABEL}. Ordered by ${fullName(order)} (${order.customer.email}). ${order.address ? deliveryName(order) : 'Collection'}. Prices include GST.`,
    ...(shipping ? { shipping_details: shipping } : {}),
    metadata,
  }, key('invoice'));
  await client.invoices.addLines(invoice.id!, {
    lines: [
      ...order.lines.map(line => ({
        amount: line.unitCents * line.quantity,
        description: [`${line.quantity} × ${line.product.name}`, describeLine(line), `${money(line.unitCents / 100)} each`].filter(Boolean).join(' · '),
      })),
      ...(order.shippingCents ? [{ amount: order.shippingCents, description: deliveryName(order) }] : []),
    ],
  }, key('lines'));
  return json({ reference: invoice.id!.slice(-8).toUpperCase(), totalCents: order.totalCents });
}

/** The address the customer is using, so Stripe sends them back to the same site. */
function siteOrigin(request: Request): string {
  const url = new URL(request.url);
  const protocol = request.headers.get('x-forwarded-proto') ?? url.protocol.replace(':', '');
  return `${protocol}://${request.headers.get('x-forwarded-host') ?? url.host}`;
}

export async function GET(request: Request): Promise<Response> {
  const client = stripe();
  const sessionId = new URL(request.url).searchParams.get('session_id');
  if (!sessionId) return json({
    payments: !client ? 'off' : /_test_/.test(process.env.STRIPE_SECRET_KEY!) ? 'test' : 'live',
    ...(demoAccountWorks() ? { demoAccount: DEMO_ACCOUNT } : {}),
  });
  if (!client || !/^cs_\w+$/.test(sessionId)) return json({ paid: false });
  try {
    const session = await client.checkout.sessions.retrieve(sessionId);
    return json({ paid: session.payment_status === 'paid', reference: session.id.slice(-8).toUpperCase(), totalCents: session.amount_total ?? 0 });
  } catch (error) {
    console.error('Could not read the payment', error);
    return json({ error: 'unavailable' }, 502);
  }
}

export async function POST(request: Request): Promise<Response> {
  const body = await request.json().catch(() => null) as Record<string, any> | null;
  const order = body && readOrder(body);
  if (!body || !order) return json({ error: 'invalid-order' }, 400);
  const client = stripe();
  const requestKey = text(body.requestId, 60);
  const idempotencyKey = /^[\w-]{16,60}$/.test(requestKey) ? requestKey : undefined;
  try {
    if (body.method === 'account') return await chargeToAccount(client, order, body, idempotencyKey);
    if (!client) return json({ error: 'payments-off' }, 503);
    const soldOut = await soldOutItems(order.lines);
    if (soldOut.length) return json({ error: 'sold-out', items: soldOut }, 409);
    return await payByCard(client, order, siteOrigin(request), idempotencyKey);
  } catch (error) {
    console.error('Stripe could not take the order', error);
    return json({ error: 'unavailable' }, 502);
  }
}
