import { r as isSchoolAccount } from "./_accounts.js";
// server/account.ts
async function POST(request) {
	const body = await request.json().catch(() => null);
	return Response.json({ valid: isSchoolAccount(body?.accountNumber) }, { headers: { "Cache-Control": "no-store" } });
}
export { POST };
