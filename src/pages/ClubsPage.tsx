import { useState } from 'react';
import { Building2, ChevronRight, ExternalLink, FileText, Search, Shirt, Truck, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { clubs, products } from '../data/catalog';
import { clubSports } from '../data/club-sports';
import { sections, zoomFor } from '../data/sections';
import { isSchool } from '../data/shops';
import { asset, equipmentFor } from '../lib/catalog';
import { TileRow } from '../components/TileRow';
import type { Club } from '../types';
import '../styles/shop.css';
import '../styles/catalog.css';
import '../styles/clubs.css';

type Kind = 'clubs' | 'schools';

const directories = {
  clubs: {
    title: 'Club shops', find: 'Find your club', noun: 'club',
    includes: (club: Club) => !isSchool(club),
    groups: clubSports.map(section => ({ id: section.id, title: `${section.name} clubs`, includes: (club: Club) => club.sport === section.sport })),
  },
  schools: {
    title: 'School shops', find: 'Find your school', noun: 'school',
    includes: isSchool,
    groups: [
      { id: 'primary', title: 'Primary schools', includes: (club: Club) => /primary/i.test(club.type ?? '') },
      { id: 'secondary', title: 'Secondary schools and colleges', includes: (club: Club) => !/primary/i.test(club.type ?? '') },
    ],
  },
};

const schoolBanner = ['assets/category-athletics.jpg', 'assets/teamwear-netball-uniforms-worn-on-court.jpg', 'assets/category-basketball.jpg', 'assets/category-cricket.jpg', 'assets/category-soccer.png'];

function ClubCard({ club }: { club: Club }) {
  const external = Boolean(club.previewUnavailable);
  const count = products.filter(product => product.club === club.id).length;
  return <li><a className="club-card" style={{ '--club-color': club.color } as CSSProperties} href={external ? club.source : `#club/${club.id}`} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
    <span className="club-card-crest"><img src={asset(club.logo)} alt="" loading="lazy" /></span>
    <strong>{club.shortName}</strong>
    <small>{external ? 'Opens the current ICON store' : `${count} ${count === 1 ? 'product' : 'products'}`}</small>
    <span className="club-card-action">Shop now{external ? <ExternalLink size={15} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}</span>
  </a></li>;
}

/** Sports equipment for schools: what Andy's team supplies. */
function SchoolEquipment() {
  const count = equipmentFor().length;
  return <section className="schools-equipment" aria-labelledby="schools-equipment-title"><div className="container">
    <div className="schools-equipment-copy">
      <span className="eyebrow">SPORTS EQUIPMENT FOR SCHOOLS</span>
      <h2 id="schools-equipment-title">Everything for PE, sport and play.</h2>
      <p>{count} products for the classroom, the oval and the gym. Order online and charge it to your school account, or send us your list for a quote.</p>
      <div className="schools-equipment-actions"><a href="#equipment" className="btn btn-primary">Shop equipment</a><a href="#quote?type=school" className="btn btn-outline-light">Get a school quote</a></div>
    </div>
    <ul className="schools-equipment-sections">{sections.map(section => <li key={section.id}><a href={section.href}><img src={asset(section.banner[0])} alt="" loading="lazy" /><span>{section.name}<ChevronRight size={18} aria-hidden="true" /></span></a></li>)}</ul>
    <ul className="schools-equipment-points">
      <li><Building2 size={26} aria-hidden="true" /><span><strong>Charge to your school account</strong><small>Purchase order or invoice</small></span></li>
      <li><FileText size={26} aria-hidden="true" /><span><strong>Quotes for bulk orders</strong><small>Andy prices your full list</small></span></li>
      <li><Truck size={26} aria-hidden="true" /><span><strong>Delivered or collected</strong><small>From our Mitcham showroom</small></span></li>
    </ul>
  </div></section>;
}

const sportTiles = clubSports.map(section => ({ name: section.name, href: section.href, image: section.image, scene: true, zoom: zoomFor(section.image) }));

/** Every club shop in sport sections, or just one sport (#clubs/basketball). */
export function ClubsPage({ kind = 'clubs', sport }: { kind?: Kind; sport?: string }) {
  const section = kind === 'clubs' ? clubSports.find(item => item.id === sport) : undefined;
  const directory = directories[kind];
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = clubs.filter(club => directory.includes(club) && (!section || club.sport === section.sport) && words.every(word => club.name.toLowerCase().includes(word)));
  const shown = directory.groups.map(group => ({ ...group, clubs: matches.filter(group.includes) })).filter(group => group.clubs.length > 0);
  const noun = directory.noun;

  return <div className="clubs-page">
    <header className={`clubs-banner${kind === 'schools' ? ' is-strip' : ''}`}>
      {kind === 'schools' ? <div className="clubs-banner-strip" aria-hidden="true">{schoolBanner.map(image => <img key={image} src={asset(image)} alt="" />)}</div> : <img src={asset('assets/club-banner.jpg')} alt="" />}
      <h1>{section ? `${section.name} clubs` : directory.title}</h1>
      <label className="clubs-search"><Search size={20} aria-hidden="true" /><span className="catalog-sr-only">Search {noun} names</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={directory.find} />{query && <button type="button" onClick={() => setQuery('')} aria-label={`Clear ${noun} search`}><X size={18} /></button>}</label>
    </header>

    {kind === 'clubs' && <div className="container clubs-sports">
      {section ? <nav aria-label="Club sports"><a href="#clubs">All club shops</a>{clubSports.map(item => <a key={item.id} href={item.href} aria-current={item.id === section.id ? 'page' : undefined}>{item.name}</a>)}</nav>
        : words.length === 0 && <><h2 className="shop-rule">Shop by sport</h2><TileRow tiles={sportTiles} label="sports" /></>}
    </div>}

    <div className="container clubs-groups">
      <p className="catalog-sr-only" role="status">{matches.length} {matches.length === 1 ? noun : noun + 's'} found</p>
      {shown.map(group => <section key={group.id} aria-labelledby={`clubs-${group.id}`}>
        <h2 className={section ? 'catalog-sr-only' : 'shop-rule'} id={`clubs-${group.id}`}>{group.title}</h2>
        <ul className="clubs-grid">{group.clubs.map(club => <ClubCard club={club} key={club.id} />)}</ul>
      </section>)}
      {shown.length === 0 && <div className="clubs-none"><h2>No {noun} found</h2><p>Try a shorter name, or ask us about your {noun}’s shop.</p><div><button type="button" className="btn btn-outline" onClick={() => setQuery('')}>Show all {noun}s</button><a href={`#quote?type=${kind === 'schools' ? 'school' : 'club'}`} className="btn btn-dark">Ask about your {noun}</a></div></div>}
    </div>

    {section?.equipment && <div className="container"><div className="clubs-equipment-link"><p>Need balls, training gear or match-day equipment?</p><a href={`#equipment/${section.equipment}`} className="btn btn-dark">Shop {section.name.toLowerCase()} equipment</a></div></div>}

    {kind === 'schools' && <SchoolEquipment />}

    <section className="clubs-own-store"><div className="container clubs-own-store-inner"><div className="clubs-own-store-icon"><Shirt size={38} strokeWidth={1.4} /></div><div><h2>Want a shop for your {noun}?</h2><p>{kind === 'schools' ? 'We supply the uniforms and staff wear, set up your online shop and handle the orders.' : 'We design the kit, set up your online shop and handle the orders.'}</p></div><a href={`#quote?type=${kind === 'schools' ? 'school' : 'club'}`} className="btn btn-primary">Create your {noun} shop</a></div></section>
  </div>;
}

export default ClubsPage;
