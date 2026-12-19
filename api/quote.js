import { n as sendMail, r as buildQuote, t as json } from "./_mail.js";
// server/quote.ts
async function POST(request) {
	const body = await request.json().catch(() => null);
	if (!body || typeof body !== "object") return json({ error: "invalid-request" }, 400);
	if (body.website) return json({ sent: true });
	const quote = buildQuote(body);
	if (!quote) return json({ error: "invalid-request" }, 400);
	return sendMail({
		to: quote.contact.email,
		replyTo: quote.replyTo,
		subject: quote.subject,
		text: quote.text
	});
}
export { POST };
