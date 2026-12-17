// server/print.ts
var DEFAULT_TO = "michael@icon-sports.com.au";
/** Works without setting up a domain, but Resend then only delivers to the address that owns the account. */
var DEFAULT_FROM = "ICON Sports website <onboarding@resend.dev>";
/** Vercel takes at most 4.5 MB per request. */
var MAX_LOGO_BYTES = 4194304;
var LOGO_TYPES = /\.(png|jpe?g|webp|svg|pdf|ai|eps)$/i;
var json = (body, status = 200) => Response.json(body, {
	status,
	headers: { "Cache-Control": "no-store" }
});
var isEmail = (value) => /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(value);
async function POST(request) {
	const form = await request.formData().catch(() => null);
	if (!form) return json({ error: "invalid-request" }, 400);
	const line = (name, max = 150) => {
		const value = form.get(name);
		return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
	};
	if (line("website")) return json({ sent: true });
	const name = line("name"), email = line("email");
	if (!name || !isEmail(email)) return json({ error: "invalid-request" }, 400);
	const logo = form.get("logo");
	const file = logo instanceof File && logo.size > 0 ? logo : null;
	if (file && (file.size > 4194304 || !LOGO_TYPES.test(file.name))) return json({ error: "invalid-logo" }, 400);
	const key = process.env.RESEND_API_KEY;
	if (!key) return json({ error: "email-off" }, 503);
	const message = form.get("message");
	const rows = [
		["Name", name],
		["Club, school or business", line("team")],
		["Email", email],
		["Phone", line("phone", 30)],
		["Garment", line("garment")],
		["Colour", line("colour")],
		["Print position", line("position")],
		["AS Colour style", line("style")],
		["Quantity", line("qty", 10)],
		["Needed by", line("date", 10)],
		["Logo", file ? file.name : "Not attached"]
	].filter(([, value]) => value);
	try {
		const response = await fetch("https://api.resend.com/emails", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${key}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				from: process.env.PRINT_FROM || DEFAULT_FROM,
				to: [process.env.PRINT_TO || DEFAULT_TO],
				reply_to: email,
				subject: `Printing enquiry from ${line("team") || name}`,
				text: [
					...rows.map(([label, value]) => `${label}: ${value}`),
					"",
					typeof message === "string" ? message.trim().slice(0, 3e3) : ""
				].join("\n"),
				...file ? { attachments: [{
					filename: file.name.replace(/[^\w.\- ]+/g, "_").slice(-100),
					content: Buffer.from(await file.arrayBuffer()).toString("base64")
				}] } : {}
			}),
			signal: AbortSignal.timeout(2e4)
		});
		if (!response.ok) throw new Error(`Resend answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
		return json({ sent: true });
	} catch (error) {
		console.error("Could not send the printing enquiry", error);
		return json({ error: "unavailable" }, 502);
	}
}
export { MAX_LOGO_BYTES, POST };
