import { i as isEmail, n as sendMail, t as json } from "./_mail.js";
// server/print.ts
var DEFAULT_TO = "michael@ssasports.com.au";
/** Vercel takes at most 4.5 MB per request. */
var MAX_LOGO_BYTES = 4194304;
var LOGO_TYPES = /\.(png|jpe?g|webp|svg|pdf|ai|eps)$/i;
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
	return sendMail({
		to: process.env.PRINT_TO || DEFAULT_TO,
		replyTo: email,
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
	});
}
export { MAX_LOGO_BYTES, POST };
