import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ShoppingBag, ChevronDown, ExternalLink, Mail, Ruler, Search, SlidersHorizontal, Store, Truck, X } from 'lucide-react';
import { products } from '../data/catalog';
import { asset, getClub, money } from '../lib/catalog';
import { clubSportOf } from '../data/club-sports';
import { isSchool } from '../data/shops';
import type { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import '../styles/catalog.css';

export interface ClubPageProps { clubId: string; onSelect: (product: Product) => void }
type CollectionFilter = 'all' | 'training' | 'playing' | 'off-field' | 'juniors' | 'students' | 'staff';
type SortOrder = 'featured' | 'price-low' | 'price-high' | 'name';

function matchesCollection(product: Product, filter: CollectionFilter, clubId: string) {
  if (filter === 'staff') return /\bstaff\b/i.test(product.name);
  if (filter === 'students') return !/\bstaff\b/i.test(product.name);
  if (filter === 'training') return /training|warm.?up|singlet|running/i.test(product.name);
  if (filter === 'playing') return /playing|jersey|one day|two day|rugby socks|reversible vest|baggy|floppy|game day|match day|footy|replica|basketball (singlet|shorts)|dress|rangers top|club singlet/i.test(product.name);
  if (filter === 'off-field') return /hood|crew|jacket|puffer|polo|cap|hat|bag|backpack|tee|t-shirt|beanie|scarf|towel|softshell|pants|zip|vest/i.test(product.name);
  if (filter === 'juniors') return /junior/i.test(product.name) || (clubId !== 'east-ringwood' && product.options.some((option) => option.values.some((value) => /kids|junior|youth/i.test(value))));
  return true;
}

export function ClubPage({ clubId, onSelect }: ClubPageProps) {
  const club = getClub(clubId);
  const [filter, setFilter] = useState<CollectionFilter>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOrder>('featured');
  const guideRef = useRef<HTMLDetailsElement>(null);
  const clubProducts = useMemo(() => products.filter((product) => product.club === clubId), [clubId]);
  useEffect(() => { setFilter('all'); setQuery(''); setSort('featured'); }, [clubId]);
  const collection = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const result = clubProducts.filter((product) => matchesCollection(product, filter, clubId) && words.every((word) => product.name.toLowerCase().includes(word)));
    if (sort === 'price-low') result.sort((a,b) => a.price-b.price);
    if (sort === 'price-high') result.sort((a,b) => b.price-a.price);
    if (sort === 'name') result.sort((a,b) => a.name.localeCompare(b.name));
    return result;
  }, [clubProducts, clubId, filter, query, sort]);

  if (!club) return <section className="catalog-section container"><div className="catalog-empty"><ShirtFallback /><h1>Let’s find your club.</h1><p>That club collection could not be found. Explore the directory to get back to your team.</p><a href="#clubs" className="btn btn-dark">Browse club shops</a></div></section>;
  if (club.previewUnavailable) return <section className="catalog-section container"><nav className="catalog-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#clubs">Club shops</a><span aria-hidden="true">/</span><span aria-current="page">{club.shortName}</span></nav><div className="catalog-empty"><img className="club-external-crest" src={asset(club.logo)} alt={`${club.name} crest`} /><h1>{club.name}</h1><p>This club’s current collection is on the original ICON store. Visit it for product and ordering information.</p><a href={club.source} className="btn btn-dark" target="_blank" rel="noopener noreferrer">Visit current club shop <ExternalLink size={16} /></a></div></section>;

  const pick = (...patterns: RegExp[]) => patterns.map((pattern) => clubProducts.find((product) => pattern.test(product.name))).find(Boolean);
  const heroMain = (clubId === 'east-ringwood' ? pick(/training singlet/i) : pick(/hoodie/i, /jacket/i, /jumper/i, /polo/i)) ?? clubProducts[0];
  const heroSecondary = pick(/playing jersey/i, /warm.?up top|training top/i, /one.?day|1 day|playing (top|shirt)/i, /singlet/i, /polo/i, /bag/i);
  const openGuide = () => { if (guideRef.current) { guideRef.current.open = true; guideRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  const school = isSchool(club);
  const words = school ? { group: 'school', directory: ['#schools', 'School shops'], eyebrow: 'YOUR SCHOOL COLLECTION', title: 'Wear your school with pride.', kit: 'school range' } : { group: 'club', directory: ['#clubs', 'Club shops'], eyebrow: 'YOUR CLUB COLLECTION', title: 'Wear your club with pride.', kit: 'club kit' };
  const sport = clubSportOf(club.sport);
  const filters: [CollectionFilter, string][] = school ? [['all', 'Everything'], ['students', 'Students'], ['staff', 'Staff']] : [['all','All kit'],['training','Training'],['playing','Playing kit'],['off-field','Off field'],['juniors', clubId === 'east-ringwood' ? 'Juniors' : 'Kids’ sizes']];

  return (
    <div className="club-page" style={{ '--club-color': club.color, '--club-accent': club.secondaryColor } as CSSProperties}>
      <section className="club-collection-hero"><div className="container club-hero-content"><nav className="catalog-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href={words.directory[0]}>{words.directory[1]}</a><span aria-hidden="true">/</span>{sport && <><a href={sport.href}>{sport.name}</a><span aria-hidden="true">/</span></>}<span aria-current="page">{club.shortName}</span></nav><div className="club-collection-hero-grid"><div className="club-heading-identity"><div className="club-collection-crest"><img src={asset(club.logo)} alt={`${club.name} crest`} /></div><div className="club-heading-copy"><span className="eyebrow">{words.eyebrow}</span><h1 className={Math.max(club.shortName.length, (club.type ?? '').length) > 20 ? 'is-long' : undefined}>{club.shortName}<br /><span>{club.type ?? (club.sport === 'cricket' ? 'Cricket Club' : 'Rugby Club')}</span></h1><p>{club.description}</p><div className="club-demo-window"><ShoppingBag size={16} aria-hidden="true" /><span>{clubProducts.length} products · Order online</span></div></div></div><div className="club-kit-art" aria-hidden="true">{heroSecondary && <img className="club-kit-secondary" src={asset(heroSecondary.image)} alt="" />}{heroMain && <img className="club-kit-main" src={asset(heroMain.image)} alt="" />}</div></div></div></section>

      <div className="club-collection-benefits"><div className="container"><div><Store size={23} /><span><strong>{clubId === 'altona-roosters' ? 'Free club pickup' : 'Free Mitcham collection'}</strong><small>{clubId === 'altona-roosters' ? 'Collection with your club' : '10 Redland Drive, Mitcham'}</small></span></div><div><Truck size={24} /><span><strong>{money(club.shippingPrice || 0)} home delivery</strong><small>Straight to your door</small></span></div><button type="button" onClick={openGuide}><Ruler size={24} /><span><strong>Sizing & ordering help</strong><small>Get the right fit for your kit</small></span></button></div></div>

      <section className="catalog-section container club-collection-section">
        <div className="catalog-section-heading"><div><span className="eyebrow">REPRESENT. EVERY DAY.</span><h2 className="section-title">{words.title}</h2></div><p role="status" aria-live="polite">{collection.length} products <span>· AUD incl. GST</span></p></div>
        <div className="club-collection-toolbar"><div className="club-collection-tabs" role="group" aria-label={`Filter ${words.group} collection`}>{filters.filter(([id]) => clubProducts.some((product) => matchesCollection(product, id, clubId))).map(([id,label]) => <button type="button" className={filter === id ? 'is-active' : ''} key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}</div><label className="catalog-sort"><SlidersHorizontal size={16} aria-hidden="true" /><span className="catalog-sr-only">Sort club products</span><select value={sort} onChange={(event) => setSort(event.target.value as SortOrder)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A–Z</option></select></label></div>
        <label className="catalog-inline-search club-product-search"><Search size={18} aria-hidden="true" /><span className="catalog-sr-only">Search this {words.group}’s products</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search your ${words.kit}`} />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear club product search"><X size={16} /></button>}</label>
        {collection.length > 0 ? <div className="catalog-product-grid club-collection-grid">{collection.map((product) => <ProductCard product={product} onSelect={onSelect} key={product.id} />)}</div> : <div className="catalog-empty"><Search size={32} /><h2>There’s more kit to explore.</h2><p>Try another category or clear your search to see the rest of your {words.group} collection.</p><button type="button" className="btn btn-dark" onClick={() => { setFilter('all'); setQuery(''); }}>Show all {words.kit}</button></div>}

        <details className="club-guide" ref={guideRef}><summary><div><Ruler size={23} /><span>Sizing, delivery & ordering</span></div><ChevronDown size={22} /></summary><div className="club-guide-content"><div><span className="eyebrow">GET YOUR KIT RIGHT</span><h3>A good fit starts here.</h3><p>Check your garment size and the spelling of any personalisation before ordering. Product dropdowns show the available options for each item.</p><h4>Collection & delivery</h4><p>{club.deliveryNote}</p><h4>Ordering window</h4><p>{school ? "Your school sets its ordering dates. Schools can pay by card or charge orders to their ICON account." : "Your club sets its ordering dates. Ask us when the next order closes and when kit is expected."}</p><a href="mailto:michael@icon-sports.com.au" className="club-contact-link"><Mail size={18} />Ask Michael about your {words.kit}</a></div><div className="club-size-guide-visual">{club.sizeGuide ? <><a href={asset(club.sizeGuide)} target="_blank" rel="noopener noreferrer"><img src={asset(club.sizeGuide)} alt={`${club.name} original garment size guide`} loading="lazy" /></a><a href={asset(club.sizeGuide)} target="_blank" rel="noopener noreferrer" className="club-guide-full-link">Open size guide full size <ExternalLink size={15} /></a></> : <div className="club-fit-note"><Ruler size={38} strokeWidth={1.3} /><h3>Need a hand with sizing?</h3><p>Ask our team for the correct garment measurements. Kids’ and adult sizes are listed in each product’s options.</p><a href="mailto:michael@icon-sports.com.au" className="btn btn-outline">Ask for a size guide</a></div>}</div></div></details>
      </section>
    </div>
  );
}

function ShirtFallback() { return <Store size={34} aria-hidden="true" />; }

export default ClubPage;
