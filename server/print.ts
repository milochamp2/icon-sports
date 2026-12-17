// POST /api/print: emails a printing enquiry, with the customer's logo attached, to ICON.
// Needs RESEND_API_KEY in Vercel. Until then it answers "email-off" and the page offers an email instead.
const DEFAULT_TO = 'michael@icon-sports.com.au';
/** Works without setting up a domain, but Resend then only delivers to the address that owns the account. */
const DEFAULT_FROM = 'ICON Sports website <onboarding@resend.dev>';
/** Vercel takes at most 4.5 MB per request. */
export const MAX_LOGO_BYTES = 4 * 1024 * 1024;
const LOGO_TYPES = /\.(png|jpe?g|webp|svg|pdf|ai|eps)$/i;

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const isEmail = (value: string) => /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(value);

export async function POST(request: Request): Promise<Response> {
  const form = await request.formData().catch(() => null);
  if (!form) return json({ error: 'invalid-request' }, 400);
  const line = (name: string, max = 150) => { const value = form.get(name); return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : ''; };
  // People never see this field. Only form-filling robots complete it.
  if (line('website')) return json({ sent: true });

  const name = line('name'), email = line('email');
  if (!name || !isEmail(email)) return json({ error: 'invalid-request' }, 400);
  const logo = form.get('logo');
  const file = logo instanceof File && logo.size > 0 ? logo : null;
  if (file && (file.size > MAX_LOGO_BYTES || !LOGO_TYPES.test(file.name))) return json({ error: 'invalid-logo' }, 400);

  const key = process.env.RESEND_API_KEY;
  if (!key) return json({ error: 'email-off' }, 503);

  const message = form.get('message');
  const rows = [
    ['Name', name], ['Club, school or business', line('team')], ['Email', email], ['Phone', line('phone', 30)],
    ['Garment', line('garment')], ['Colour', line('colour')], ['Print position', line('position')], ['AS Colour style', line('style')],
    ['Quantity', line('qty', 10)], ['Needed by', line('date', 10)], ['Logo', file ? file.name : 'Not attached'],
  ].filter(([, value]) => value);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.PRINT_FROM || DEFAULT_FROM,
        to: [process.env.PRINT_TO || DEFAULT_TO],
        reply_to: email,
        subject: `Printing enquiry from ${line('team') || name}`,
        text: [...rows.map(([label, value]) => `${label}: ${value}`), '', typeof message === 'string' ? message.trim().slice(0, 3000) : ''].join('\n'),
        ...(file ? { attachments: [{ filename: file.name.replace(/[^\w.\- ]+/g, '_').slice(-100), content: Buffer.from(await file.arrayBuffer()).toString('base64') }] } : {}),
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error(`Resend answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
    return json({ sent: true });
  } catch (error) {
    console.error('Could not send the printing enquiry', error);
    return json({ error: 'unavailable' }, 502);
  }
}
