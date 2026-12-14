import { FileText, Mail, MapPin, Phone } from 'lucide-react';
import { contacts } from '../data/catalog';
import '../styles/clubs.css';

export const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contacts.address)}`;
export const PHONE_URL = `tel:${contacts.phone.replace(/[^\d+]/g, '')}`;

const actions = [
  { label: 'Contact us now', detail: 'Meet the team', href: '#contact', Icon: Mail },
  { label: 'Quotes', detail: 'Teamwear and equipment', href: '#quote', Icon: FileText },
  { label: 'Call us now', detail: contacts.phone, href: PHONE_URL, Icon: Phone },
  { label: 'Location', detail: '10 Redland Drive, Mitcham', href: MAP_URL, Icon: MapPin, external: true },
];

/** The four ways to reach ICON, shown at the bottom of every page. */
export function ContactStrip() {
  return <ul className="contact-strip" aria-label="Get in touch">{actions.map(({ label, detail, href, Icon, external }) => <li key={label}>
    <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}><Icon size={30} strokeWidth={1.6} aria-hidden="true" /><span><strong>{label}</strong><small>{detail}</small></span></a>
  </li>)}</ul>;
}
