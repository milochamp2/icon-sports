import { n as products } from "./_catalog.js";
// src/lib/catalog.ts
var currencyFormatter = new Intl.NumberFormat("en-AU", {
	style: "currency",
	currency: "AUD"
});
/** Convert each monetary component before adding, avoiding floating-point totals. */
function toCents(amount) {
	if (!Number.isFinite(amount)) return 0;
	return Math.round((amount + Math.sign(amount) * Number.EPSILON) * 100);
}
function money(amount) {
	return currencyFormatter.format(toCents(amount) / 100);
}
/** Returns a GST-inclusive unit price in dollars, including eligible name printing. */
function productPrice(product, options = {}, personalisation = "") {
	return (toCents((product.variantPrices?.find(({ options: variantOptions }) => Object.entries(variantOptions).every(([name, value]) => options[name] === value)))?.price ?? product.price) + (product.personalisable && personalisation.trim() ? toCents(product.personalisationPrice ?? 5) : 0)) / 100;
}
function getProduct(id) {
	return products.find((product) => product.id === id);
}
// scripts/sizes.mjs
var SIZE_PLACEHOLDER = /choose|select/i;
function sizeName(raw) {
	let size = raw.trim().toUpperCase().replace(/^KDIS/, "KIDS").replace(/^SIZE\s+/, "").replace(/^XX S$/, "XXS").replace(/^SENIOR (LG|MED|S|XL)$/, (_, s) => "SENIOR " + ({
		LG: "L",
		MED: "M"
	}[s] ?? s)).replace(/^MESN/, "MENS").replace(/^(KIDS|JUNIOR|MENS|LADIES)(\d)/, "$1 $2").replace(/\bX[- ]?SMALL\b/, "XS").replace(/\bSMALL\b/, "S").replace(/\bMEDIUM\b/, "M").replace(/(\d?)X[- ]?LARGE\b/, "$1XL").replace(/\bLARGE\b/, "L").replace(/^XX S$/, "XXS");
	size = size.replace(/\s*\/\s*WOMEN'?S/, " / Women’s");
	return size.replace(/^MEN'?S/, "Men’s").replace(/^(WOMEN'?S|WOMANS)/, "Women’s").replace(/^(GIRLS|KIDS|LADIES|JUNIOR|SENIOR|ADULT|YOUTH|BABY)/, (word) => word[0] + word.slice(1).toLowerCase());
}
var SIZE_GROUPS = [
	"Baby",
	"Girls",
	"Junior",
	"Kids",
	"Youth",
	"Senior",
	"Adult",
	"Men’s",
	"Women’s",
	"Ladies"
];
var LETTERS = [
	"2XS",
	"XS",
	"S",
	"S/M",
	"M",
	"L",
	"L/XL",
	"XL",
	"2XL",
	"3XL",
	"4XL",
	"5XL",
	"6XL",
	"7XL",
	"8XL"
];
function sizeRank(size) {
	const group = SIZE_GROUPS.findIndex((name) => size.startsWith(name));
	const rest = group < 0 ? size : size.slice(SIZE_GROUPS[group].length).trim();
	const letter = LETTERS.indexOf(LETTERS.includes(rest) ? rest : rest.split(" ")[0]);
	return (group < 0 ? SIZE_GROUPS.indexOf("Men’s") : group) * 1e3 + (letter < 0 ? 100 + (parseInt(rest, 10) || 0) : letter);
}
var isSize = (value) => /^(mens|mesn|men's|women|womans|kids|junior|ladies|baby|\d*x*-?(small|large)|medium)/i.test(value);
/** Club pages file some sizes under "Name", "Colour" or "Quantity"; put them back under Size. */
function tidySizes(detail) {
	const misfiled = detail.options.filter((option) => option.name !== "Size" && option.values.every(isSize));
	const hasSize = detail.options.some((option) => option.name === "Size");
	const renamed = new Set(misfiled.map((option) => option.name));
	return {
		options: detail.options.filter((option) => misfiled.includes(option) ? !hasSize : option.name !== "Quantity").map((option) => {
			if (option.name !== "Size" && !misfiled.includes(option)) return option;
			return {
				name: "Size",
				values: [...new Set(option.values.filter((value) => !SIZE_PLACEHOLDER.test(value)).map(sizeName))].sort((a, b) => sizeRank(a) - sizeRank(b))
			};
		}),
		variants: detail.variants.filter((variant) => !Object.values(variant.options).some((value) => SIZE_PLACEHOLDER.test(value))).map(({ options: chosen, ...rest }) => ({
			...rest,
			options: Object.fromEntries(Object.entries(chosen).filter(([name]) => renamed.has(name) ? !hasSize : name !== "Quantity").map(([name, value]) => name === "Size" || renamed.has(name) ? ["Size", sizeName(value)] : [name, value]))
		}))
	};
}
// scripts/store.mjs
var ENTITIES = {
	amp: "&",
	quot: "\"",
	apos: "'",
	nbsp: " ",
	lt: "<",
	gt: ">",
	ndash: "–",
	mdash: "—",
	rsquo: "’",
	lsquo: "‘",
	rdquo: "”",
	ldquo: "“",
	deg: "°",
	frac12: "½",
	reg: "®",
	trade: "™",
	times: "×",
	bull: "•"
};
var decode = (text) => text.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&([a-z0-9]+);/gi, (match, name) => ENTITIES[name.toLowerCase()] ?? match);
var clean = (html) => decode(decode(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " "))).replace(/\s+/g, " ").trim();
var KEEP_UPPER = /* @__PURE__ */ new Set([
	"AFL",
	"PVC",
	"SSA",
	"KPI",
	"BOA",
	"ACME",
	"LED",
	"EVA",
	"PU",
	"TPE",
	"BBQ",
	"NBL",
	"FIFA",
	"KB",
	"HD",
	"UV",
	"PK",
	"XL",
	"XXL",
	"XS",
	"II",
	"III",
	"GN",
	"GM",
	"GST",
	"GPS",
	"ABS",
	"PE",
	"DVD",
	"USB",
	"NRL",
	"T20",
	"JNR/SNR"
]);
function tidyName(raw) {
	if (/[a-z]{3}/.test(raw)) return raw;
	return raw.split(" ").map((word) => {
		if (KEEP_UPPER.has(word.replace(/[(),]/g, "")) || /^[^A-Z]*$/.test(word)) return word;
		if (/\d/.test(word)) return word.replace(/^[A-Z]{3,}(?=[-(])/, (part) => KEEP_UPPER.has(part) ? part : part[0] + part.slice(1).toLowerCase()).replace(/(\d)(CM|MM|KG|GM|ML|M|G|L|PC|PK)\b/g, (_, n, unit) => n + unit.toLowerCase());
		if (/^(CM|MM|KG|ML|X|OF|AND|FOR|WITH|THE|TO|IN|ON)$/.test(word)) return word.toLowerCase();
		return word.toLowerCase().replace(/(^|[-/(&"'])([a-z])/g, (m, lead, c, at) => lead === "'" && at > 0 ? m : lead + c.toUpperCase());
	}).join(" ").replace(/^./, (c) => c.toUpperCase());
}
var SIZE_ORDER = [
	"XXS",
	"XS",
	"S",
	"M",
	"L",
	"XL",
	"XXL",
	"2XL",
	"3XL",
	"4XL",
	"5XL"
];
var tidyValue = (label) => (/^[a-z]+$/.test(label) || /^[A-Z]{4,}$/.test(label)) && !SIZE_ORDER.includes(label) ? label[0].toUpperCase() + label.slice(1).toLowerCase() : label.replace(/^size\s*(\d+)$/i, "Size $1");
function sortValues(values) {
	if (values.every((value) => SIZE_ORDER.includes(value.label))) return values.sort((a, b) => SIZE_ORDER.indexOf(a.label) - SIZE_ORDER.indexOf(b.label));
	if (values.every((value) => /\d/.test(value.label))) return values.sort((a, b) => a.label.localeCompare(b.label, "en", { numeric: true }));
	return values;
}
function parseOptions(html) {
	const options = [...html.matchAll(/<select[^>]*variant-select[^>]*data-attribute="([^"]*)"[^>]*>([\s\S]*?)<\/select>/g)].map(([, key, body]) => ({
		key,
		name: key ? tidyName(key.replace(/[_-]+/g, " ").trim().toUpperCase()) : "Size",
		values: sortValues([...body.matchAll(/data-value="([^"]+)"[^>]*>([\s\S]*?)<\/option>/g)].map(([, value, label]) => ({
			key: value,
			label: tidyValue(clean(label))
		})).filter((value) => value.label))
	})).filter((option) => option.values.length);
	for (const option of options) if (option.name === "Custom" && !options.some((other) => other.name === "Size") && option.values.every((value) => SIZE_ORDER.includes(value.label))) option.name = "Size";
	return options;
}
function variantData(html) {
	const raw = html.match(/var variant_data = (\{.*?\});<\/script>/)?.[1];
	return raw ? JSON.parse(raw) : {};
}
function chosenOptions(key, options) {
	const picked = Object.fromEntries(key.split(",").map((part) => part.split("~")));
	const chosen = {};
	for (const option of options) {
		const label = option.values.find((value) => value.key === picked[option.key])?.label;
		if (!label) return null;
		chosen[option.name] = label;
	}
	return options.length ? chosen : null;
}
/**
* Reads a product page's stock, or returns null if the page does not sell a product.
* The store only counts stock when "tracked" is on. With it off, a 0 means nothing and the item is still sold.
* Club and school pages (`club`) get the same size names as the imported products.
*/
function parseStock(html, club = false) {
	const input = html.match(/<input[^>]*name="quantity"[^>]*>/)?.[0];
	const soldOut = !input && /class="add-to-basket-out-of-stock-message">\s*Out of stock/i.test(html);
	const tracked = input?.match(/data-tracked="([^"]*)"/)?.[1];
	if (!soldOut && tracked === void 0) return null;
	if (!soldOut && tracked !== "1") return { state: "untracked" };
	const count = (value) => value === "" || value == null || !Number.isFinite(Number(value)) ? null : Math.max(0, Number(value));
	const options = parseOptions(html);
	let variants = Object.entries(variantData(html).stocks ?? {}).flatMap(([key, value]) => {
		const chosen = chosenOptions(key, options);
		return chosen ? [{
			options: chosen,
			left: count(value)
		}] : [];
	});
	if (club) variants = tidySizes({
		options: options.map((option) => ({
			name: option.name,
			values: option.values.map((value) => value.label)
		})),
		variants
	}).variants;
	return {
		state: "tracked",
		left: soldOut && !variants.length ? 0 : options.length ? null : count(input?.match(/data-stock="([^"]*)"/)?.[1]),
		variants
	};
}
// server/store-stock.ts
var UNKNOWN = { state: "unknown" };
async function readStock(productId, signal) {
	const product = getProduct(productId);
	const source = product?.source;
	if (!source) return UNKNOWN;
	for (let attempt = 0; attempt < 2 && !signal.aborted; attempt++) try {
		const response = await fetch(source, { signal });
		if (!response.ok) continue;
		const stock = parseStock(await response.text(), Boolean(product.club));
		if (stock) return stock;
		return new URL(response.url).pathname !== new URL(source).pathname ? { state: "gone" } : UNKNOWN;
	} catch {}
	return UNKNOWN;
}
export { productPrice as i, getProduct as n, money as r, readStock as t };
