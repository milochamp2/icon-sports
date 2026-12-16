// GET /api/stock?id=equipment-2036: is this product in stock on the ICON store right now?
import { getProduct } from '../src/lib/catalog';
import { readStock } from './store-stock';

export async function GET(request: Request): Promise<Response> {
  const id = new URL(request.url).searchParams.get('id') ?? '';
  if (!getProduct(id)) return Response.json({ error: 'unknown-product' }, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  const stock = await readStock(id, AbortSignal.timeout(9000));
  // Vercel keeps each answer for 5 minutes, so a busy shop does not flood the store.
  const cache = stock.state === 'unknown' ? 'no-store' : 'public, max-age=60, s-maxage=300, stale-while-revalidate=600';
  return Response.json(stock, { headers: { 'Cache-Control': cache } });
}
