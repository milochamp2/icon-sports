import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Filter, Search, SlidersHorizontal, Trophy, X } from 'lucide-react';
import { categories, products, sports } from '../data/catalog';
import { asset, categoryName, getSport } from '../lib/catalog';
import type { Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import '../styles/catalog.css';

export interface CatalogPageProps {
  sport?: string;
  category?: string;
  onSelect: (product: Product) => void;
}

type SortOrder = 'featured' | 'price-low' | 'price-high' | 'name';

function forSport(sport?: string): Product[] {
  const equipment = products.filter((product) => !product.club);
  if (!sport || sport === 'all') return equipment;
  if (sport === 'fitness') {
    return equipment.filter((product) => ['training-aids', 'bibs', 'accessories'].includes(product.category));
  }
  return equipment.filter((product) => product.sport === sport);
}

function sortProducts(items: Product[], order: SortOrder): Product[] {
  const sorted = [...items];
  if (order === 'price-low') sorted.sort((a, b) => a.price - b.price);
  if (order === 'price-high') sorted.sort((a, b) => b.price - a.price);
  if (order === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
  return sorted;
}

export function CatalogPage({ sport, category, onSelect }: CatalogPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOrder>('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    setQuery('');
    setSort('featured');
    setFiltersOpen(false);
  }, [sport, category]);

  const sportInfo = getSport(sport || '');
  const sportLabel = sport === 'all' ? 'All equipment' : sportInfo?.name || 'Sports equipment';
  const availableCategories = useMemo(() => {
    if (sport === 'all') return categories;
    if (sport === 'fitness') return categories.filter((item) => ['training-aids', 'bibs', 'accessories'].includes(item.id));
    return categories.filter((item) => item.sport === sport);
  }, [sport]);
  const selectedCategory = categories.find((item) => item.id === category);
  const sportItems = useMemo(() => forSport(sport), [sport]);
  const collection = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = sportItems.filter((item) => (!category || item.category === category)
      && words.every((word) => `${item.name} ${categoryName(item.category)} ${item.description}`.toLowerCase().includes(word)));
    return sortProducts(filtered, sort);
  }, [sportItems, category, query, sort]);

  if (!sport) {
    return (
      <div className="catalog-page">
        <section className="catalog-directory-hero">
          <div className="container catalog-directory-hero-inner">
            <div className="catalog-directory-copy">
              <nav className="catalog-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">Sports equipment</span></nav>
              <span className="eyebrow">EVERY SPORT. EVERY SEASON.</span>
              <h1>Built for<br /><span>your game.</span></h1>
              <p>From the first training session to the final whistle. Find the equipment that gets your team ready.</p>
              <div className="catalog-hero-actions"><a href="#equipment/all" className="btn btn-primary">Shop all equipment</a><a href="#quote?type=equipment" className="btn btn-outline catalog-on-dark">Build a team quote</a></div>
            </div>
            <div className="catalog-directory-art" aria-hidden="true">
              <img className="catalog-art-athlete" src={asset('assets/category-afl.jpg')} alt="" />
              <div className="catalog-art-caption"><Trophy size={21} /><span>For every team.<br /><strong>At every level.</strong></span></div>
            </div>
          </div>
        </section>

        <section className="catalog-section container">
          <div className="catalog-section-heading"><div><span className="eyebrow">FIND YOUR SPORT</span><h2 className="section-title">Your game starts here.</h2></div><p>Choose a sport to explore equipment and team essentials.</p></div>
          <div className="catalog-sport-directory">
            {sports.map((item) => (
              <a className="catalog-sport-card" href={`#equipment/${item.id}`} key={item.id}>
                <div className="catalog-sport-image"><img src={asset(item.image)} alt={`${item.name} equipment`} loading="lazy" /></div>
                <div className="catalog-sport-caption"><h3>{item.name}</h3><span>{forSport(item.id).length ? 'Explore the range' : 'Equipment & enquiries'}</span></div>
              </a>
            ))}
          </div>
        </section>
        <section className="catalog-team-callout"><div className="container catalog-team-callout-inner"><div><span className="eyebrow">A WHOLE TEAM TO KIT OUT?</span><h2>Bring your list. We’ll bring the know-how.</h2><p>Footballs, training bibs, coaches boards or a full season’s equipment. Andy can help.</p></div><a href="#quote?type=equipment" className="btn btn-dark">Get an equipment quote</a></div></section>
      </div>
    );
  }

  const title = selectedCategory?.name || (sport === 'all' ? 'Sports equipment' : `${sportLabel} equipment`);
  const subtitle = selectedCategory?.description || (sport === 'afl'
    ? 'For training nights, game days and every kick in between. Find your footballs, coaches boards and club essentials.'
    : 'Training essentials and game-day gear. Choose the equipment and options that fit your team.');

  return (
    <div className="catalog-page">
      <section className="catalog-collection-head">
        <div className="container">
          <nav className="catalog-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#equipment">Sports equipment</a><span aria-hidden="true">/</span>{category ? <><a href={`#equipment/${sport}`}>{sportLabel}</a><span aria-hidden="true">/</span><span aria-current="page">{title}</span></> : <span aria-current="page">{sportLabel}</span>}</nav>
          <div className="catalog-heading-grid">
            <div><span className="eyebrow">{sport === 'afl' ? 'MADE FOR FOOTY' : 'READY WHEN YOU ARE'}</span><h1>{title}</h1><p>{subtitle}</p></div>
            {sportInfo && <div className="catalog-heading-image"><img src={asset(sportInfo.image)} alt={`${sportLabel} equipment`} /></div>}
          </div>
          {availableCategories.length > 0 && <div className="catalog-category-tiles" aria-label={`${sportLabel} categories`}>
            {availableCategories.map((item) => <a key={item.id} className={`catalog-category-tile${category === item.id ? ' is-active' : ''}`} href={`#equipment/${sport}/${item.id}`} aria-current={category === item.id ? 'page' : undefined}><img src={asset(item.image)} alt="" loading="lazy" /><span>{item.name}</span></a>)}
          </div>}
        </div>
      </section>

      <section className="catalog-collection container">
        <aside className={`catalog-sidebar${filtersOpen ? ' is-open' : ''}`} id="equipment-filters" aria-label="Equipment categories">
          <div className="catalog-sidebar-title"><h2>Find your gear</h2><button type="button" className="catalog-filter-close" onClick={() => setFiltersOpen(false)} aria-label="Close filters"><X size={20} /></button></div>
          <details className="catalog-filter-group" open>
            <summary>Shop by sport <ChevronDown size={16} /></summary>
            <div className="catalog-side-links"><a className={sport === 'all' ? 'is-active' : ''} href="#equipment/all" aria-current={sport === 'all' && !category ? 'page' : undefined}>All equipment<span>{forSport().length}</span></a>{sports.slice(0,8).map((item) => <a className={sport === item.id ? 'is-active' : ''} key={item.id} href={`#equipment/${item.id}`} aria-current={sport === item.id && !category ? 'page' : undefined}>{item.name}<span>{forSport(item.id).length || ''}</span></a>)}<a href="#equipment" className="catalog-all-sports">Explore all sports</a></div>
          </details>
          {availableCategories.length > 0 && <details className="catalog-filter-group" open><summary>Equipment type <ChevronDown size={16} /></summary><div className="catalog-side-links"><a href={`#equipment/${sport}`} className={!category ? 'is-active' : ''}>All {sport === 'all' ? 'equipment' : sportLabel}<span>{sportItems.length}</span></a>{availableCategories.map((item) => <a key={item.id} href={`#equipment/${sport}/${item.id}`} className={category === item.id ? 'is-active' : ''} aria-current={category === item.id ? 'page' : undefined}>{item.name}<span>{sportItems.filter((product) => product.category === item.id).length}</span></a>)}</div></details>}
          <div className="catalog-advice"><Trophy size={27} /><h3>Team order?<br />Talk to Andy.</h3><p>Get help with your equipment list and larger orders.</p><a href="#quote?type=equipment" className="btn btn-dark">Get a quote</a></div>
        </aside>
        <div className="catalog-results">
          <div className="catalog-toolbar">
            <p className="catalog-result-count" role="status" aria-live="polite"><strong>{collection.length}</strong> products <span>· AUD incl. GST</span></p>
            <button type="button" className="catalog-filter-toggle" aria-expanded={filtersOpen} aria-controls="equipment-filters" onClick={() => setFiltersOpen(!filtersOpen)}><Filter size={16} />Filters</button>
            <label className="catalog-sort"><SlidersHorizontal size={16} aria-hidden="true" /><span className="catalog-sr-only">Sort products</span><select value={sort} onChange={(event) => setSort(event.target.value as SortOrder)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A–Z</option></select></label>
          </div>
          <label className="catalog-inline-search"><Search size={19} aria-hidden="true" /><span className="catalog-sr-only">Search this equipment collection</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${category ? title.toLowerCase() : 'this collection'}`} />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear product search"><X size={17} /></button>}</label>
          {collection.length > 0 ? <div className="catalog-product-grid">{collection.map((item) => <ProductCard product={item} onSelect={onSelect} key={item.id} />)}</div>
            : <div className="catalog-empty"><Search size={32} /><h2>{query ? 'No exact match. Plenty of possibilities.' : `Let’s get you set for ${sportLabel.toLowerCase()}.`}</h2><p>{query ? 'Try a different product name, or ask our equipment team to find what you need.' : 'This preview includes a selected equipment range. Andy can help you explore the full catalogue and put together your team’s order.'}</p><div className="catalog-hero-actions">{query && <button type="button" className="btn btn-outline" onClick={() => setQuery('')}>Clear search</button>}<a href={`#quote?type=equipment&sport=${encodeURIComponent(sportLabel)}`} className="btn btn-dark">Ask about equipment</a></div></div>}
        </div>
      </section>
    </div>
  );
}

export default CatalogPage;
