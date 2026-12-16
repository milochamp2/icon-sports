// Talks to the payment server in /api. See server/checkout.ts for the other side.
export interface Payments {
  /** off: preview only. test: Stripe test cards. live: real money. */
  payments: 'off' | 'test' | 'live';
  /** An account number that works while the store is a preview. */
  demoAccount?: string;
}

export type OrderResult =
  | { url: string }
  | { reference: string; totalCents: number }
  | { error: 'sold-out'; items: { name: string; options: string; left: number }[] }
  | { error: 'invalid-account' | 'invalid-order' | 'payments-off' | 'unavailable' };

export type PaymentResult = { paid: true; reference: string; totalCents: number } | { paid: false };

async function read<T>(response: Response): Promise<T> {
  if (!response.ok) throw new Error(`Payment server answered ${response.status}`);
  return response.json() as Promise<T>;
}

const post = (path: string, body: unknown) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

export async function getPayments(): Promise<Payments> {
  return read<Payments>(await fetch('/api/checkout'));
}

export async function confirmPayment(sessionId: string): Promise<PaymentResult> {
  return read<PaymentResult>(await fetch(`/api/checkout?session_id=${encodeURIComponent(sessionId)}`));
}

export async function checkAccount(accountNumber: string): Promise<boolean> {
  return (await read<{ valid: boolean }>(await post('/api/account', { accountNumber }))).valid;
}

export async function sendOrder(order: object): Promise<OrderResult> {
  try {
    return await (await post('/api/checkout', order)).json() as OrderResult;
  } catch {
    return { error: 'unavailable' };
  }
}
