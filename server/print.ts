// POST /api/print: emails a printing enquiry, with the customer's logo attached, to ICON.
// Needs RESEND_API_KEY in Vercel. Until then it answers "email-off" and the page offers an email instead.
import { isEmail } from '../src/lib/quote';
import { json, sendMail } from './mail';

const DEFAULT_TO = 'michael@ssasports.com.au';
/** Vercel takes at most 4.5 MB per request. */
export const MAX_LOGO_BYTES = 4 * 1024 * 1024;
const LOGO_TYPES = /\.(png|jpe?g|webp|svg|pdf|ai|eps)$/i;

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

  const message = form.get('message');
  const rows = [
    ['Name', name], ['Club, school or business', line('team')], ['Email', email], ['Phone', line('phone', 30)],
    ['Garment', line('garment')], ['Colour', line('colour')], ['Print position', line('position')], ['AS Colour style', line('style')],
    ['Quantity', line('qty', 10)], ['Needed by', line('date', 10)], ['Logo', file ? file.name : 'Not attached'],
  ].filter(([, value]) => value);
  return sendMail({
    to: process.env.PRINT_TO || DEFAULT_TO, replyTo: email,
    subject: `Printing enquiry from ${line('team') || name}`,
    text: [...rows.map(([label, value]) => `${label}: ${value}`), '', typeof message === 'string' ? message.trim().slice(0, 3000) : ''].join('\n'),
    ...(file ? { attachments: [{ filename: file.name.replace(/[^\w.\- ]+/g, '_').slice(-100), content: Buffer.from(await file.arrayBuffer()).toString('base64') }] } : {}),
  });
}
