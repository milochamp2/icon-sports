// server/accounts.ts
/** Lets people try the account option before real accounts and Stripe are set up. */
var DEMO_ACCOUNT = "DEMO1001";
var normalise = (value) => value.toUpperCase().replace(/[\s-]+/g, "");
var accountList = () => (process.env.SCHOOL_ACCOUNTS ?? "").split(/[,;\n]+/).map(normalise).filter(Boolean);
/** True only while neither real accounts nor Stripe have been set up. */
var demoAccountWorks = () => !process.env.STRIPE_SECRET_KEY && !accountList().length;
/**
* Is this one of ICON's school accounts? The list lives in the SCHOOL_ACCOUNTS setting in
* Vercel (for example "10021, 10045, 10077"), never in the code, because the code is public.
*/
function isSchoolAccount(value) {
	if (typeof value !== "string") return false;
	const number = normalise(value);
	if (!number || number.length > 30) return false;
	return demoAccountWorks() ? number === DEMO_ACCOUNT : accountList().includes(number);
}
export { demoAccountWorks as n, isSchoolAccount as r, DEMO_ACCOUNT as t };
