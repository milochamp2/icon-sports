// POST /api/quote: emails a quote request to the right person (clubs to Michael, schools to Andy).
import { buildQuote } from '../src/lib/quote';
import { json, sendMail } from './mail';

export async function POST(request: Request): Promise<Response> {
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || typeof body !== 'object') return json({ error: 'invalid-request' }, 400);
  // People never see this field. Only form-filling robots complete it.
  if (body.website) return json({ sent: true });
  const quote = buildQuote(body);
  if (!quote) return json({ error: 'invalid-request' }, 400);
  return sendMail({ to: quote.contact.email, replyTo: quote.replyTo, subject: quote.subject, text: quote.text });
}
