import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Check, Mail, PencilLine, Phone, ShieldCheck } from 'lucide-react';
import { Reveal } from '../components/Motion';
import { contacts, sports } from '../data/catalog';
import { getSport } from '../lib/catalog';
import type { Contact } from '../types';

type Enquiry = 'teamwear' | 'equipment' | 'club' | 'school';
interface QuoteFields {
  name: string;
  team: string;
  email: string;
  phone: string;
  enquiry: Enquiry;
  qty: string;
  date: string;
  sport: string;
  message: string;
}
type QuoteErrors = Partial<Record<keyof QuoteFields, string>>;
interface QuotePreview { recipient: Contact; subject: string; body: string; mailto: string }
export interface QuotePageProps { initialType?: string; clubName?: string }

const enquiryOptions: { value: Enquiry; label: string }[] = [
  { value: 'teamwear', label: 'Custom teamwear' },
  { value: 'equipment', label: 'Sports equipment' },
  { value: 'club', label: 'A club online store' },
  { value: 'school', label: 'School equipment & uniforms' },
];
const enquiryType = (value?: string): Enquiry => enquiryOptions.find((option) => option.value === value)?.value ?? 'teamwear';

function validate(fields: QuoteFields): QuoteErrors {
  const errors: QuoteErrors = {};
  if (!fields.name.trim()) errors.name = 'Please enter your name.';
  if (!fields.team.trim()) errors.team = 'Please enter your club, school or organisation.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) errors.email = 'Please enter a valid email address.';
  if (fields.qty && (!Number.isInteger(Number(fields.qty)) || Number(fields.qty) < 1 || Number(fields.qty) > 100000)) {
    errors.qty = 'Enter a whole number from 1 to 100,000, or leave this blank.';
  }
  if (fields.date) {
    const parts = fields.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!parts) errors.date = 'Please choose a valid date.';
    else {
      const date = new Date(Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])));
      if (date.toISOString().slice(0, 10) !== fields.date) errors.date = 'Please choose a valid date.';
    }
  }
  if (!fields.message.trim()) errors.message = 'Tell us a little about what you need.';
  return errors;
}

export function QuotePage({ initialType, clubName }: QuotePageProps = {}) {
  const [fields, setFields] = useState<QuoteFields>(() => ({
    name: '', team: clubName ?? '', email: '', phone: '', enquiry: enquiryType(initialType),
    qty: '', date: '', sport: '', message: '',
  }));
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [preview, setPreview] = useState<QuotePreview | null>(null);
  const previewRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const focusFormOnEdit = useRef(false);
  const recipient = fields.enquiry === 'equipment' ? contacts.equipment : contacts.teamwear;

  useEffect(() => {
    setFields((previous) => ({ ...previous, enquiry: enquiryType(initialType), team: clubName ?? previous.team }));
    setPreview(null);
    setErrors({});
  }, [initialType, clubName]);

  useEffect(() => {
    if (preview) previewRef.current?.focus();
    else if (focusFormOnEdit.current) {
      nameRef.current?.focus();
      focusFormOnEdit.current = false;
    }
  }, [preview]);

  function update<K extends keyof QuoteFields>(key: K, value: QuoteFields[K]) {
    setFields((previous) => ({ ...previous, [key]: value }));
    if (errors[key]) setErrors((previous) => ({ ...previous, [key]: undefined }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const nextErrors = validate(fields);
    const quantityInput = form.elements.namedItem('qty');
    const dateInput = form.elements.namedItem('date');
    if (quantityInput instanceof HTMLInputElement && quantityInput.validity.badInput) nextErrors.qty = 'Please enter a valid whole number.';
    if (dateInput instanceof HTMLInputElement && dateInput.validity.badInput) nextErrors.date = 'Please choose a valid date.';
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      requestAnimationFrame(() => form.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#quote-${firstError}`)?.focus());
      return;
    }

    const name = fields.name.trim();
    const team = fields.team.trim();
    const selectedRecipient = fields.enquiry === 'equipment' ? contacts.equipment : contacts.teamwear;
    const enquiry = enquiryOptions.find((option) => option.value === fields.enquiry)?.label ?? 'Custom teamwear';
    const subject = `Quote request — ${team}`;
    const body = [
      `Hi ${selectedRecipient.name.split(' ')[0]},`,
      '', `I’d like a quote for ${team}.`, '',
      `Name: ${name}`, `Email: ${fields.email.trim()}`, `Phone: ${fields.phone.trim() || 'Not provided'}`,
      `Enquiry: ${enquiry}`, `Sport: ${fields.sport === 'multiple' ? 'Multiple sports' : getSport(fields.sport)?.name ?? 'Not specified'}`,
      `Quantity: ${fields.qty ? String(Number(fields.qty)) : 'To be confirmed'}`, `Required by: ${fields.date || 'To be confirmed'}`,
      '', fields.message.trim(), '', 'Thank you,', name,
    ].join('\n');
    setPreview({ recipient: selectedRecipient, subject, body, mailto: `mailto:${selectedRecipient.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` });
  }

  const fieldError = (key: keyof QuoteFields) => errors[key]
    ? <p className="info-field-error" id={`quote-${key}-error`}>{errors[key]}</p>
    : null;
  const errorDescription = (key: keyof QuoteFields) => errors[key] ? `quote-${key}-error` : undefined;

  return (
    <div className="info-page quote-page">
      <header className="info-page-intro info-page-intro-compact">
        <div className="container">
          <nav className="info-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">Get a quote</span></nav>
          <Reveal>
            <span className="eyebrow">LET’S BUILD YOUR NEXT SEASON</span>
            <h1 className="info-title">A great team<br />starts <span>here.</span></h1>
            <p className="info-heading-copy">Tell us what you have in mind. We’ll help you find the kit, equipment and club setup that fits your team.</p>
          </Reveal>
        </div>
      </header>

      <section className="section info-quote-section">
        <div className="container info-quote-layout">
          <Reveal>
            <aside className="info-quote-aside">
              <span className="eyebrow">YOUR IDEAS. OUR TEAM.</span>
              <h2>Your next season.<br />Let’s make it happen.</h2>
              <p>Whether you’re ordering footballs for training or planning a whole club’s kit, start with a few details.</p>
              <ul className="info-quote-benefits">
                <li><Check size={18} aria-hidden="true" />Equipment, custom teamwear and branded gear</li>
                <li><Check size={18} aria-hidden="true" />Dedicated club ordering pages</li>
                <li><Check size={18} aria-hidden="true" />Local support from our Mitcham team</li>
              </ul>
              <div className="info-quote-people">
                {[contacts.teamwear, contacts.equipment].map((contact) => <div key={contact.email}><strong>{contact.name}</strong><span>{contact.role}</span><a href={`mailto:${contact.email}`}>{contact.email}</a></div>)}
              </div>
              <a className="info-aside-phone" href={`tel:${contacts.phone.replace(/[^\d+]/g, '')}`}><Phone size={18} aria-hidden="true" />{contacts.phone}</a>
            </aside>
          </Reveal>

          <div className="info-quote-panel">
            {preview ? (
              <section ref={previewRef} tabIndex={-1} className="info-quote-preview" aria-label="Your quote email preview">
                <div className="info-preview-icon"><Mail size={28} aria-hidden="true" /></div>
                <span className="eyebrow">READY FOR YOUR REVIEW</span>
                <h2>Your request is ready.</h2>
                <p>Check the details below, then open your email app to send your request to {preview.recipient.name.split(' ')[0]}.</p>
                <dl className="info-email-meta"><div><dt>To</dt><dd>{preview.recipient.email}</dd></div><div><dt>Subject</dt><dd>{preview.subject}</dd></div></dl>
                <pre className="info-email-body">{preview.body}</pre>
                <div className="info-actions"><a href={preview.mailto} className="btn btn-primary"><Mail size={18} aria-hidden="true" />Open email to send</a><button type="button" className="btn btn-outline" onClick={() => { focusFormOnEdit.current = true; setPreview(null); }}><PencilLine size={17} aria-hidden="true" />Edit details</button></div>
                <p className="info-form-note"><ShieldCheck size={17} aria-hidden="true" />Nothing has been sent. Review and send the message in your own email app.</p>
              </section>
            ) : (
              <form className="info-quote-form" onSubmit={submit} noValidate>
                <div className="info-form-heading"><span className="eyebrow">YOUR TEAM. YOUR BRIEF.</span><h2>Let’s hear your ideas.</h2><p>A few details will help us get your request to the right person.</p></div>
                {Object.keys(errors).some((key) => errors[key as keyof QuoteFields]) && <p className="info-field-error" role="alert" style={{ marginBottom: 20 }}>Please check the marked fields below.</p>}
                <div className="info-form-grid">
                  <div className="info-field"><label htmlFor="quote-name">Your name <span>*</span></label><input ref={nameRef} id="quote-name" name="name" required autoComplete="name" maxLength={100} placeholder="Full name" value={fields.name} onChange={(event) => update('name', event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errorDescription('name')} />{fieldError('name')}</div>
                  <div className="info-field"><label htmlFor="quote-team">Club / school / organisation <span>*</span></label><input id="quote-team" name="team" required autoComplete="organization" maxLength={150} placeholder="Your team name" value={fields.team} onChange={(event) => update('team', event.target.value)} aria-invalid={Boolean(errors.team)} aria-describedby={errorDescription('team')} />{fieldError('team')}</div>
                  <div className="info-field"><label htmlFor="quote-email">Email <span>*</span></label><input id="quote-email" name="email" type="email" required autoComplete="email" maxLength={150} placeholder="you@yourclub.com.au" value={fields.email} onChange={(event) => update('email', event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errorDescription('email')} />{fieldError('email')}</div>
                  <div className="info-field"><label htmlFor="quote-phone">Phone <small>Optional</small></label><input id="quote-phone" name="phone" type="tel" autoComplete="tel" maxLength={30} placeholder="04xx xxx xxx" value={fields.phone} onChange={(event) => update('phone', event.target.value)} /></div>
                  <div className="info-field"><label htmlFor="quote-enquiry">What can we help with? <span>*</span></label><select id="quote-enquiry" name="enquiry" value={fields.enquiry} onChange={(event) => update('enquiry', enquiryType(event.target.value))}>{enquiryOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
                  <div className="info-field"><label htmlFor="quote-qty">Approximate quantity <small>Optional</small></label><input id="quote-qty" name="qty" type="number" min={1} max={100000} step={1} inputMode="numeric" placeholder="e.g. 50" value={fields.qty} onChange={(event) => update('qty', event.target.value)} aria-invalid={Boolean(errors.qty)} aria-describedby={errorDescription('qty')} />{fieldError('qty')}</div>
                  <div className="info-field"><label htmlFor="quote-date">When do you need it? <small>Optional</small></label><input id="quote-date" name="date" type="date" value={fields.date} onChange={(event) => update('date', event.target.value)} aria-invalid={Boolean(errors.date)} aria-describedby={errorDescription('date')} />{fieldError('date')}</div>
                  <div className="info-field"><label htmlFor="quote-sport">Your sport <small>Optional</small></label><select id="quote-sport" name="sport" value={fields.sport} onChange={(event) => update('sport', event.target.value)}><option value="">Select sport</option>{sports.map((sport) => <option key={sport.id} value={sport.id}>{sport.name}</option>)}<option value="multiple">Multiple sports</option></select></div>
                  <div className="info-field info-field-full"><label htmlFor="quote-message">Tell us what you need <span>*</span></label><textarea id="quote-message" name="message" required maxLength={3000} rows={5} placeholder="Products, quantities, sizes, club colours or anything else you’d like us to know…" value={fields.message} onChange={(event) => update('message', event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errorDescription('message')} />{fieldError('message')}</div>
                </div>
                <div className="info-form-recipient"><Mail size={17} aria-hidden="true" /><span>Your request will be prepared for <strong>{recipient.name}</strong>.</span></div>
                <button type="submit" className="btn btn-primary info-form-submit">Prepare my quote request</button>
                <p className="info-form-note"><ShieldCheck size={17} aria-hidden="true" />Review your email before you send it. Nothing is sent automatically.</p>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default QuotePage;
