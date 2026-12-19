import { Boxes, Mail, MapPin, Phone, Shirt } from 'lucide-react';
import { Reveal } from '../components/Motion';
import { contacts } from '../data/catalog';
import { asset } from '../lib/catalog';

const telephone = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

export function ContactPage() {
  const people = [
    {
      contact: contacts.teamwear,
      label: 'Teamwear & club stores',
      title: 'Owner & CEO',
      description: 'Your contact for custom uniforms, club collections and bringing your whole team’s kit together.',
      Icon: Shirt,
      type: 'teamwear',
      action: 'Talk about teamwear',
    },
    {
      contact: contacts.equipment,
      label: 'Head of equipment',
      title: 'Store Manager & Key Account Manager',
      description: 'From footballs and coaches boards to your next season’s equipment list. Andy will help you get started.',
      Icon: Boxes,
      type: 'equipment',
      action: 'Talk about equipment',
    },
  ];

  return (
    <div className="info-page contact-page">
      <header className="info-page-intro">
        <div className="container">
          <nav className="info-breadcrumb" aria-label="Breadcrumb">
            <a href="#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">Contact</span>
          </nav>
          <Reveal>
            <span className="eyebrow">REAL PEOPLE. RIGHT HERE IN MELBOURNE.</span>
            <div className="info-intro-row">
              <h1 className="info-title">We’re on<br /><span>your team.</span></h1>
              <div className="info-intro-copy">
                <p>Need the right equipment or a new look for your club? Start a conversation with the people who can help.</p>
                <span className="info-location"><MapPin size={17} aria-hidden="true" /> Mitcham, Victoria</span>
              </div>
            </div>
          </Reveal>
        </div>
      </header>

      <section className="section info-contact-section" aria-label="Contact the ICON team">
        <div className="container info-contact-grid">
          {people.map(({ contact, label, title, description, Icon, type, action }, index) => (
            <Reveal key={type} delay={index * 80}>
              <article className={`info-contact-card ${index === 1 ? 'info-contact-card-dark' : ''}`}>
                <div className="info-card-top"><span className="eyebrow">{label}</span><Icon size={31} strokeWidth={1.5} aria-hidden="true" /></div>
                <h2>{contact.name}</h2>
                <span className="info-contact-title">{title}</span>
                <p>{description}</p>
                <div className="info-contact-links">
                  <a href={`mailto:${contact.email}`}><Mail size={19} aria-hidden="true" /><span>{contact.email}</span></a>
                  {contact.otherEmail && <a href={`mailto:${contact.otherEmail}`}><Mail size={19} aria-hidden="true" /><span>{contact.otherEmail}</span></a>}
                  <a href={telephone(contact.phone)}><Phone size={19} aria-hidden="true" /><span>{contact.phone}<small>Mobile</small></span></a>
                  <a href={telephone(contacts.phone)}><Phone size={19} aria-hidden="true" /><span>{contacts.phone}<small>Store</small></span></a>
                </div>
                <a className={`btn ${index === 1 ? 'btn-primary' : 'btn-dark'}`} href={`#quote?type=${type}`}>{action}</a>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="container">
          <h2 className="info-team-title">More of the team</h2>
          <ul className="info-team">{contacts.team.map(person => <li key={person.name}>
            <h3>{person.name}</h3>
            {person.title && <p>{person.title}</p>}
            <a href={telephone(person.phone)}><Phone size={17} aria-hidden="true" />{person.phone}</a>
            {person.email && <a href={`mailto:${person.email}`}><Mail size={17} aria-hidden="true" /><span>{person.email}</span></a>}
          </li>)}</ul>
        </div>
      </section>

      <section className="section info-showroom-section">
        <div className="container">
          <Reveal>
            <div className="info-showroom">
              <div className="info-showroom-copy">
                <span className="eyebrow">YOUR LOCAL SPORTS PARTNER</span>
                <h2 className="section-title">Come say hello.</h2>
                <div className="info-address"><MapPin size={22} aria-hidden="true" /><div><strong>ICON Sports Melbourne</strong><address>{contacts.address}</address></div></div>
                <p>Call our team to arrange a showroom visit or collection. We’ll help you find what your club needs.</p>
                <div className="info-actions">
                  <a className="btn btn-dark" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contacts.address)}`} target="_blank" rel="noopener noreferrer">Get directions</a>
                  <a className="btn btn-outline" href={telephone(contacts.phone)}>Call the showroom</a>
                </div>
              </div>
              <div className="info-showroom-image"><img src={asset('assets/club-banner.jpg')} alt="A sports team coming together in a stadium huddle" loading="lazy" /></div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}

export default ContactPage;
