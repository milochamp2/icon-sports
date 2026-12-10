import { useMemo, useState } from 'react';
import { ExternalLink, Search, Shirt, X } from 'lucide-react';
import { clubs, products } from '../data/catalog';
import { asset, getSport } from '../lib/catalog';
import type { Club } from '../types';
import '../styles/catalog.css';

function ClubCard({ club }: { club: Club }) {
  const isExternal = Boolean(club.previewUnavailable);
  const count = products.filter((product) => product.club === club.id).length;
  return (
    <article className={`clubs-directory-card${isExternal ? '' : ' is-preview'}`} style={{ borderTopColor: club.color }}>
      <div className="clubs-card-art"><img src={asset(club.logo)} alt={`${club.name} crest`} loading="lazy" /><span className="clubs-card-label">{isExternal ? 'CURRENT ICON STORE' : 'EXPLORE THE PREVIEW'}</span></div>
      <div className="clubs-card-content"><span className="eyebrow">{getSport(club.sport)?.name || club.sport}</span><h2>{club.shortName}</h2><p>{isExternal ? 'Visit your club’s existing ICON store for its current range and ordering details.' : `Your club colours, all in one place. Explore ${count} teamwear and supporter favourites.`}</p>
        <a href={isExternal ? club.source : `#club/${club.id}`} className={`btn ${isExternal ? 'btn-outline' : 'btn-dark'}`} target={isExternal ? '_blank' : undefined} rel={isExternal ? 'noopener noreferrer' : undefined}>{isExternal ? 'Visit current club shop' : 'Shop the club collection'}{isExternal && <ExternalLink size={15} aria-hidden="true" />}</a>
        {isExternal && <span className="clubs-external-note">Opens the original ICON website</span>}
      </div>
    </article>
  );
}

export function ClubsPage() {
  const [query, setQuery] = useState('');
  const [sport, setSport] = useState('all');
  const availableSports = [...new Set(clubs.map((club) => club.sport))];
  const results = useMemo(() => clubs.filter((club) => `${club.name} ${club.shortName}`.toLowerCase().includes(query.trim().toLowerCase()) && (sport === 'all' || club.sport === sport)), [query, sport]);
  const previewClubs = clubs.filter((club) => !club.previewUnavailable).slice(0,2);

  return (
    <div className="clubs-page">
      <section className="clubs-directory-head"><div className="container"><nav className="catalog-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">Club shops</span></nav><div className="clubs-heading-grid"><div><span className="eyebrow">WEAR IT WITH PRIDE</span><h1>Your club.<br /><span>Your colours.</span></h1><p>One place for the kit that brings your team together. Find your club, choose your gear and make it yours.</p></div><div className="clubs-hero-crests" aria-hidden="true">{previewClubs.map((club) => <div key={club.id} style={{ borderBottomColor: club.color }}><img src={asset(club.logo)} alt="" /></div>)}</div></div></div></section>

      <section className="catalog-section container">
        <div className="clubs-search-panel"><label className="catalog-inline-search"><Search size={21} aria-hidden="true" /><span className="catalog-sr-only">Search club names</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find your club by name" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear club search"><X size={18} /></button>}</label><label className="clubs-sport-select"><span className="catalog-sr-only">Filter clubs by sport</span><select value={sport} onChange={(event) => setSport(event.target.value)}><option value="all">All sports</option>{availableSports.map((id) => <option key={id} value={id}>{getSport(id)?.name || id}</option>)}</select></label></div>
        <div className="catalog-section-heading clubs-results-heading"><div><span className="eyebrow">FIND YOUR TEAM</span><h2 className="section-title">The club shop.</h2></div><p role="status" aria-live="polite">{results.length} {results.length === 1 ? 'club' : 'clubs'} found</p></div>
        {results.length > 0 ? <div className="clubs-directory-grid">{results.map((club) => <ClubCard club={club} key={club.id} />)}</div> : <div className="catalog-empty"><Search size={32} /><h2>Let’s find your team.</h2><p>Try a shorter club name or a different sport. Our Melbourne team can help you find your store.</p><div className="catalog-hero-actions"><button type="button" className="btn btn-outline" onClick={() => { setQuery(''); setSport('all'); }}>Show all clubs</button><a href="#quote?type=club" className="btn btn-dark">Ask about your club</a></div></div>}
      </section>

      <section className="clubs-own-store"><div className="container clubs-own-store-inner"><div className="clubs-own-store-icon"><Shirt size={38} strokeWidth={1.4} /></div><div><span className="eyebrow">YOUR CLUB DESERVES ITS OWN SPACE</span><h2>Great kit. Easy ordering.</h2><p>Bring your teamwear together in a club store made for your colours, your members and your next season.</p></div><a href="#quote?type=club" className="btn btn-primary">Create your club shop</a></div></section>
    </div>
  );
}

export default ClubsPage;
