import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from './quote';

const mail = vi.fn();
const request = { audience: 'club', name: 'Alex Lee', team: 'Sample FC', email: 'alex@example.com', message: 'We need 40 hoodies.', needs: ['Uniforms and teamwear', 'Anything'] };
const send = async (fields: Record<string, unknown> = {}) => {
  const response = await POST(new Request('https://shop.example/api/quote', { method: 'POST', body: JSON.stringify({ ...request, ...fields }) }));
  return { status: response.status, body: await response.json() };
};
const sentMail = () => JSON.parse(mail.mock.lastCall![1].body);

beforeEach(() => {
  mail.mockReset().mockImplementation(async () => new Response('{"id":"1"}'));
  vi.stubGlobal('fetch', mail);
  vi.stubEnv('RESEND_API_KEY', 're_test');
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

describe('quote request', () => {
  it('sends clubs to Michael and schools to Andy', async () => {
    expect(await send()).toEqual({ status: 200, body: { sent: true } });
    expect(sentMail()).toMatchObject({ to: ['michael@ssasports.com.au'], reply_to: 'alex@example.com', subject: 'Club quote request from Sample FC' });
    expect(sentMail().text).toContain('Needs: Uniforms and teamwear\n'.trim());
    expect(sentMail().text).not.toContain('Anything');
    await send({ audience: 'school', team: 'Sample Primary' });
    expect(sentMail()).toMatchObject({ to: ['andy@ssasports.com.au'], subject: 'School quote request from Sample Primary' });
    await send({ audience: 'other' });
    expect(sentMail().to).toEqual(['michael@ssasports.com.au']);
  });
  it('refuses incomplete requests and drops robots', async () => {
    for (const missing of [{ audience: 'x' }, { name: ' ' }, { team: '' }, { email: 'nope' }, { message: '' }]) expect((await send(missing)).status).toBe(400);
    expect((await send({ website: 'spam' })).body).toEqual({ sent: true });
    expect(mail).not.toHaveBeenCalled();
  });
  it('says so when email is not set up', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    expect(await send()).toEqual({ status: 503, body: { error: 'email-off' } });
  });
});
