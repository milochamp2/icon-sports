import { useMemo, useState } from 'react';
import { ChevronDown, LayoutGrid, List } from 'lucide-react';
import { categories } from '../data/catalog';
import { sections, shopSports, sportPhoto, zoomFor } from '../data/sections';
import { asset, equipmentInSection, getSport, groupsFor, searchProducts } from '../lib/catalog';
import type { Product } from '../types';
import { EquipmentItem } from '../components/EquipmentItem';
import { TileRow } from '../components/TileRow';
import type { Tile } from '../components/TileRow';
import '../styles/catalog.css';
import '../styles/shop.css';

export interface CatalogPageProps {
  /** A department ("accessories"), a sport ("afl") or "all". */
  section?: string;
  category?: string;
  query?: string;
  onSelect: (product: Product) => void;
}

type SortOrder = 'featured' | 'name' | 'price-low' | 'price-high';
type View = 'grid' | 'list';

const PAGE_SIZE = 24;
const VIEW_KEY = 'icon-equipment-view';

const coverImages = new Set(categories.map(category => category.image));

function savedView(): View {
  try { return localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'grid'; } catch { return 'grid'; }
}

function Banner({ title, photos }: { title: string; photos: string[] }) {
  return <header className={`shop-banner${photos.length < 2 ? ' is-short' : ''}`}>
    {photos.length > 0 && <div className="shop-banner-photos" aria-hidden="true">{photos.map(photo => <span key={photo}><img src={asset(photo)} alt="" style={{ transform: `scale(${zoomFor(photo)})` }} /></span>)}</div>}
    <h1>{title}</h1>
  </header>;
}

/** "Sport" is browsed by sport, "all" by section, and everything else by type of equipment. */
function tilesFor(section: string, products: Product[]): Tile[] {
  if (section === 'sport') return shopSports.map(sport => {
    const { image, scene } = sportPhoto(sport.id);
    return { name: sport.name, href: `#equipment/${sport.id}`, image, scene, zoom: scene ? zoomFor(image) : undefined };
  });
  if (section === 'all') return sections.map(item => ({ name: item.name, href: item.href, image: item.banner[0], scene: true, zoom: zoomFor(item.banner[0]) }));
  return groupsFor(products).map(({ group }) => {
    // Within a sport, show that sport's own gear: cricket "Balls" should not be a football.
    const photos = products.filter(item => item.category === group.id && item.image).map(item => item.image);
    return { name: group.name, href: `#equipment/${section}/${group.id}`, image: photos.includes(group.image) ? group.image : photos[0] ?? group.image };
  });
}

export function CatalogPage({ section = 'sport', category, query = '', onSelect }: CatalogPageProps) {
  const [sort, setSort] = useState<SortOrder>('featured');
  const [view, setView] = useState<View>(savedView);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const department = sections.find(item => item.id === section);
  const type = categories.find(item => item.id === category);
  const sectionName = department?.name ?? getSport(section)?.name ?? 'Sports equipment';
  const sectionHref = department?.href ?? `#equipment/${section}`;
  const isSearch = query.trim() !== '';
  const isLanding = !type && !isSearch;

  const inSection = useMemo(() => equipmentInSection(section), [section]);
  const tiles = useMemo(() => tilesFor(section, inSection), [section, inSection]);
  const results = useMemo(() => {
    const matches = searchProducts(inSection.filter(item => !type || item.category === type.id), query);
    // Products priced on request sort last in both directions.
    if (sort === 'price-low') matches.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
    else if (sort === 'price-high') matches.sort((a, b) => b.price - a.price);
    // "Featured" leads with the product pictured on each category tile, then A–Z.
    // Names such as "11.5" Glove" go after the ones that start with a word.
    else matches.sort((a, b) => (sort === 'featured' ? Number(coverImages.has(b.image)) - Number(coverImages.has(a.image)) : 0) || Number(/^\W*\d/.test(a.name)) - Number(/^\W*\d/.test(b.name)) || a.name.localeCompare(b.name, 'en', { numeric: true }));
    return matches;
  }, [inSection, type, query, sort]);

  const sport = sportPhoto(section);
  const photos = department?.banner ?? (section === 'all' ? sections[0].banner : sport.scene ? [sport.image] : []);
  const typeTitle = type && (department || section === 'all' ? type.name : `${sectionName} ${type.name.toLowerCase()}`);
  const title = isSearch ? `Results for “${query.trim()}”` : typeTitle ?? sectionName;
  const listHeading = section === 'sport' ? 'Sports' : 'Categories';
  const chooseView = (next: View) => { setView(next); try { localStorage.setItem(VIEW_KEY, next); } catch { /* The choice still applies to this page. */ } };

  return <div className="shop">
    {isLanding && <Banner title={title} photos={photos} />}
    <div className="container">
      {!isLanding && <>
        <nav className="catalog-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><a href={sectionHref}>{sectionName}</a><span aria-hidden="true">/</span><span aria-current="page">{isSearch ? 'Search' : type?.name}</span></nav>
        <h1 className="shop-title">{title}</h1>
      </>}
      {isLanding && tiles.length > 3 && <section aria-labelledby="shop-by">
        <h2 className="shop-rule" id="shop-by">{section === 'sport' ? 'Shop by sport' : 'Shop by category'}</h2>
        <TileRow tiles={tiles} label={listHeading.toLowerCase()} />
      </section>}

      <section aria-label={`${title} products`}>
        {isLanding && <h2 className="shop-rule">{section === 'all' ? 'Shop all equipment' : `Shop all ${sectionName}`}</h2>}
        <div className="shop-layout">
          <div>
            <button type="button" className="shop-categories-toggle" aria-expanded={categoriesOpen} aria-controls="shop-categories" onClick={() => setCategoriesOpen(open => !open)}>{listHeading}<ChevronDown size={16} aria-hidden="true" /></button>
            <nav className={`shop-categories${categoriesOpen ? ' is-open' : ''}`} id="shop-categories" aria-label={listHeading}>
              <h3>{listHeading}</h3>
              <ul>
                {!isLanding && <li><a href={sectionHref}>{section === 'all' ? sectionName : `All ${sectionName}`}</a></li>}
                {tiles.map(tile => <li key={tile.href}><a href={tile.href} aria-current={type && tile.href.endsWith(`/${type.id}`) ? 'true' : undefined}>{tile.name}</a></li>)}
              </ul>
            </nav>
          </div>

          <div>
            <div className="shop-toolbar">
              <p role="status">{results.length} {results.length === 1 ? 'product' : 'products'}</p>
              <div className="shop-view" role="group" aria-label="View as">
                <button type="button" aria-pressed={view === 'grid'} onClick={() => chooseView('grid')}><LayoutGrid size={16} aria-hidden="true" />Photos</button>
                <button type="button" aria-pressed={view === 'list'} onClick={() => chooseView('list')}><List size={17} aria-hidden="true" />Quick order</button>
              </div>
              <label className="shop-sort"><span>Sort by</span><select aria-label="Sort by" value={sort} onChange={event => setSort(event.target.value as SortOrder)}><option value="featured">Featured</option><option value="name">Name A–Z</option><option value="price-low">Price, low to high</option><option value="price-high">Price, high to low</option></select></label>
            </div>

            {results.length > 0
              ? <div className={view === 'grid' ? 'shop-grid' : 'shop-list'}>{results.slice(0, limit).map(item => <EquipmentItem key={item.id} product={item} view={view} onSelect={onSelect} />)}</div>
              : <div className="shop-empty"><h3>No products found</h3><p>{isSearch ? 'Check the spelling or try a shorter word, such as “bibs”.' : 'There are no products here yet.'}</p><a href="#equipment/all" className="btn btn-outline">See all equipment</a></div>}
            {results.length > limit && <div className="shop-more"><p>Showing {limit} of {results.length}</p><button type="button" className="btn btn-outline" onClick={() => setLimit(count => count + PAGE_SIZE)}>Show more</button></div>}
          </div>
        </div>
      </section>
    </div>
  </div>;
}

export default CatalogPage;
