import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { BadgeCheck, CalendarClock, Check, CircleAlert, ExternalLink, LoaderCircle, Mail, MapPin, Phone, Shirt, Upload, X } from 'lucide-react';
import { GarmentPreview, positions } from '../components/GarmentPreview';
import type { Position } from '../components/GarmentPreview';
import { contacts } from '../data/catalog';
import { garmentPhoto, garments, matchColour } from '../data/garments';
import type { Garment } from '../data/garments';
import { asset, getProduct } from '../lib/catalog';
import '../styles/printing.css';

const MAX_LOGO_MB = 4;
const LOGO_TYPES = '.png,.jpg,.jpeg,.webp,.svg,.pdf,.ai,.eps';
const phoneLink = `tel:${contacts.phone.replace(/\D/g, '')}`;

/** A live product to picture each garment. If one leaves the shop, its garment shows a blank one instead. */
const garmentProducts: Record<Garment, string> = {
  tee: 'east-ringwood-fc-66179', singlet: 'hyperfit-55414', longsleeve: 'emerald-fnc-52565',
  hoodie: 'knoxfield-cc-56877', crew: 'warranwood-cc-64085', cap: 'langwarrin-running-club-65181',
};

const work = [
  { image: 'print-club-tees.jpg', title: 'Club tees', alt: 'Beaconsfield and East Ringwood football club T-shirts side by side', wide: true },
  { image: 'print-full-back.jpg', title: 'Full-colour back prints', alt: 'Black T-shirt with a large full-colour car design on the back' },
  { image: 'print-party-hire-singlets.jpg', title: 'Business singlets', alt: 'Black singlets printed with the Epic Party Hire logo' },
  { image: 'print-venom-hoodie.jpg', title: 'Team hoodies', alt: 'Folded navy hoodie printed with the Venom Basketball logo' },
  { image: 'print-vermont-tee.jpg', title: 'Supporter tees', alt: 'Purple T-shirt printed with Vermont FC' },
  { image: 'print-worn-singlet.jpg', title: 'Left chest logos', alt: 'Person wearing a black singlet with a small chest logo' },
  { image: 'print-crew-tee.jpg', title: 'Birthday and event tees', alt: 'Navy T-shirt with a bright birthday crew print' },
];

type Status = 'editing' | 'sending' | 'sent' | 'email-instead' | 'failed';

export function PrintingPage() {
  const [garment, setGarment] = useState<Garment>('tee');
  const [colour, setColour] = useState(() => matchColour(garments[0]!, 'Black'));
  const [position, setPosition] = useState<Position>('Centre front');
  const [logo, setLogo] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [logoError, setLogoError] = useState('');
  const [status, setStatus] = useState<Status>('editing');
  const [mailto, setMailto] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const item = garments.find(choice => choice.id === garment)!;

  useEffect(() => {
    if (!logo || !/\.(png|jpe?g|webp|svg)$/i.test(logo.name)) { setPreview(''); return; }
    const url = URL.createObjectURL(logo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [logo]);
  useEffect(() => { if (status === 'sent' || status === 'email-instead') result.current?.focus(); }, [status]);

  const chooseLogo = (file: File | undefined) => {
    if (!file) return;
    if (!LOGO_TYPES.split(',').some(type => file.name.toLowerCase().endsWith(type))) { setLogoError('Please choose a PNG, JPG, SVG, PDF, AI or EPS file.'); return; }
    if (file.size > MAX_LOGO_MB * 1024 * 1024) { setLogoError(`That file is over ${MAX_LOGO_MB} MB. Choose a smaller one, or send the enquiry without it and email the file to Michael.`); return; }
    setLogoError('');
    setLogo(file);
  };
  const removeLogo = () => { setLogo(null); setLogoError(''); };
  const goToForm = () => document.getElementById('print-form')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const chooseGarment = (choice: Garment) => { setGarment(choice); setColour(matchColour(garments.find(style => style.id === choice)!, colour.name)); };
  const pick = (choice: Garment) => { chooseGarment(choice); goToForm(); };

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'sending' || !event.currentTarget.reportValidity()) return;
    const body = new FormData(event.currentTarget);
    if (logo) body.set('logo', logo);
    const details = { garment: `${item.name} (AS Colour ${item.style} ${item.code})`, colour: colour.name, position: garment === 'cap' ? 'Front of cap' : position };
    for (const [name, value] of Object.entries(details)) body.set(name, value);
    const text = (name: string) => String(body.get(name) ?? '').trim();
    setMailto(`mailto:${contacts.teamwear.email}?subject=${encodeURIComponent(`Printing enquiry from ${text('team') || text('name')}`)}&body=${encodeURIComponent([
      'Hi Michael,', '', 'I’d like a price for printing.', '',
      `Garment: ${details.garment}`, `Colour: ${details.colour}`, `Print position: ${details.position}`,
      ...(text('style') ? [`AS Colour style: ${text('style')}`] : []), ...(text('qty') ? [`Quantity: ${text('qty')}`] : []), ...(text('date') ? [`Needed by: ${text('date')}`] : []),
      '', text('message'), '', 'Thank you,', text('name'), text('team'), text('phone'),
    ].join('\n').replace(/\n{3,}/g, '\n\n'))}`);
    setStatus('sending');
    try {
      const answer = await (await fetch('/api/print', { method: 'POST', body })).json() as { sent?: boolean; error?: string };
      setStatus(answer.sent ? 'sent' : answer.error === 'email-off' ? 'email-instead' : 'failed');
    } catch {
      setStatus('failed');
    }
  };
  const done = status === 'sent' || status === 'email-instead';

  return <div className="print-page">
    <header className="print-hero">
      <img src={asset('assets/print-lakers-tees.jpg')} alt="Lakers Basketball T-shirts in blue, grey and black, fresh off the press" fetchPriority="high" />
      <div className="container print-hero-copy">
        <span className="eyebrow">IN-HOUSE PRINTING</span>
        <h1>Your logo.<br />Our print.<br /><span>1–2 weeks.</span></h1>
        <p>Tees, singlets, hoodies and more, printed by our team in Mitcham for clubs, schools, businesses and events.</p>
        <div className="print-actions"><button type="button" className="btn btn-primary" onClick={goToForm}><Upload size={18} aria-hidden="true" />Send us your logo</button><a className="btn btn-glass" href={phoneLink}><Phone size={17} aria-hidden="true" />Call {contacts.phone}</a></div>
      </div>
    </header>

    <div className="print-points"><ul className="container">
      <li><MapPin size={25} aria-hidden="true" /><span><strong>Printed here in Melbourne</strong><small>By our own team in Mitcham</small></span></li>
      <li><CalendarClock size={25} aria-hidden="true" /><span><strong>1–2 week turnaround</strong><small>Tell us your date and we’ll confirm it</small></span></li>
      <li><BadgeCheck size={25} aria-hidden="true" /><span><strong>Full-colour prints</strong><small>Vibrant, durable and long-lasting</small></span></li>
      <li><Shirt size={25} aria-hidden="true" /><span><strong>On AS Colour garments</strong><small>Tees, singlets, hoodies and more</small></span></li>
    </ul></div>

    <section className="section print-garments" aria-labelledby="print-garments-title"><div className="container">
      <div className="section-heading"><div><span className="eyebrow">WHAT CAN WE PRINT ON?</span><h2 className="section-title" id="print-garments-title">Pick your garment.</h2></div><div className="heading-aside"><p>We print on AS Colour. Choose a type here, or find a style you like on their site and tell us its name.</p><a className="text-link" href="https://www.ascolour.com.au/" target="_blank" rel="noopener noreferrer">Browse AS Colour styles<ExternalLink size={16} aria-hidden="true" /></a></div></div>
      <ul className="print-garment-grid">{garments.map(choice => <li key={choice.id}><button type="button" onClick={() => pick(choice.id)}>
        <span className="print-garment-art"><img src={asset(getProduct(garmentProducts[choice.id])?.image ?? garmentPhoto(matchColour(choice, 'Black')))} alt="" loading="lazy" /></span>
        <strong>{choice.plural}</strong><small>{choice.note}</small><span className="print-garment-go">Add your logo</span>
      </button></li>)}</ul>
    </div></section>

    <section className="print-work" aria-labelledby="print-work-title"><div className="container">
      <div className="section-heading"><div><span className="eyebrow">FRESH OFF OUR PRESS</span><h2 className="section-title" id="print-work-title">Printed by us.</h2></div></div>
      <ul className="print-work-grid">{work.map(photo => <li key={photo.image} className={photo.wide ? 'is-wide' : undefined}><img src={asset(`assets/${photo.image}`)} alt={photo.alt} loading="lazy" /><span>{photo.title}</span></li>)}</ul>
    </div></section>

    <section className="section print-enquiry" id="print-form" aria-labelledby="print-form-title"><div className="container print-designer">
      <div className="print-stage">
        <GarmentPreview garment={garment} colour={colour} position={position} logo={preview || undefined} label={`${colour.name} AS Colour ${item.style}${position === 'Full back' && garment !== 'cap' ? ', back view' : ''}${preview ? ', with your logo' : ''}`} />
        <strong>AS Colour {item.style} {item.code}, {colour.name.toLowerCase()}</strong>
        <p>{logo && !preview ? `${logo.name} is attached. This file type can’t be shown here, but we can still use it.` : 'A guide only. We’ll confirm the print size with you.'}</p>
        <details className="print-sizes"><summary>Size guide</summary>
          <div tabIndex={0} role="region" aria-label={`${item.name} sizes`}><table>
            <thead><tr><th scope="col">cm</th>{item.chart.sizes.map(size => <th scope="col" key={size}>{size}</th>)}</tr></thead>
            <tbody>{item.chart.rows.map(([label, ...values]) => <tr key={label}><th scope="row">{label}</th>{values.map((value, index) => <td key={index}>{value}</td>)}</tr>)}</tbody>
          </table></div>
          <p>Measured lying flat. Can vary by {item.chart.tolerance} cm. <a href={item.url} target="_blank" rel="noopener noreferrer">See it on AS Colour</a></p>
        </details>
      </div>

      <div>
        {done && <div className="print-result" ref={result} tabIndex={-1} role="status">
          <span className="print-result-icon">{status === 'sent' ? <Check size={30} aria-hidden="true" /> : <Mail size={28} aria-hidden="true" />}</span>
          {status === 'sent' ? <><h2>Thanks, we’ve got it.</h2><p>Michael will reply with a price. Need it in a hurry? Call {contacts.phone}.</p><button type="button" className="btn btn-dark" onClick={() => { removeLogo(); form.current?.reset(); setStatus('editing'); }}>Send another</button></>
            : <><h2>One last step.</h2><p>Your details are ready in an email to Michael. Open it{logo && <>, <strong>attach your logo ({logo.name})</strong></>} and press send.</p><div className="print-actions"><a className="btn btn-primary" href={mailto}><Mail size={18} aria-hidden="true" />Open the email</a><button type="button" className="btn btn-outline" onClick={() => setStatus('editing')}>Edit details</button></div><p className="print-note">Nothing has been sent yet.</p></>}
        </div>}

        {/* Hidden rather than removed, so "Edit details" keeps what was typed. */}
        <form className="print-form" ref={form} onSubmit={send} hidden={done}>
          <div><span className="eyebrow">SEND US YOUR LOGO</span><h2 id="print-form-title">See it. Send it.</h2></div>

          <fieldset><legend>Garment</legend><div className="print-choices">{garments.map(choice => <button type="button" key={choice.id} aria-pressed={garment === choice.id} onClick={() => chooseGarment(choice.id)}>{choice.name}</button>)}</div></fieldset>
          <fieldset><legend>Colour: {colour.name}</legend><div className="print-swatches">{item.colours.map(choice => <button type="button" key={choice.name} aria-pressed={colour.name === choice.name} aria-label={choice.name} title={choice.name} style={{ background: choice.value }} onClick={() => setColour(choice)} />)}</div></fieldset>
          {garment !== 'cap' && <fieldset><legend>Where should it go?</legend><div className="print-choices">{positions.map(choice => <button type="button" key={choice} aria-pressed={position === choice} onClick={() => setPosition(choice)}>{choice}</button>)}</div></fieldset>}

          <div className="print-upload">
            {logo ? <div className="print-file"><Check size={20} aria-hidden="true" /><span><strong>{logo.name}</strong><small>Logo attached</small></span><button type="button" onClick={removeLogo} aria-label="Remove logo"><X size={19} /></button></div>
              : <label onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); chooseLogo(event.dataTransfer.files[0]); }}><Upload size={26} aria-hidden="true" /><span><strong>Attach your logo</strong><small>PNG, JPG, SVG, PDF, AI or EPS, up to {MAX_LOGO_MB} MB. A PNG with a clear background looks best here.</small></span><input type="file" accept={LOGO_TYPES} onChange={event => chooseLogo(event.target.files?.[0])} /></label>}
            {logoError && <p className="print-error" role="alert"><CircleAlert size={17} aria-hidden="true" />{logoError}</p>}
          </div>

          <div className="print-fields">
            <label>Your name *<input name="name" autoComplete="name" maxLength={150} pattern=".*\S.*" title="Enter your name" required /></label>
            <label>Club, school or business<input name="team" autoComplete="organization" maxLength={150} /></label>
            <label>Email *<input name="email" type="email" autoComplete="email" maxLength={150} required /></label>
            <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength={30} /></label>
            <label>How many?<input name="qty" type="number" min={1} max={100000} step={1} inputMode="numeric" /></label>
            <label>Needed by<input name="date" type="date" /></label>
            <label className="is-wide">Prefer a different AS Colour style?<input name="style" maxLength={150} placeholder="Style name or number" /></label>
            <label className="is-wide">Anything else?<textarea name="message" rows={3} maxLength={3000} placeholder="Sizes, names and numbers, a second print position…" /></label>
            <input className="print-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          </div>

          {status === 'failed' && <p className="print-error" role="alert"><CircleAlert size={17} aria-hidden="true" /><span>That didn’t send. Please try again, call {contacts.phone}, or <a href={mailto}>email Michael</a> with your logo attached.</span></p>}
          <div className="print-actions"><button type="submit" className="btn btn-primary" disabled={status === 'sending'}>{status === 'sending' && <LoaderCircle className="print-spinner" size={18} aria-hidden="true" />}{status === 'sending' ? 'Sending…' : 'Get my price'}</button><a className="btn btn-outline" href={phoneLink}><Phone size={17} aria-hidden="true" />Contact us now</a></div>
        </form>
      </div>
    </div></section>
  </div>;
}

export default PrintingPage;
