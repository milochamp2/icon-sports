import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Check, CircleAlert, Mail, Phone } from 'lucide-react';
import { contacts } from '../data/catalog';
import { audiences, buildQuote, isEmail, needs } from '../lib/quote';
import type { Quote, QuoteFields } from '../lib/quote';

type Status = 'editing' | 'sending' | 'sent' | 'email-instead';
type Errors = Partial<Record<keyof QuoteFields, string>>;
export interface QuotePageProps { initialType?: string; clubName?: string }

const telephone = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;
/** Links around the site say what they are about, such as #quote?type=equipment. */
const needFor: Record<string, string> = { teamwear: 'Uniforms and teamwear', equipment: 'Sports equipment', club: 'Online shop' };

const startingFields = (type?: string, club?: string): QuoteFields => ({
  audience: type === 'school' ? 'school' : club || type === 'club' ? 'club' : '',
  needs: type && needFor[type] ? [needFor[type]] : [],
  name: '', team: club ?? '', email: '', phone: '', qty: '', date: '', message: '',
});

function validate(fields: QuoteFields): Errors {
  return {
    ...(!fields.audience && { audience: 'Choose one so we can send this to the right person.' }),
    ...(!fields.message.trim() && { message: 'Tell us what you need.' }),
    ...(!fields.team.trim() && { team: 'Enter your club, school or business.' }),
    ...(!fields.name.trim() && { name: 'Enter your name.' }),
    ...(!isEmail(fields.email.trim()) && { email: 'Enter a valid email address.' }),
  };
}

export function QuotePage({ initialType, clubName }: QuotePageProps = {}) {
  const [fields, setFields] = useState(() => startingFields(initialType, clubName));
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>('editing');
  const [quote, setQuote] = useState<Quote | null>(null);
  const result = useRef<HTMLElement>(null);
  const audience = audiences.find(item => item.id === fields.audience);
  const firstName = audience?.contact.name.split(' ')[0];
  const done = status === 'sent' || status === 'email-instead';

  useEffect(() => { if (done) { result.current?.focus(); result.current?.scrollIntoView({ block: 'center' }); } }, [done]);

  function update<K extends keyof QuoteFields>(key: K, value: QuoteFields[K]) {
    setFields(previous => ({ ...previous, [key]: value }));
    setErrors(previous => ({ ...previous, [key]: undefined }));
  }
  const toggleNeed = (need: string) => update('needs', fields.needs.includes(need) ? fields.needs.filter(item => item !== need) : [...fields.needs, need]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const form = event.currentTarget;
    const found = validate(fields);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { requestAnimationFrame(() => form.querySelector<HTMLElement>(`#quote-${first}`)?.focus()); return; }
    const request = buildQuote(fields);
    if (!request) return;
    setQuote(request);
    setStatus('sending');
    try {
      const website = new FormData(form).get('website');
      const response = await fetch('/api/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...fields, website }) });
      setStatus((await response.json() as { sent?: boolean }).sent ? 'sent' : 'email-instead');
    } catch {
      setStatus('email-instead');
    }
  }

  const error = (key: keyof QuoteFields) => errors[key] && <p className="info-field-error" id={`quote-${key}-error`}>{errors[key]}</p>;
  const input = (key: 'name' | 'team' | 'email' | 'phone' | 'qty' | 'date') => ({
    id: `quote-${key}`, name: key, value: fields[key], onChange: (event: { target: { value: string } }) => update(key, event.target.value),
    'aria-invalid': Boolean(errors[key]), 'aria-describedby': errors[key] ? `quote-${key}-error` : undefined,
  });

  return <div className="info-page quote-page">
    <header className="info-page-intro info-page-intro-compact"><div className="container">
      <nav className="info-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">Get a quote</span></nav>
      <h1 className="info-title">Get a <span>quote.</span></h1>
      <p className="info-heading-copy">Tell us what you need and we’ll reply with a price.</p>
    </div></header>

    <section className="section info-quote-section"><div className="container quote-layout">
      <div className="info-quote-panel">
        {done && quote && <section ref={result} tabIndex={-1} className="info-quote-preview" role="status">
          <div className="info-preview-icon">{status === 'sent' ? <Check size={30} aria-hidden="true" /> : <Mail size={28} aria-hidden="true" />}</div>
          {status === 'sent' ? <><h2>Thanks, we’ve got it.</h2><p>{firstName} will reply to {quote.replyTo}. In a hurry? Call {quote.contact.phone}.</p>
            <div className="info-actions"><button type="button" className="btn btn-outline" onClick={() => { setFields(startingFields()); setStatus('editing'); }}>Send another</button></div></>
            : <><h2>One last step.</h2><p>Your request to {firstName} is written. Open the email and press send. Nothing has been sent yet.</p>
              <div className="info-actions"><a className="btn btn-primary" href={`mailto:${quote.contact.email}?subject=${encodeURIComponent(quote.subject)}&body=${encodeURIComponent(quote.text)}`}><Mail size={18} aria-hidden="true" />Open the email</a><button type="button" className="btn btn-outline" onClick={() => setStatus('editing')}>Edit details</button></div>
              <p className="quote-fallback">Email not opening? Copy this to <strong>{quote.contact.email}</strong>:</p><pre className="info-email-body">{quote.text}</pre></>}
        </section>}

        <form className="quote-form" onSubmit={submit} noValidate hidden={done}>
          <fieldset><legend>Who is this for?</legend>
            <div className="quote-audiences">{audiences.map((item, index) => <button type="button" key={item.id} id={index === 0 ? 'quote-audience' : undefined} aria-pressed={fields.audience === item.id} onClick={() => update('audience', item.id)}><strong>{item.name}</strong><small>Goes to {item.contact.name.split(' ')[0]}</small></button>)}</div>
            {error('audience')}
          </fieldset>
          <fieldset><legend>What do you need? <small>Choose any</small></legend>
            <div className="quote-needs">{needs.map(need => <button type="button" key={need} aria-pressed={fields.needs.includes(need)} onClick={() => toggleNeed(need)}>{need}</button>)}</div>
          </fieldset>
          <div className="info-field"><label htmlFor="quote-message">Tell us more</label><textarea id="quote-message" name="message" maxLength={3000} rows={4} placeholder="For example: 40 navy hoodies with our logo, sizes 10 to XL" value={fields.message} onChange={event => update('message', event.target.value)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'quote-message-error' : undefined} />{error('message')}</div>
          <div className="info-form-grid">
            <div className="info-field"><label htmlFor="quote-team">{audience?.noun ?? 'Club, school or business'}</label><input {...input('team')} autoComplete="organization" maxLength={150} />{error('team')}</div>
            <div className="info-field"><label htmlFor="quote-name">Your name</label><input {...input('name')} autoComplete="name" maxLength={150} />{error('name')}</div>
            <div className="info-field"><label htmlFor="quote-email">Email</label><input {...input('email')} type="email" autoComplete="email" maxLength={150} />{error('email')}</div>
            <div className="info-field"><label htmlFor="quote-phone">Phone <small>Optional</small></label><input {...input('phone')} type="tel" autoComplete="tel" maxLength={30} /></div>
            <div className="info-field"><label htmlFor="quote-qty">How many? <small>Optional</small></label><input {...input('qty')} inputMode="numeric" maxLength={10} /></div>
            <div className="info-field"><label htmlFor="quote-date">Needed by <small>Optional</small></label><input {...input('date')} type="date" /></div>
          </div>
          <input className="quote-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {Object.values(errors).some(Boolean) && <p className="quote-check" role="alert"><CircleAlert size={18} aria-hidden="true" />Please fix the marked fields.</p>}
          <button type="submit" className="btn btn-primary info-form-submit" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : firstName ? `Send to ${firstName}` : 'Send my request'}</button>
        </form>
      </div>

      <aside className="quote-call">
        <h2>Rather talk?</h2>
        {[{ label: 'Clubs', contact: contacts.teamwear }, { label: 'Schools', contact: contacts.equipment }].map(({ label, contact }) => <div key={contact.email}>
          <span>{label}</span><strong>{contact.name}</strong>
          <a href={telephone(contact.phone)}><Phone size={17} aria-hidden="true" />{contact.phone}</a>
          <a href={`mailto:${contact.email}`}><Mail size={17} aria-hidden="true" />{contact.email}</a>
        </div>)}
        <div><span>Store</span><a href={telephone(contacts.phone)}><Phone size={17} aria-hidden="true" />{contacts.phone}</a></div>
      </aside>
    </div></section>
  </div>;
}

export default QuotePage;
