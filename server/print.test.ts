import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_LOGO_BYTES, POST } from './print';

const mail = vi.fn();
const send = async (fields: Record<string, string | File>) => {
  const body = new FormData();
  for (const [name, value] of Object.entries({ name: 'Alex Lee', email: 'alex@example.com', ...fields })) body.set(name, value);
  const response = await POST(new Request('https://shop.example/api/print', { method: 'POST', body }));
  return { status: response.status, body: await response.json() };
};
const sentMail = () => JSON.parse(mail.mock.calls[0][1].body);

beforeEach(() => {
  mail.mockReset().mockResolvedValue(new Response('{"id":"1"}'));
  vi.stubGlobal('fetch', mail);
  vi.stubEnv('RESEND_API_KEY', 're_test');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe('printing enquiry', () => {
  it('emails the enquiry with the logo attached, ready to reply to', async () => {
    expect(await send({ garment: 'Hoodie', team: 'Sample FC', logo: new File(['logo'], 'our logo.png') })).toEqual({ status: 200, body: { sent: true } });
    expect(sentMail()).toMatchObject({ to: ['michael@icon-sports.com.au'], reply_to: 'alex@example.com', subject: 'Printing enquiry from Sample FC', attachments: [{ filename: 'our logo.png', content: btoa('logo') }] });
    expect(sentMail().text).toContain('Garment: Hoodie');
  });
  it('refuses files that are not artwork or are too big', async () => {
    expect((await send({ logo: new File(['x'], 'logo.exe') })).body).toEqual({ error: 'invalid-logo' });
    expect((await send({ logo: new File([new Uint8Array(MAX_LOGO_BYTES + 1)], 'logo.png') })).body).toEqual({ error: 'invalid-logo' });
    expect((await send({ email: 'not-an-email' })).status).toBe(400);
    expect(mail).not.toHaveBeenCalled();
  });
  it('keeps a subject line to one line and drops robots', async () => {
    await send({ team: 'A\r\nBcc: x@example.com' });
    expect(sentMail().subject).toBe('Printing enquiry from A Bcc: x@example.com');
    mail.mockClear();
    expect((await send({ website: 'spam' })).body).toEqual({ sent: true });
    expect(mail).not.toHaveBeenCalled();
  });
  it('says so when email is not set up or fails', async () => {
    mail.mockResolvedValue(new Response('no', { status: 403 }));
    expect(await send({})).toEqual({ status: 502, body: { error: 'unavailable' } });
    vi.stubEnv('RESEND_API_KEY', '');
    expect(await send({})).toEqual({ status: 503, body: { error: 'email-off' } });
  });
});
