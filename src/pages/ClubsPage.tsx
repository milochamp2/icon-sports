import { useState } from 'react';
import { ChevronRight, ExternalLink, Search, Shirt, X } from 'lucide-react';
import type { CSSProperties } from 'react';
import { clubs, products } from '../data/catalog';
import { asset } from '../lib/catalog';
import type { Club } from '../types';
import '../styles/catalog.css';
import '../styles/clubs.css';

const groups = [
  { id: 'football', title: 'Football clubs', includes: (club: Club) => club.sport === 'afl' },
  { id: 'cricket', title: 'Cricket and rugby clubs', includes: (club: Club) => club.sport !== 'afl' },
];

function ClubCard({ club }: { club: Club }) {
  const external = Boolean(club.previewUnavailable);
  const count = products.filter(product => product.club === club.id).length;
  return <li><a className="club-card" style={{ '--club-color': club.color } as CSSProperties} href={external ? club.source : `#club/${club.id}`} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
    <span className="club-card-crest"><img src={asset(club.logo)} alt="" loading="lazy" /></span>
    <strong>{club.shortName}</strong>
    <small>{external ? 'Opens the current ICON store' : `${count} products`}</small>
    <span className="club-card-action">Shop now{external ? <ExternalLink size={15} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}</span>
  </a></li>;
}

export function ClubsPage() {
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = clubs.filter(club => words.every(word => club.name.toLowerCase().includes(word)));
  const shown = groups.map(group => ({ ...group, clubs: matches.filter(group.includes) })).filter(group => group.clubs.length > 0);

  return <div className="clubs-page">
    <header className="clubs-banner">
      <img src={asset('assets/club-banner.jpg')} alt="" />
      <h1>Club shops</h1>
      <label className="clubs-search"><Search size={20} aria-hidden="true" /><span className="catalog-sr-only">Search club names</span><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find your club" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear club search"><X size={18} /></button>}</label>
    </header>

    <div className="container clubs-groups">
      <p className="catalog-sr-only" role="status">{matches.length} {matches.length === 1 ? 'club' : 'clubs'} found</p>
      {shown.map(group => <section key={group.id} aria-labelledby={`clubs-${group.id}`}>
        <h2 className="shop-rule" id={`clubs-${group.id}`}>{group.title}</h2>
        <ul className="clubs-grid">{group.clubs.map(club => <ClubCard club={club} key={club.id} />)}</ul>
      </section>)}
      {shown.length === 0 && <div className="clubs-none"><h2>No club found</h2><p>Try a shorter name, or ask us about your club’s shop.</p><div><button type="button" className="btn btn-outline" onClick={() => setQuery('')}>Show all clubs</button><a href="#quote?type=club" className="btn btn-dark">Ask about your club</a></div></div>}
    </div>

    <section className="clubs-own-store"><div className="container clubs-own-store-inner"><div className="clubs-own-store-icon"><Shirt size={38} strokeWidth={1.4} /></div><div><h2>Want a shop for your club?</h2><p>We design the kit, set up your online shop and handle the orders.</p></div><a href="#quote?type=club" className="btn btn-primary">Create your club shop</a></div></section>
  </div>;
}

export default ClubsPage;
