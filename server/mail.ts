// Sends email through Resend. Needs RESEND_API_KEY in Vercel.

/** Works without setting up a domain, but Resend then only delivers to the address that owns the account. */
const DEFAULT_FROM = 'ICON Sports website <onboarding@resend.dev>';

export interface Mail { to: string; replyTo: string; subject: string; text: string; attachments?: { filename: string; content: string }[] }

export const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

/** Answers "email-off" until Resend is set up; the page then offers a ready-written email instead. */
export async function sendMail(mail: Mail): Promise<Response> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return json({ error: 'email-off' }, 503);
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.PRINT_FROM || DEFAULT_FROM, to: [mail.to], reply_to: mail.replyTo, subject: mail.subject, text: mail.text,
        ...(mail.attachments ? { attachments: mail.attachments } : {}),
      }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error(`Resend answered ${response.status}: ${(await response.text()).slice(0, 300)}`);
    return json({ sent: true });
  } catch (error) {
    console.error('Could not send the enquiry', error);
    return json({ error: 'unavailable' }, 502);
  }
}
