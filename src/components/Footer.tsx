import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { contacts } from '../data/catalog';
import { asset } from '../lib/catalog';
import { useAuth } from '../context/AuthContext';
import { ContactStrip, MAP_URL, PHONE_URL } from './ContactStrip';
import { SocialLinks } from './SocialLinks';
import '../styles/account.css';

export function Footer({ onInfo }: { onInfo: (topic: 'delivery' | 'sizing' | 'preview') => void }) {
  const { customer } = useAuth();
  return <footer className="site-footer-v2">
    <ContactStrip />
    <div className="container">
      <div className="sf-grid">
        <div className="sf-brand">
          <a href="#home" aria-label="ICON Sports Melbourne home"><img src={asset('assets/icon-logo.png')} alt="ICON Sports" width="150" height="48" /></a>
          <p>Sports equipment, custom teamwear and club shops. From our Melbourne team to yours.</p>
          <span className="sf-follow">Follow the team</span>
          <SocialLinks />
        </div>
        <nav aria-label="Shop">
          <h3>Shop</h3>
          <a href="#equipment">Sports equipment</a><a href="#equipment/afl">AFL essentials</a><a href="#clubs">Club shops</a><a href="#schools">School shops</a><a href="#teamwear">Custom teamwear</a><a href="#printing">In-house printing</a><a href="#quote">Request a quote</a>
        </nav>
        <nav aria-label="Information">
          <h3>Information</h3>
          <a href="#contact">Contact our team</a><button type="button" onClick={() => onInfo('delivery')}>Delivery & collection</button><button type="button" onClick={() => onInfo('sizing')}>Sizing & personalisation</button><button type="button" onClick={() => onInfo('preview')}>About this storefront</button>
          {customer ? <a href="#checkout">Checkout</a> : <a href="#login">Log in or register</a>}
        </nav>
        <address className="sf-store">
          <h3>Store information</h3>
          <a href={MAP_URL} target="_blank" rel="noreferrer"><MapPin size={16} /><span>10 Redland Drive<br />Mitcham VIC 3132<small>Get directions <ArrowUpRight size={12} /></small></span></a>
          <a href={PHONE_URL}><Phone size={16} /><span>{contacts.phone}</span></a>
          <a href={`mailto:${contacts.teamwear.email}`}><Mail size={16} /><span>{contacts.teamwear.email}<small>Teamwear & club shops</small></span></a>
          <a href={`mailto:${contacts.equipment.email}`}><Mail size={16} /><span>{contacts.equipment.email}<small>Equipment</small></span></a>
        </address>
      </div>

      <div className="sf-bottom">
        <span>© {new Date().getFullYear()} ICON Sports Melbourne. All rights reserved.</span>
        <span className="sf-gst">Prices in AUD, including GST</span>
        <div className="sf-payments" aria-label="Ways to pay"><span>VISA</span><span>Mastercard</span><span>Amex</span><span>Apple Pay</span><span>School account</span></div>
      </div>
    </div>
  </footer>;
}
