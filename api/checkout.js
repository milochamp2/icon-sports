import Stripe from "stripe";
import { i as productPrice, n as getProduct, r as money, t as readStock } from "./_store-stock.js";
import { n as demoAccountWorks, r as isSchoolAccount, t as DEMO_ACCOUNT } from "./_accounts.js";
function normaliseOptions(product, candidate) {
	if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) return null;
	const input = candidate;
	const options = {};
	for (const option of product.options) {
		const value = input[option.name] ?? (option.values.length === 1 ? option.values[0] : void 0);
		if (typeof value !== "string" || !option.values.includes(value)) return null;
		options[option.name] = value;
	}
	return options;
}
function cleanPersonalisation(product, value) {
	return product.personalisable && typeof value === "string" ? value.trim().slice(0, 24) : "";
}
/** Prices every line from the catalogue. Returns null if anything in the order is not for sale as described. */
function priceOrder(items) {
	if (!Array.isArray(items) || items.length === 0 || items.length > 99) return null;
	const lines = [];
	for (const item of items) {
		const product = typeof item?.productId === "string" ? getProduct(item.productId) : void 0;
		const quantity = Number(item?.quantity);
		if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) return null;
		const options = normaliseOptions(product, item.options);
		if (!options) return null;
		const personalisation = cleanPersonalisation(product, item.personalisation);
		const unitCents = Math.round(productPrice(product, options, personalisation) * 100);
		if (unitCents <= 0) return null;
		lines.push({
			product,
			options,
			personalisation,
			quantity,
			unitCents
		});
	}
	return lines;
}
var isAltona = (item) => getProduct(item.productId)?.club === "altona-roosters";
/** ICON's equipment delivery: a fixed rate up to $500, then free. */
var EQUIPMENT_DELIVERY = {
	metro: 20,
	regional: 40,
	freeOver: 500
};
var hasEquipment = (items) => items.some((item) => {
	const product = getProduct(item.productId);
	return product && !product.club;
});
/** Delivery price in dollars. Orders with equipment use ICON's metro and regional rates; club kit has its own. */
function orderShipping(items, region = "metro") {
	if (!items.length) return 0;
	if (hasEquipment(items)) return items.reduce((sum, item) => {
		const product = getProduct(item.productId);
		return sum + (product ? Math.round(productPrice(product, item.options, item.personalisation) * 100) * (item.quantity ?? 1) : 0);
	}, 0) > EQUIPMENT_DELIVERY.freeOver * 100 ? 0 : EQUIPMENT_DELIVERY[region];
	return items.every(isAltona) ? 15 : 20;
}
/** "Size: Men’s M, Name: SMITH" */
function describeLine({ options, personalisation }) {
	return [...Object.entries(options).filter(([name, value]) => !(name === "Option" && value === "Standard")).map(([name, value]) => `${name}: ${value}`), ...personalisation ? [`Name: ${personalisation}`] : []].join(", ");
}
// src/lib/stock.ts
/** How many are left, or null when there is no count to go by. */
function stockLeft(stock, options) {
	if (stock?.state === "gone") return 0;
	if (stock?.state !== "tracked") return null;
	if (!stock.variants.length) return stock.left;
	const match = stock.variants.find((variant) => Object.entries(variant.options).every(([name, value]) => options[name] === value));
	if (!match) return stock.variants.every((variant) => variant.left === 0) ? 0 : null;
	return match.left;
}
/** Order lines asking for more than the store has, counting the same item across lines. */
function shortLines(lines, stocks) {
	const key = (line) => JSON.stringify([line.productId, Object.entries(line.options).sort()]);
	const wanted = /* @__PURE__ */ new Map();
	for (const line of lines) wanted.set(key(line), (wanted.get(key(line)) ?? 0) + line.quantity);
	return lines.flatMap((line) => {
		const left = stockLeft(stocks[line.productId], line.options);
		return left !== null && wanted.get(key(line)) > left ? [{
			line,
			left
		}] : [];
	});
}
// server/checkout.ts
var INVOICE_DUE_DAYS = 30;
/** If the store has not said an item is sold out by then, the order goes ahead. */
var STOCK_CHECK_MS = 6e3;
var STOCK_CHECKS_AT_ONCE = 6;
var json = (body, status = 200) => Response.json(body, {
	status,
	headers: { "Cache-Control": "no-store" }
});
function stripe() {
	const key = process.env.STRIPE_SECRET_KEY;
	return key ? new Stripe(key) : null;
}
var text = (value, max) => typeof value === "string" ? value.trim().slice(0, max) : "";
var isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
/** 'Delivery (regional)' for equipment, 'Home delivery' for club kit. */
var deliveryName = (order) => order.region ? `Delivery (${order.region === "regional" ? "regional" : "Melbourne metro"})` : "Home delivery";
function readOrder(body) {
	const lines = priceOrder(body.items);
	if (!lines || body.delivery !== "pickup" && body.delivery !== "delivery") return null;
	const customer = {
		firstName: text(body.customer?.firstName, 100),
		lastName: text(body.customer?.lastName, 100),
		email: text(body.customer?.email, 150),
		phone: text(body.customer?.phone, 30)
	};
	if (!customer.firstName || !customer.lastName || !isEmail(customer.email)) return null;
	const address = body.delivery === "delivery" ? {
		street: text(body.address?.street, 200),
		suburb: text(body.address?.suburb, 100),
		state: text(body.address?.state, 3),
		postcode: text(body.address?.postcode, 4)
	} : void 0;
	if (address && (!address.street || !address.suburb || !address.state || !/^\d{4}$/.test(address.postcode))) return null;
	const region = body.region === "regional" ? "regional" : "metro";
	const shippingCents = address ? orderShipping(lines.map((line) => ({
		productId: line.product.id,
		quantity: line.quantity,
		options: line.options,
		personalisation: line.personalisation
	})), region) * 100 : 0;
	const totalCents = lines.reduce((sum, line) => sum + line.unitCents * line.quantity, shippingCents);
	return {
		lines,
		delivery: body.delivery,
		...address && hasEquipment(lines.map((line) => ({ productId: line.product.id }))) ? { region } : {},
		customer,
		address,
		shippingCents,
		totalCents
	};
}
/** Items the store has too few of, such as { name: 'Club hoodie', options: 'Size: Small', left: 0 }. */
async function soldOutItems(lines) {
	const signal = AbortSignal.timeout(STOCK_CHECK_MS);
	const waiting = [...new Set(lines.map((line) => line.product.id))];
	const stocks = {};
	await Promise.all(Array.from({ length: STOCK_CHECKS_AT_ONCE }, async () => {
		for (let id = waiting.shift(); id; id = waiting.shift()) stocks[id] = await readStock(id, signal);
	}));
	return shortLines(lines.map((line) => ({
		...line,
		productId: line.product.id
	})), stocks).map(({ line, left }) => ({
		name: line.product.name,
		options: describeLine({
			options: line.options,
			personalisation: ""
		}),
		left
	}));
}
var fullName = ({ customer }) => `${customer.firstName} ${customer.lastName}`;
function shippingDetails(order) {
	return order.address && {
		name: fullName(order),
		...order.customer.phone ? { phone: order.customer.phone } : {},
		address: {
			line1: order.address.street,
			city: order.address.suburb,
			state: order.address.state,
			postal_code: order.address.postcode,
			country: "AU"
		}
	};
}
/** Symphony's shop uses the same Stripe account, so our orders say where they came from. */
var ORDER_LABEL = "ICON website order";
var orderNotes = (order) => ({
	source: "ICON website",
	customer_name: fullName(order),
	customer_phone: order.customer.phone || "not given",
	receive: order.address ? deliveryName(order) : "Collection"
});
async function payByCard(client, order, origin, idempotencyKey) {
	const metadata = orderNotes(order);
	return json({ url: (await client.checkout.sessions.create({
		mode: "payment",
		customer_email: order.customer.email,
		line_items: [...order.lines.map((line) => {
			const description = describeLine(line);
			return {
				quantity: line.quantity,
				price_data: {
					currency: "aud",
					unit_amount: line.unitCents,
					product_data: {
						name: line.product.name,
						...description ? { description } : {},
						metadata: {
							product_id: line.product.id,
							club: line.product.club ?? "equipment"
						}
					}
				}
			};
		}), ...order.shippingCents ? [{
			quantity: 1,
			price_data: {
				currency: "aud",
				unit_amount: order.shippingCents,
				product_data: { name: deliveryName(order) }
			}
		}] : []],
		payment_intent_data: {
			description: `${ORDER_LABEL}: ${fullName(order)}`,
			metadata,
			receipt_email: order.customer.email,
			...order.address ? { shipping: shippingDetails(order) } : {}
		},
		metadata,
		success_url: `${origin}/?session_id={CHECKOUT_SESSION_ID}#checkout`,
		cancel_url: `${origin}/#checkout`
	}, { idempotencyKey })).url });
}
async function chargeToAccount(client, order, body, idempotencyKey) {
	const account = {
		accountNumber: text(body.accountNumber, 30),
		billing: body.billing === "Invoice" ? "Invoice" : "Purchase order",
		poNumber: text(body.poNumber, 40),
		organisation: text(body.organisation, 120),
		accountsEmail: text(body.accountsEmail, 150)
	};
	if (!isSchoolAccount(account.accountNumber)) return json({ error: "invalid-account" }, 422);
	if (!account.organisation || !isEmail(account.accountsEmail) || account.billing === "Purchase order" && !account.poNumber) return json({ error: "invalid-order" }, 400);
	if (!client) return json({ error: "payments-off" }, 503);
	const soldOut = await soldOutItems(order.lines);
	if (soldOut.length) return json({
		error: "sold-out",
		items: soldOut
	}, 409);
	const key = (step) => idempotencyKey ? { idempotencyKey: `${idempotencyKey}-${step}` } : void 0;
	const metadata = {
		...orderNotes(order),
		account_number: account.accountNumber
	};
	const customer = await client.customers.create({
		name: account.organisation,
		email: account.accountsEmail,
		metadata
	}, key("customer"));
	const shipping = shippingDetails(order);
	const invoice = await client.invoices.create({
		customer: customer.id,
		currency: "aud",
		collection_method: "send_invoice",
		days_until_due: INVOICE_DUE_DAYS,
		auto_advance: false,
		custom_fields: [{
			name: "Account",
			value: account.accountNumber
		}, ...account.poNumber ? [{
			name: "PO number",
			value: account.poNumber
		}] : []],
		description: `${ORDER_LABEL}. Ordered by ${fullName(order)} (${order.customer.email}). ${order.address ? deliveryName(order) : "Collection"}. Prices include GST.`,
		...shipping ? { shipping_details: shipping } : {},
		metadata
	}, key("invoice"));
	await client.invoices.addLines(invoice.id, { lines: [...order.lines.map((line) => ({
		amount: line.unitCents * line.quantity,
		description: [
			`${line.quantity} × ${line.product.name}`,
			describeLine(line),
			`${money(line.unitCents / 100)} each`
		].filter(Boolean).join(" · ")
	})), ...order.shippingCents ? [{
		amount: order.shippingCents,
		description: deliveryName(order)
	}] : []] }, key("lines"));
	return json({
		reference: invoice.id.slice(-8).toUpperCase(),
		totalCents: order.totalCents
	});
}
/** The address the customer is using, so Stripe sends them back to the same site. */
function siteOrigin(request) {
	const url = new URL(request.url);
	return `${request.headers.get("x-forwarded-proto") ?? url.protocol.replace(":", "")}://${request.headers.get("x-forwarded-host") ?? url.host}`;
}
async function GET(request) {
	const client = stripe();
	const sessionId = new URL(request.url).searchParams.get("session_id");
	if (!sessionId) return json({
		payments: !client ? "off" : /_test_/.test(process.env.STRIPE_SECRET_KEY) ? "test" : "live",
		...demoAccountWorks() ? { demoAccount: DEMO_ACCOUNT } : {}
	});
	if (!client || !/^cs_\w+$/.test(sessionId)) return json({ paid: false });
	try {
		const session = await client.checkout.sessions.retrieve(sessionId);
		return json({
			paid: session.payment_status === "paid",
			reference: session.id.slice(-8).toUpperCase(),
			totalCents: session.amount_total ?? 0
		});
	} catch (error) {
		console.error("Could not read the payment", error);
		return json({ error: "unavailable" }, 502);
	}
}
async function POST(request) {
	const body = await request.json().catch(() => null);
	const order = body && readOrder(body);
	if (!body || !order) return json({ error: "invalid-order" }, 400);
	const client = stripe();
	const requestKey = text(body.requestId, 60);
	const idempotencyKey = /^[\w-]{16,60}$/.test(requestKey) ? requestKey : void 0;
	try {
		if (body.method === "account") return await chargeToAccount(client, order, body, idempotencyKey);
		if (!client) return json({ error: "payments-off" }, 503);
		const soldOut = await soldOutItems(order.lines);
		if (soldOut.length) return json({
			error: "sold-out",
			items: soldOut
		}, 409);
		return await payByCard(client, order, siteOrigin(request), idempotencyKey);
	} catch (error) {
		console.error("Stripe could not take the order", error);
		return json({ error: "unavailable" }, 502);
	}
}
export { GET, POST };
