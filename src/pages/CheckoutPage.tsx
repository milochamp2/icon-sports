import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, ChevronDown, ClipboardList, CreditCard, FileText, Info, LockKeyhole, MapPin, PackageCheck, ShoppingBag, Truck, Wallet } from 'lucide-react';
import type { CartItem } from '../types';
import { asset, getProduct, money, productPrice } from '../lib/catalog';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import '../styles/commerce.css';

type Delivery = 'pickup' | 'delivery';
type AccountPayment = 'Purchase order' | 'Invoice';
type Payment = AccountPayment | 'Card' | 'PayPal' | 'Apple Pay';

const accountMethods: { id: AccountPayment; detail: string; icon: typeof FileText }[] = [
  { id: 'Purchase order', detail: 'Enter your school’s PO number', icon: ClipboardList },
  { id: 'Invoice', detail: 'We send an invoice to your accounts team', icon: FileText },
];
const isAccountPayment = (payment: Payment): payment is AccountPayment => payment === 'Purchase order' || payment === 'Invoice';

interface DemoConfirmation {
  firstName: string;
  reference: string;
  count: number;
  total: number;
  payment: Payment;
  billing: { organisation: string; accountsEmail: string; poNumber: string } | null;
  delivery: Delivery;
  pickup: string;
}

function orderShipping(items: CartItem[]): number {
  if (!items.length) return 0;
  return items.every(item => getProduct(item.productId)?.club === 'altona-roosters') ? 15 : 20;
}

function pickupLocation(items: CartItem[]): string {
  const hasAltona = items.some(item => getProduct(item.productId)?.club === 'altona-roosters');
  const hasOther = items.some(item => getProduct(item.productId)?.club !== 'altona-roosters');
  if (hasAltona && hasOther) return 'Altona kit: club pickup. Other items: ICON showroom, Mitcham.';
  return hasAltona ? 'Collection through Altona Roosters Rugby Club.' : 'ICON showroom, 10 Redland Drive, Mitcham VIC 3132.';
}

function OrderSummary({ delivery, onEdit }: { delivery: Delivery; onEdit: () => void }) {
  const { items, subtotal, count } = useCart();
  const shipping = delivery === 'delivery' ? orderShipping(items) : 0;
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
              <div className="commerce-order-image"><img src={asset(product.image)} alt={product.name} /><span>{item.quantity}</span></div>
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

export function CheckoutPage() {
  const { items, count, subtotal, clearCart } = useCart();
  const { customer } = useAuth();
  const [delivery, setDelivery] = useState<Delivery>('pickup');
  const [payment, setPayment] = useState<Payment>(() =>
    // Equipment-only orders are mostly schools, who pay on account.
    items.some(item => getProduct(item.productId)?.club) ? 'Card' : 'Purchase order');
  const [confirmation, setConfirmation] = useState<DemoConfirmation | null>(null);
  const shipping = orderShipping(items);
  const pickup = pickupLocation(items);

  const completeDemo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!event.currentTarget.reportValidity() || !items.length) return;
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();
    const firstName = text('firstName');
    const total = (Math.round(subtotal * 100) + (delivery === 'delivery' ? Math.round(shipping * 100) : 0)) / 100;
    setConfirmation({
      firstName,
      reference: 'ICON-DEMO-' + Date.now().toString(36).toUpperCase(),
      count,
      total,
      payment,
      billing: isAccountPayment(payment) ? { organisation: text('organisation'), accountsEmail: text('accountsEmail'), poNumber: text('poNumber') } : null,
      delivery,
      pickup,
    });
    clearCart();
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const editBag = () => window.dispatchEvent(new CustomEvent('icon:open-cart'));

  if (confirmation) {
    return (
      <section className="commerce-checkout-complete">
        <div className="container">
          <div className="commerce-confirmation-card">
            <div className="commerce-confirmation-icon"><Check size={32} strokeWidth={1.8} aria-hidden="true" /></div>
            <span className="eyebrow">DEMO ORDER COMPLETE</span>
            <h1>That’s your kit sorted{confirmation.firstName ? ', ' + confirmation.firstName : ''}.</h1>
            <p>You’ve tried the complete shopping journey. No payment has been taken and no real order has been placed.</p>
            <div className="commerce-demo-reference"><span>YOUR DEMO REFERENCE</span><strong>{confirmation.reference}</strong></div>
            <div className="commerce-confirmation-summary">
              <div className="commerce-summary-line"><span>{confirmation.count} {confirmation.count === 1 ? 'item' : 'items'}</span><strong>{money(confirmation.total)}</strong></div>
              <div className="commerce-summary-line"><span>Receive your gear</span><span>{confirmation.delivery === 'pickup' ? 'Free collection' : 'Delivery'}</span></div>
              <div className="commerce-summary-line"><span>Payment</span><span>{confirmation.payment}</span></div>
              {confirmation.billing && <>
                {confirmation.billing.poNumber && <div className="commerce-summary-line"><span>PO number</span><span>{confirmation.billing.poNumber}</span></div>}
                <div className="commerce-summary-line"><span>Bill to</span><span>{confirmation.billing.organisation}</span></div>
                <div className="commerce-summary-line"><span>Invoice goes to</span><span>{confirmation.billing.accountsEmail}</span></div>
              </>}
            </div>
            <p className="commerce-confirmation-note">Your entered details were not submitted to ICON or saved. No confirmation email has been sent.</p>
            <div className="commerce-confirmation-actions"><a href="#home" className="btn btn-dark">Back to the store</a><a href="#quote" className="btn btn-outline">Prepare an enquiry</a></div>
          </div>
        </div>
      </section>
    );
  }

  if (!items.length) {
    return (
      <section className="commerce-checkout-empty container">
        <div className="commerce-empty-icon"><ShoppingBag size={34} strokeWidth={1.4} aria-hidden="true" /></div>
        <span className="eyebrow">GET GAME READY</span>
        <h1>Your bag is waiting.</h1>
        <p>Add equipment or your favourite club kit to try the checkout.</p>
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
          <div className="commerce-demo-notice"><Info size={21} aria-hidden="true" /><p><strong>You’re trying the checkout preview.</strong> Use sample details. This demo does not take payments or place a real order.</p></div>
          <div className="commerce-checkout-grid">
            <form className="commerce-checkout-form" onSubmit={completeDemo}>
              <fieldset className="commerce-checkout-step">
                <legend>Your details</legend>
                <p className="commerce-step-description">Where your order updates would go.</p>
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
                    <input type="radio" name="delivery" value="pickup" checked={delivery === 'pickup'} onChange={() => setDelivery('pickup')} />
                    <MapPin size={22} strokeWidth={1.6} aria-hidden="true" />
                    <span><strong>Free collection</strong><small>{pickup}</small></span>
                    <span className="commerce-choice-amount">Free</span>
                  </label>
                  <label className={'commerce-delivery-choice' + (delivery === 'delivery' ? ' is-selected' : '')}>
                    <input type="radio" name="delivery" value="delivery" checked={delivery === 'delivery'} onChange={() => setDelivery('delivery')} />
                    <Truck size={22} strokeWidth={1.6} aria-hidden="true" />
                    <span><strong>Deliver to me</strong><small>Indicative delivery for this preview.</small></span>
                    <span className="commerce-choice-amount">{money(shipping)}</span>
                  </label>
                </div>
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
                <h3 className="commerce-payment-label">Schools and clubs</h3>
                <div className="commerce-account-methods" role="group" aria-label="Pay on account">
                  {accountMethods.map(({ id, detail, icon: Icon }) => (
                    <button key={id} type="button" onClick={() => setPayment(id)} aria-pressed={payment === id} className={payment === id ? 'is-selected' : ''}>
                      <Icon size={21} strokeWidth={1.6} aria-hidden="true" /><span><strong>{id}</strong><small>{detail}</small></span>
                    </button>
                  ))}
                </div>
                <h3 className="commerce-payment-label">Pay now</h3>
                <div className="commerce-payment-methods" role="group" aria-label="Pay now">
                  {(['Card', 'PayPal', 'Apple Pay'] as Payment[]).map(method => (
                    <button key={method} type="button" onClick={() => setPayment(method)} aria-pressed={payment === method} className={payment === method ? 'is-selected' : ''}>
                      {method === 'Card' ? <CreditCard size={20} aria-hidden="true" /> : <Wallet size={19} aria-hidden="true" />}{method}
                    </button>
                  ))}
                </div>
                {isAccountPayment(payment) ? <div className="commerce-form-grid commerce-billing-fields">
                  {payment === 'Purchase order' && <div className="commerce-field commerce-field-full"><label htmlFor="checkout-po">Purchase order number *</label><input id="checkout-po" name="poNumber" placeholder="e.g. PO-10482" maxLength={40} pattern=".*\S.*" title="Enter your purchase order number" autoComplete="off" required /></div>}
                  <div className="commerce-field commerce-field-full"><label htmlFor="checkout-organisation">School or club name *</label><input id="checkout-organisation" name="organisation" autoComplete="organization" placeholder="Name to show on the invoice" defaultValue={customer?.club} maxLength={120} pattern=".*\S.*" title="Enter your school or club name" required /></div>
                  <div className="commerce-field"><label htmlFor="checkout-accounts-email">Accounts email *</label><input id="checkout-accounts-email" name="accountsEmail" type="email" autoComplete="off" placeholder="accounts@yourschool.vic.edu.au" maxLength={150} required /></div>
                  <div className="commerce-field"><label htmlFor="checkout-abn">ABN <span>Optional</span></label><input id="checkout-abn" name="abn" inputMode="numeric" autoComplete="off" placeholder="11 digits" pattern="(\s*[0-9]){11}\s*" title="An ABN has 11 digits" maxLength={16} /></div>
                  <p className="commerce-billing-note commerce-field-full">Account approval and payment terms are confirmed by ICON.</p>
                </div> : <div className="commerce-payment-preview" aria-live="polite">
                  <LockKeyhole size={24} strokeWidth={1.5} aria-hidden="true" />
                  <div><strong>{payment} payment preview</strong><p>No payment details needed. A payment provider will handle this step when the live store is connected.</p></div>
                </div>}
                <label className="commerce-demo-consent"><input type="checkbox" name="demoConsent" required /><span>I understand this is a demo order and nothing will be ordered, invoiced or charged.</span></label>
                <button className="btn btn-dark commerce-full-width commerce-complete-button" type="submit">Complete demo order</button>
                <p className="commerce-checkout-privacy">Your form details stay in this preview and are not saved or sent.</p>
              </fieldset>
            </form>
            <OrderSummary delivery={delivery} onEdit={editBag} />
          </div>
        </div>
      </section>
    </>
  );
}

export default CheckoutPage;
