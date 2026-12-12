import { useMemo, useState } from 'react';
import { LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import { categories, sports } from '../data/catalog';
import { asset, equipmentFor, getSport, groupsFor } from '../lib/catalog';
import type { Product } from '../types';
import { EquipmentItem } from '../components/EquipmentItem';
import '../styles/catalog.css';
import '../styles/shop.css';

export interface CatalogPageProps {
  sport?: string;
  category?: string;
  onSelect: (product: Product) => void;
}

type SortOrder = 'name' | 'price-low' | 'price-high';
type View = 'grid' | 'list';

const PAGE_SIZE = 24;
const VIEW_KEY = 'icon-equipment-view';
const equipmentSports = sports.filter(sport => equipmentFor(sport.id).length > 0);

function savedView(): View {
  try { return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid'; } catch { return 'grid'; }
}

function Directory() {
  return <div className="shop container">
    <nav className="catalog-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">Equipment</span></nav>
    <header className="shop-directory-head">
      <div><h1>Sports equipment</h1><p>{equipmentFor().length} products for schools and clubs.</p></div>
      <a href="#equipment/all" className="btn btn-dark">Shop all equipment</a>
    </header>
    <section aria-labelledby="by-category">
      <h2 id="by-category">Shop by category</h2>
      <div className="shop-tiles">{groupsFor(equipmentFor()).map(({ group, count }) => <a className="shop-tile" key={group.id} href={`#equipment/all/${group.id}`}>
        <span className="shop-tile-image"><img src={asset(group.image)} alt="" loading="lazy" /></span><strong>{group.name}</strong><small>{count} products</small>
      </a>)}</div>
    </section>
    <section aria-labelledby="by-sport">
      <h2 id="by-sport">Shop by sport</h2>
      <div className="shop-tiles shop-tiles-sport">{equipmentSports.map(sport => <a className="shop-tile" key={sport.id} href={`#equipment/${sport.id}`}>
        <span className="shop-tile-image"><img src={asset(sport.image)} alt="" loading="lazy" /></span><strong>{sport.name}</strong><small>{equipmentFor(sport.id).length} products</small>
      </a>)}</div>
    </section>
  </div>;
}

export function CatalogPage({ sport, category, onSelect }: CatalogPageProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOrder>('name');
  const [view, setView] = useState<View>(savedView);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const inSport = useMemo(() => equipmentFor(sport), [sport]);
  const results = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = inSport.filter(item => (!category || item.category === category)
      && words.every(word => `${item.name} ${item.description}`.toLowerCase().includes(word)));
    // Products priced on request sort last in both directions.
    if (sort === 'price-low') matches.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
    else if (sort === 'price-high') matches.sort((a, b) => b.price - a.price);
    return matches;
  }, [inSport, category, query, sort]);

  if (!sport) return <Directory />;

  const sportName = sport === 'all' ? 'All equipment' : getSport(sport)?.name ?? 'Equipment';
  const group = categories.find(item => item.id === category);
  const title = group ? (sport === 'all' ? group.name : `${sportName} ${group.name.toLowerCase()}`) : sportName;
  const chooseView = (next: View) => { setView(next); try { localStorage.setItem(VIEW_KEY, next); } catch { /* The choice still applies to this page. */ } };

  return <div className="shop container">
    <nav className="catalog-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href="#equipment">Equipment</a><span aria-hidden="true">/</span>{group
      ? <><a href={`#equipment/${sport}`}>{sportName}</a><span aria-hidden="true">/</span><span aria-current="page">{group.name}</span></>
      : <span aria-current="page">{sportName}</span>}</nav>
    <header className="shop-head"><h1>{title}</h1>{group && <p>{group.description}</p>}</header>

    <div className="shop-layout">
      <aside className={`shop-filters${filtersOpen ? ' is-open' : ''}`} id="shop-filters" aria-label="Filter equipment">
        <h2>Category</h2>
        <ul>
          <li><a href={`#equipment/${sport}`} aria-current={!category ? 'true' : undefined}>All categories<span>{inSport.length}</span></a></li>
          {groupsFor(inSport).map(({ group: item, count }) => <li key={item.id}><a href={`#equipment/${sport}/${item.id}`} aria-current={category === item.id ? 'true' : undefined}>{item.name}<span>{count}</span></a></li>)}
        </ul>
        <h2>Sport</h2>
        <ul>
          <li><a href="#equipment/all" aria-current={sport === 'all' ? 'true' : undefined}>All sports<span>{equipmentFor().length}</span></a></li>
          {equipmentSports.map(item => <li key={item.id}><a href={`#equipment/${item.id}`} aria-current={sport === item.id ? 'true' : undefined}>{item.name}<span>{equipmentFor(item.id).length}</span></a></li>)}
        </ul>
      </aside>

      <section className="shop-results" aria-label={title}>
        <div className="shop-toolbar">
          <label className="shop-search"><Search size={17} aria-hidden="true" /><span className="catalog-sr-only">Search {title}</span><input type="search" value={query} onChange={event => { setQuery(event.target.value); setLimit(PAGE_SIZE); }} placeholder="Search this list" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search"><X size={16} /></button>}</label>
          <button type="button" className="shop-filter-toggle" aria-expanded={filtersOpen} aria-controls="shop-filters" onClick={() => setFiltersOpen(open => !open)}><SlidersHorizontal size={16} aria-hidden="true" />Filters</button>
          <label className="shop-sort"><span className="catalog-sr-only">Sort products</span><select value={sort} onChange={event => setSort(event.target.value as SortOrder)}><option value="name">Name A–Z</option><option value="price-low">Price low to high</option><option value="price-high">Price high to low</option></select></label>
          <div className="shop-view" role="group" aria-label="Layout">
            <button type="button" aria-pressed={view === 'grid'} onClick={() => chooseView('grid')}><LayoutGrid size={16} aria-hidden="true" />Browse</button>
            <button type="button" aria-pressed={view === 'list'} onClick={() => chooseView('list')}><List size={16} aria-hidden="true" />Quick order</button>
          </div>
        </div>
        <p className="shop-count" role="status">{results.length} {results.length === 1 ? 'product' : 'products'}</p>

        {results.length > 0
          ? <div className={view === 'grid' ? 'shop-grid' : 'shop-list'}>{results.slice(0, limit).map(item => <EquipmentItem key={item.id} product={item} view={view} onSelect={onSelect} />)}</div>
          : <div className="shop-empty"><h2>No products found</h2><p>{query ? `Nothing here matches “${query}”. Try another word, or search all equipment.` : 'There are no products in this category yet.'}</p><div>{query && <button type="button" className="btn btn-dark" onClick={() => setQuery('')}>Clear search</button>}<a href="#equipment/all" className="btn btn-outline">All equipment</a></div></div>}
        {results.length > limit && <div className="shop-more"><p>Showing {limit} of {results.length}</p><button type="button" className="btn btn-outline" onClick={() => setLimit(count => count + PAGE_SIZE)}>Show more</button></div>}
      </section>
    </div>
  </div>;
}

export default CatalogPage;
