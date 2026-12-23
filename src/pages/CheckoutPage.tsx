import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Building2, Check, ChevronDown, CircleAlert, CreditCard, Info, LoaderCircle, LockKeyhole, MapPin, PackageCheck, ShoppingBag, Truck } from 'lucide-react';
import { getProduct, money, productPrice } from '../lib/catalog';
import { describeLine, EQUIPMENT_DELIVERY, hasEquipment, MAX_LINES, orderShipping, pickupLocation } from '../lib/order';
import type { Billing, Delivery, Region } from '../lib/order';
import { checkAccount, confirmPayment, getPayments, sendOrder } from '../lib/payments';
import type { Payments } from '../lib/payments';
import { shortLines } from '../lib/stock';
import { useStocks } from '../lib/useStock';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ProductPhoto } from '../components/ProductPhoto';
import '../styles/commerce.css';

type Payment = 'card' | 'account';
type AccountCheck = 'unchecked' | 'checking' | 'valid' | 'invalid';

const UNAVAILABLE = 'We couldn’t reach our payment system. Nothing has been charged. Please try again, or call 03 9873 3511.';

function soldOutMessage(items: { name: string; options: string; left: number }[]): string {
  const list = items.map(({ name, options, left }) => `${name}${options && ` (${options})`}: ${left ? `only ${left} left` : 'unavailable'}`);
  return `Some items have just sold out. ${list.join('. ')}. Please edit your bag to carry on.`;
}

/** Set when Stripe sends the customer back after the payment page. */
const returnedSession = () => new URLSearchParams(window.location.search).get('session_id');

interface Confirmation {
  kind: 'demo' | 'card' | 'account';
  reference: string;
  total: number;
  firstName?: string;
  rows?: [label: string, value: string][];
}

function OrderSummary({ delivery, region, onEdit }: { delivery: Delivery; region: Region; onEdit: () => void }) {
  const { items, subtotal, count } = useCart();
  const shipping = delivery === 'delivery' ? orderShipping(items, region) : 0;
  const total = (Math.round(subtotal * 100) + Math.round(shipping * 100)) / 100;
  return (
    <aside className="commerce-order-summary" aria-label="Order summary">
      <div className="commerce-summary-heading"><h2>Your order</h2><span>{count} {count === 1 ? 'item' : 'items'}</span></div>
      <div className="commerce-order-items">
        {items.map(item => {
          const product = getProduct(item.productId);
          if (!product) return null;
          const options = Object.entries(item.options).filter(([name, value]) => !(name === 'Option' && value === 'Standard')).map(([, value]) => value).join(' / ');
          const linePrice = Math.round(productPrice(product, item.options, item.personalisation) * 100) * item.quantity / 100;
          return (
            <div className="commerce-order-item" key={item.key}>
              <div className="commerce-order-image"><ProductPhoto image={product.image} alt={product.name} label={false} /><span>{item.quantity}</span></div>
              <div className="commerce-order-item-copy"><strong>{product.name}</strong>{options && <span>{options}</span>}{item.personalisation && <span>Name: {item.personalisation}</span>}</div>
              <strong className="commerce-order-line-price">{money(linePrice)}</strong>
            </div>
          );
        })}
      </div>
      <div className="commerce-order-totals" aria-live="polite">
        <div className="commerce-summary-line"><span>Subtotal</span><span>{money(subtotal)}</span></div>
        <div className="commerce-summary-line"><span>{delivery === 'delivery' ? 'Delivery' : 'Collection'}</span><span>{shipping ? money(shipping) : 'Free'}</span></div>
        <div className="commerce-summary-line commerce-grand-total"><span>Total <small>AUD</small></span><strong>{money(total)}</strong></div>
        <div className="commerce-summary-line commerce-summary-muted"><span>Includes GST</span><span>{money(Math.round(total * 100 / 11) / 100)}</span></div>
      </div>
      <button type="button" className="commerce-inline-link" onClick={onEdit}>Edit your bag</button>
      <div className="commerce-order-support"><PackageCheck size={21} aria-hidden="true" /><p>Made for your next training night.<br /><span>Need a hand? <a href="tel:0398733511">03 9873 3511</a></span></p></div>
    </aside>
  );
}

const confirmationCopy = {
  demo: { eyebrow: 'DEMO ORDER COMPLETE', title: 'That’s your kit sorted', text: 'You’ve tried the complete shopping journey. No payment has been taken and no real order has been placed.', note: 'Your details were not saved. No confirmation email has been sent.' },
  card: { eyebrow: 'PAYMENT RECEIVED', title: 'Thanks, your order is in', text: 'Your payment went through and ICON has your order.', note: 'Keep this reference in case you need to contact us.' },
  account: { eyebrow: 'ORDER RECEIVED', title: 'Thanks, your order is in', text: 'ICON will check your order, then email the invoice to your accounts team. Nothing has been charged.', note: 'Keep this reference in case you need to contact us.' },
};

function OrderConfirmation({ kind, reference, total, firstName, rows = [] }: Confirmation) {
  const copy = confirmationCopy[kind];
  return (
    <section className="commerce-checkout-complete">
      <div className="container">
        <div className="commerce-confirmation-card">
          <div className="commerce-confirmation-icon"><Check size={32} strokeWidth={1.8} aria-hidden="true" /></div>
          <span className="eyebrow">{copy.eyebrow}</span>
          <h1>{copy.title}{firstName ? ', ' + firstName : ''}.</h1>
          <p>{copy.text}</p>
          <div className="commerce-demo-reference"><span>YOUR {kind === 'demo' ? 'DEMO ' : ''}REFERENCE</span><strong>{reference}</strong></div>
          <div className="commerce-confirmation-summary">
            <div className="commerce-summary-line"><span>Total including GST</span><strong>{money(total)}</strong></div>
            {rows.map(([label, value]) => <div className="commerce-summary-line" key={label}><span>{label}</span><span>{value}</span></div>)}
          </div>
          <p className="commerce-confirmation-note">{copy.note}</p>
          <div className="commerce-confirmation-actions"><a href="#home" className="btn btn-dark">Back to the store</a><a href="#contact" className="btn btn-outline">Contact us</a></div>
        </div>
      </div>
    </section>
  );
}

export function CheckoutPage() {
  const { items, count, subtotal, clearCart } = useCart();
  const { customer } = useAuth();
  const [payments, setPayments] = useState<Payments | 'loading' | 'unavailable'>('loading');
  const [delivery, setDelivery] = useState<Delivery>('pickup');
  const [region, setRegion] = useState<Region>('metro');
  const [payment, setPayment] = useState<Payment>('card');
  const [billing, setBilling] = useState<Billing>('Purchase order');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountCheck, setAccountCheck] = useState<AccountCheck>('unchecked');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [returned, setReturned] = useState<'none' | 'checking' | 'unpaid' | 'unknown'>(() => returnedSession() ? 'checking' : 'none');
  const accountInput = useRef<HTMLInputElement>(null);
  // The same order sent twice keeps the same id, so a retry can never charge twice.
  const lastRequest = useRef({ order: '', id: '' });
  const stocks = useStocks(items.map(item => item.productId), true);
  const soldOut = shortLines(items, stocks).map(({ line, left }) => ({ name: getProduct(line.productId)?.name ?? '', options: describeLine({ options: line.options, personalisation: '' }), left }));
  const shipping = orderShipping(items, region);
  const equipmentOrder = hasEquipment(items);
  const freeDelivery = equipmentOrder && orderShipping(items) === 0;
  const chooseDelivery = (next: Delivery, where: Region = region) => { setDelivery(next); setRegion(where); };
  const pickup = pickupLocation(items);
  const mode = typeof payments === 'object' ? payments.payments : payments;
  const demoAccount = typeof payments === 'object' ? payments.demoAccount : undefined;

  const loadPayments = useCallback(() => {
    setPayments('loading');
    getPayments().then(setPayments, () => setPayments('unavailable'));
  }, []);
  useEffect(loadPayments, [loadPayments]);

  const finish = useCallback((result: Confirmation) => {
    setConfirmation(result);
    clearCart();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [clearCart]);

  const confirmReturn = useCallback(() => {
    const session = returnedSession();
    if (!session) return;
    setReturned('checking');
    const forget = () => window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    confirmPayment(session).then(result => {
      if (!returnedSession()) return;
      forget();
      setReturned(result.paid ? 'none' : 'unpaid');
      if (result.paid) finish({ kind: 'card', reference: result.reference, total: result.totalCents / 100 });
    }, () => setReturned('unknown'));
  }, [finish]);
  useEffect(confirmReturn, [confirmReturn]);

  useEffect(() => {
    // Coming back from Stripe with the browser's Back button can restore this page mid-submit.
    const restore = (event: PageTransitionEvent) => { if (event.persisted) setBusy(false); };
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);

  const choosePayment = (choice: Payment) => { setPayment(choice); setError(''); };

  const checkNumber = async () => {
    const number = accountNumber.trim();
    if (!number || accountCheck !== 'unchecked') return;
    setAccountCheck('checking');
    try {
      const valid = await checkAccount(number);
      // Ignore the answer if the number was edited while we were asking.
      if (accountInput.current?.value.trim() === number) setAccountCheck(valid ? 'valid' : 'invalid');
    } catch {
      setAccountCheck('unchecked');
    }
  };

  const placeOrder = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || !items.length || !event.currentTarget.reportValidity()) return;
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();
    if (items.length > MAX_LINES) { setError(`One order can hold ${MAX_LINES} different items. Please split this into two orders, or call us to place it.`); return; }
    if (soldOut.length) { setError(soldOutMessage(soldOut)); return; }
    const total = (Math.round(subtotal * 100) + (delivery === 'delivery' ? shipping * 100 : 0)) / 100;
    const onAccount = payment === 'account';
    const rows: [string, string][] = [
      ['Items', String(count)],
      ['Receive your gear', delivery === 'pickup' ? 'Free collection' : 'Delivery'],
      ['Payment', onAccount ? `School account, ${billing.toLowerCase()}` : 'Credit or debit card'],
      ...(onAccount ? [
        ['Account number', text('accountNumber')],
        ...(billing === 'Purchase order' ? [['PO number', text('poNumber')]] : []),
        ['Bill to', text('organisation')],
        ['Invoice goes to', text('accountsEmail')],
      ] as [string, string][] : []),
    ];
    const demo = { kind: 'demo' as const, reference: 'ICON-DEMO-' + Date.now().toString(36).toUpperCase(), total, firstName: text('firstName'), rows };
    if (!onAccount && mode === 'off') { finish(demo); return; }

    const order = {
      method: payment, delivery, ...(delivery === 'delivery' && equipmentOrder ? { region } : {}),
      items: items.map(({ productId, quantity, options, personalisation }) => ({ productId, quantity, options, personalisation })),
      customer: { firstName: text('firstName'), lastName: text('lastName'), email: text('email'), phone: text('phone') },
      ...(delivery === 'delivery' ? { address: { street: text('address'), suburb: text('suburb'), state: text('state'), postcode: text('postcode') } } : {}),
      ...(onAccount ? { accountNumber: text('accountNumber'), billing, poNumber: text('poNumber'), organisation: text('organisation'), accountsEmail: text('accountsEmail') } : {}),
    };
    const fingerprint = JSON.stringify(order);
    if (lastRequest.current.order !== fingerprint) lastRequest.current = { order: fingerprint, id: crypto.randomUUID() };
    setBusy(true);
    setError('');
    const result = await sendOrder({ ...order, requestId: lastRequest.current.id });
    if ('url' in result) { window.location.assign(result.url); return; }
    setBusy(false);
    if ('reference' in result) finish({ kind: 'account', reference: result.reference, total: result.totalCents / 100, firstName: text('firstName'), rows });
    else if (result.error === 'invalid-account') { setAccountCheck('invalid'); accountInput.current?.focus(); }
    else if (result.error === 'payments-off' && mode === 'off') finish(demo);
    else if (result.error === 'sold-out') setError(soldOutMessage(result.items));
    else setError(result.error === 'invalid-order' ? 'We couldn’t accept this order. Please check your bag and details, or call 03 9873 3511.' : UNAVAILABLE);
  };

  const editBag = () => window.dispatchEvent(new CustomEvent('icon:open-cart'));

  if (confirmation) return <OrderConfirmation {...confirmation} />;

  if (returned === 'checking' || returned === 'unknown') {
    return (
      <section className="commerce-checkout-empty container" aria-live="polite">
        <div className="commerce-empty-icon">{returned === 'checking' ? <LoaderCircle className="commerce-spinner" size={34} strokeWidth={1.6} aria-hidden="true" /> : <CircleAlert size={34} strokeWidth={1.4} aria-hidden="true" />}</div>
        <h1>{returned === 'checking' ? 'Confirming your payment.' : 'We can’t confirm this yet.'}</h1>
        <p>{returned === 'checking' ? 'This only takes a moment.' : 'Your payment may have gone through, so please don’t pay again. Check once more, or call 03 9873 3511.'}</p>
        {returned === 'unknown' && <div className="commerce-confirmation-actions"><button type="button" className="btn btn-dark" onClick={confirmReturn}>Check again</button><a href="tel:0398733511" className="btn btn-outline">Call us</a></div>}
      </section>
    );
  }

  if (!items.length) {
    return (
      <section className="commerce-checkout-empty container">
        <div className="commerce-empty-icon"><ShoppingBag size={34} strokeWidth={1.4} aria-hidden="true" /></div>
        <span className="eyebrow">GET GAME READY</span>
        <h1>Your bag is waiting.</h1>
        <p>Add equipment or your favourite club kit to get started.</p>
        <div className="commerce-confirmation-actions"><a href="#equipment" className="btn btn-dark">Shop equipment</a><a href="#clubs" className="btn btn-outline">Find your club</a></div>
      </section>
    );
  }

  return (
    <>
      <div className="commerce-checkout-heading">
        <div className="container">
          <nav className="commerce-checkout-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span>/</span><span aria-current="page">Checkout</span></nav>
          <span className="eyebrow">THE LAST STEP TO GAME READY</span>
          <h1>Make it yours.</h1>
        </div>
      </div>
      <section className="commerce-checkout-section">
        <div className="container">
          {mode === 'off' && <div className="commerce-demo-notice"><Info size={21} aria-hidden="true" /><p><strong>You’re trying the checkout preview.</strong> Use sample details. Nothing is charged and no real order is placed.</p></div>}
          {mode === 'test' && <div className="commerce-demo-notice"><Info size={21} aria-hidden="true" /><p><strong>Payments are in test mode.</strong> Pay with card 4242 4242 4242 4242, any future expiry date and any CVC. No money moves.</p></div>}
          {mode === 'unavailable' && <div className="commerce-checkout-alert" role="alert"><CircleAlert size={20} aria-hidden="true" /><p><strong>We can’t take payments right now.</strong> Your bag is saved. <button type="button" onClick={loadPayments}>Try again</button> or call <a href="tel:0398733511">03 9873 3511</a>.</p></div>}
          {returned === 'unpaid' && <div className="commerce-checkout-alert" role="alert"><CircleAlert size={20} aria-hidden="true" /><p><strong>Your payment didn’t go through.</strong> Your bag is still here, so you can try again.</p></div>}
          <div className="commerce-checkout-grid">
            <form className="commerce-checkout-form" onSubmit={placeOrder}>
              <fieldset className="commerce-checkout-step">
                <legend>Your details</legend>
                <p className="commerce-step-description">Where we send your order updates.</p>
                <div className="commerce-form-grid">
                  <div className="commerce-field"><label htmlFor="checkout-first-name">First name *</label><input id="checkout-first-name" name="firstName" autoComplete="given-name" placeholder="First name" maxLength={100} required /></div>
                  <div className="commerce-field"><label htmlFor="checkout-last-name">Last name *</label><input id="checkout-last-name" name="lastName" autoComplete="family-name" placeholder="Last name" maxLength={100} required /></div>
                  <div className="commerce-field commerce-field-full"><label htmlFor="checkout-email">Email address *</label><input id="checkout-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={150} required /></div>
                  <div className="commerce-field commerce-field-full"><label htmlFor="checkout-phone">Phone <span>Optional</span></label><input id="checkout-phone" name="phone" type="tel" autoComplete="tel" placeholder="04xx xxx xxx" maxLength={30} /></div>
                </div>
              </fieldset>
              <fieldset className="commerce-checkout-step">
                <legend>Get your gear</legend>
                <p className="commerce-step-description">Pick it up locally or have it delivered.</p>
                <div className="commerce-delivery-options">
                  <label className={'commerce-delivery-choice' + (delivery === 'pickup' ? ' is-selected' : '')}>
                    <input type="radio" name="delivery" value="pickup" checked={delivery === 'pickup'} onChange={() => chooseDelivery('pickup')} />
                    <MapPin size={22} strokeWidth={1.6} aria-hidden="true" />
                    <span><strong>Free collection</strong><small>{pickup}</small></span>
                    <span className="commerce-choice-amount">Free</span>
                  </label>
                  {equipmentOrder ? (['metro', 'regional'] as const).map(where => <label key={where} className={'commerce-delivery-choice' + (delivery === 'delivery' && region === where ? ' is-selected' : '')}>
                    <input type="radio" name="delivery" value={where} checked={delivery === 'delivery' && region === where} onChange={() => chooseDelivery('delivery', where)} />
                    <Truck size={22} strokeWidth={1.6} aria-hidden="true" />
                    <span><strong>{where === 'metro' ? 'Delivery in Melbourne' : 'Regional delivery'}</strong><small>{where === 'metro' ? 'Metropolitan Melbourne schools, clubs and homes.' : 'Anywhere outside metropolitan Melbourne.'}</small></span>
                    <span className="commerce-choice-amount">{freeDelivery ? 'Free' : money(EQUIPMENT_DELIVERY[where])}</span>
                  </label>) : <label className={'commerce-delivery-choice' + (delivery === 'delivery' ? ' is-selected' : '')}>
                    <input type="radio" name="delivery" value="delivery" checked={delivery === 'delivery'} onChange={() => chooseDelivery('delivery')} />
                    <Truck size={22} strokeWidth={1.6} aria-hidden="true" />
                    <span><strong>Deliver to me</strong><small>To your home, school or club.</small></span>
                    <span className="commerce-choice-amount">{money(shipping)}</span>
                  </label>}
                </div>
                {equipmentOrder && <p className="commerce-step-note">{freeDelivery ? 'Your order is over $500, so delivery is free.' : `Free delivery on orders over $${EQUIPMENT_DELIVERY.freeOver}.`} Large items such as goals may need a delivery quote; we’ll contact you if so.</p>}
                {delivery === 'delivery' && (
                  <div className="commerce-form-grid commerce-shipping-fields">
                    <div className="commerce-field commerce-field-full"><label htmlFor="checkout-address">Street address *</label><input id="checkout-address" name="address" autoComplete="street-address" placeholder="Street address" maxLength={200} required /></div>
                    <div className="commerce-field"><label htmlFor="checkout-suburb">Suburb *</label><input id="checkout-suburb" name="suburb" autoComplete="address-level2" maxLength={100} required /></div>
                    <div className="commerce-field"><label htmlFor="checkout-state">State *</label><div className="commerce-select-wrap"><select id="checkout-state" name="state" autoComplete="address-level1" defaultValue="VIC" required>{['VIC', 'NSW', 'QLD', 'SA', 'WA', 'TAS', 'ACT', 'NT'].map(state => <option key={state}>{state}</option>)}</select><ChevronDown size={16} aria-hidden="true" /></div></div>
                    <div className="commerce-field"><label htmlFor="checkout-postcode">Postcode *</label><input id="checkout-postcode" name="postcode" inputMode="numeric" pattern="[0-9]{4}" maxLength={4} autoComplete="postal-code" placeholder="3000" required /></div>
                  </div>
                )}
              </fieldset>
              <fieldset className="commerce-checkout-step commerce-payment-step">
                <legend>Payment</legend>
                <p className="commerce-step-description">Pay by card, or charge it to your school’s account.</p>
                <div className="commerce-delivery-options">
                  <label className={'commerce-delivery-choice' + (payment === 'card' ? ' is-selected' : '')}>
                    <input type="radio" name="payment" value="card" checked={payment === 'card'} onChange={() => choosePayment('card')} />
                    <CreditCard size={22} strokeWidth={1.6} aria-hidden="true" />
                    <span><strong>Credit or debit card</strong><small>Visa, Mastercard or Amex</small></span>
                  </label>
                  <div className={'commerce-payment-option' + (payment === 'account' ? ' is-selected' : '')}>
                    <label className="commerce-delivery-choice">
                      <input type="radio" name="payment" value="account" checked={payment === 'account'} onChange={() => choosePayment('account')} />
                      <Building2 size={22} strokeWidth={1.6} aria-hidden="true" />
                      <span><strong>Charge to school account</strong><small>For schools with an ICON account number</small></span>
                      <ChevronDown className="commerce-payment-chevron" size={18} aria-hidden="true" />
                    </label>
                    {payment === 'account' && <div className="commerce-form-grid commerce-account-fields">
                      <div className="commerce-field commerce-field-full">
                        <label htmlFor="checkout-account">School account number *{accountCheck === 'checking' && <span>Checking…</span>}</label>
                        <input ref={accountInput} id="checkout-account" name="accountNumber" value={accountNumber} onChange={event => { setAccountNumber(event.target.value); setAccountCheck('unchecked'); }} onBlur={checkNumber} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={30} pattern=".*\S.*" title="Enter your school account number" aria-invalid={accountCheck === 'invalid'} aria-describedby="checkout-account-message" required />
                        <div id="checkout-account-message" aria-live="polite">
                          {accountCheck === 'valid' && <p className="commerce-account-valid"><Check size={16} aria-hidden="true" />Account number accepted</p>}
                          {accountCheck === 'invalid' && <div className="commerce-account-invalid" role="alert"><CircleAlert size={18} aria-hidden="true" /><div><strong>Invalid account number</strong><p>Check the number and try again. If your school doesn’t have an account, please pay by credit card.</p><button type="button" className="btn btn-dark" onClick={() => choosePayment('card')}><CreditCard size={16} aria-hidden="true" />Pay by credit card</button></div></div>}
                          {demoAccount && accountCheck === 'unchecked' && <small>Preview only: {demoAccount} is accepted. Any other number shows the error.</small>}
                        </div>
                      </div>
                      <div className="commerce-field"><label htmlFor="checkout-billing">Bill with *</label><div className="commerce-select-wrap"><select id="checkout-billing" name="billing" value={billing} onChange={event => setBilling(event.target.value as Billing)}><option>Purchase order</option><option>Invoice</option></select><ChevronDown size={16} aria-hidden="true" /></div></div>
                      {billing === 'Purchase order' && <div className="commerce-field"><label htmlFor="checkout-po">Purchase order number *</label><input id="checkout-po" name="poNumber" placeholder="e.g. PO-10482" maxLength={40} pattern=".*\S.*" title="Enter your purchase order number" autoComplete="off" required /></div>}
                      <div className="commerce-field commerce-field-full"><label htmlFor="checkout-organisation">School name *</label><input id="checkout-organisation" name="organisation" autoComplete="organization" placeholder="Name to show on the invoice" defaultValue={customer?.club} maxLength={120} pattern=".*\S.*" title="Enter your school name" required /></div>
                      <div className="commerce-field commerce-field-full"><label htmlFor="checkout-accounts-email">Accounts email *</label><input id="checkout-accounts-email" name="accountsEmail" type="email" autoComplete="off" placeholder="accounts@yourschool.vic.edu.au" maxLength={150} required /></div>
                    </div>}
                  </div>
                </div>
                {mode === 'off' && <label className="commerce-demo-consent"><input type="checkbox" name="demoConsent" required /><span>I understand this is a preview and nothing will be ordered, invoiced or charged.</span></label>}
                {error && <div className="commerce-checkout-alert" role="alert"><CircleAlert size={20} aria-hidden="true" /><p>{error}</p></div>}
                <button className="btn btn-dark commerce-full-width commerce-complete-button" type="submit" disabled={busy || mode === 'loading' || mode === 'unavailable'} aria-busy={busy}>
                  {busy && <LoaderCircle className="commerce-spinner" size={18} aria-hidden="true" />}
                  {busy ? 'One moment…' : payment === 'account' ? 'Place order on account' : 'Continue to payment'}
                </button>
                {payment === 'card' && <p className="commerce-checkout-privacy"><LockKeyhole size={13} aria-hidden="true" />{mode === 'off' ? 'Card payments open on a secure Stripe page once the store is connected.' : 'You’ll enter your card on Stripe’s secure payment page. We never see your card number.'}</p>}
              </fieldset>
            </form>
            <OrderSummary delivery={delivery} region={region} onEdit={editBag} />
          </div>
        </div>
      </section>
    </>
  );
}

export default CheckoutPage;
