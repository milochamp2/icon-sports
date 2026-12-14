// POST /api/account: checks a school account number before the order is placed.
import { isSchoolAccount } from './accounts';

export async function POST(request: Request): Promise<Response> {
  const body = await request.json().catch(() => null) as { accountNumber?: unknown } | null;
  return Response.json({ valid: isSchoolAccount(body?.accountNumber) }, { headers: { 'Cache-Control': 'no-store' } });
}
