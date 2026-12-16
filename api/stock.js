import { n as getProduct, t as readStock } from "./_store-stock.js";
// server/stock.ts
async function GET(request) {
	const id = new URL(request.url).searchParams.get("id") ?? "";
	if (!getProduct(id)) return Response.json({ error: "unknown-product" }, {
		status: 404,
		headers: { "Cache-Control": "no-store" }
	});
	const stock = await readStock(id, AbortSignal.timeout(9e3));
	const cache = stock.state === "unknown" ? "no-store" : "public, max-age=60, s-maxage=300, stale-while-revalidate=600";
	return Response.json(stock, { headers: { "Cache-Control": cache } });
}
export { GET };
