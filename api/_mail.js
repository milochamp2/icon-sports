import { t as contacts } from "./_catalog.js";
// src/lib/quote.ts
/** Clubs and everyone else go to Michael, schools go to Andy. */
var audiences = [
	{
		id: "club",
		name: "Club or team",
		noun: "Club name",
		contact: contacts.teamwear
	},
	{
		id: "school",
		name: "School",
		noun: "School name",
		contact: contacts.equipment
	},
	{
		id: "other",
		name: "Business or other",
		noun: "Business or group name",
		contact: contacts.teamwear
	}
];
var needs = [
	"Uniforms and teamwear",
	"Sports equipment",
	"Printing",
	"Online shop"
];
var line = (value, max = 150) => typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
var isEmail = (value) => /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(value);
/** Builds the email, or returns null if something needed is missing. */
function buildQuote(fields) {
	const audience = audiences.find((item) => item.id === fields.audience);
	const name = line(fields.name), team = line(fields.team), email = line(fields.email);
	const message = typeof fields.message === "string" ? fields.message.trim().slice(0, 3e3) : "";
	if (!audience || !name || !team || !isEmail(email) || !message) return null;
	const chosen = Array.isArray(fields.needs) ? needs.filter((need) => fields.needs.includes(need)) : [];
	const details = [
		[audience.noun, team],
		["Name", name],
		["Email", email],
		["Phone", line(fields.phone, 30)],
		["Needs", chosen.join(", ")],
		["Quantity", line(fields.qty, 10)],
		["Needed by", line(fields.date, 10)]
	].filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`);
	return {
		contact: audience.contact,
		replyTo: email,
		subject: `${audience.id === "school" ? "School" : audience.id === "club" ? "Club" : "Business"} quote request from ${team}`,
		text: [
			`Hi ${audience.contact.name.split(" ")[0]},`,
			"",
			message,
			"",
			...details
		].join("\n")
	};
}
// server/mail.ts
/** Works without setting up a domain, but Resend then only delivers to the address that owns the account. */
var DEFAULT_FROM = "ICON Sports website <onboarding@resend.dev>";
var json = (body, status = 200) => Response.json(body, {
	status,
	headers: { "Cache-Control": "no-store" }
});
/** Answers "email-off" until Resend is set up; the page then offers a ready-written email instead. */
async function sendMail(mail) {
	const key = process.env.RESEND_API_KEY;
	if (!key) return json({ error: "email-off" }, 503);
	try {
		const response = await fetch("https://api.resend.com/emails", {
			method: "POST",
			headers: {
				Authorization: `Bearer ${key}`,
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				from: process.env.PRINT_FROM || DEFAULT_FROM,
				to: [mail.to],
				reply_to: mail.replyTo,
				subject: mail.subject,
				text: mail.text,
				...mail.attachments ? { attachments: mail.attachments } : {}
			}),
			signal: AbortSignal.timeout(2e4)
		});
		if (!response.ok) throw new Error(`Resend answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
		return json({ sent: true });
	} catch (error) {
		console.error("Could not send the enquiry", error);
		return json({ error: "unavailable" }, 502);
	}
}
export { isEmail as i, sendMail as n, buildQuote as r, json as t };
