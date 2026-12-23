import { useDeferredValue, useEffect, useRef, useState } from 'react';
import { Search, X, Shirt, PackageSearch, Plus, School } from 'lucide-react';
import { products, clubs } from '../data/catalog';
import { asset, money, categoryName, getClub, searchProducts } from '../lib/catalog';
import type { Product } from '../types';
import { Modal } from './Modal';
import { ProductPhoto } from './ProductPhoto';

export function SearchDialog({ open, onClose, onSelect }: { open: boolean; onClose: () => void; onSelect: (product: Product) => void }) {
  const [query, setQuery] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const search = useDeferredValue(query.trim().toLowerCase());
  useEffect(() => {
    if (open) { setQuery(''); const frame = requestAnimationFrame(() => input.current?.focus()); return () => cancelAnimationFrame(frame); }
  }, [open]);
  const terms = search.split(/\s+/).filter(Boolean);
  const matches = search ? searchProducts(products, search) : [];
  const results = matches.slice(0, 12);
  const clubResults = search ? clubs.filter(club => terms.every(term => club.name.toLowerCase().includes(term))).slice(0, 4) : [];
  const equipmentCount = matches.filter(product => !product.club).length;
  const showAll = () => { onClose(); window.location.hash = `#equipment/all?q=${encodeURIComponent(query.trim())}`; };
  return <Modal open={open} onClose={onClose} title="Search" className="search-modal"><form className="search-field" onSubmit={event => { event.preventDefault(); if (query.trim()) showAll(); }}><Search size={23} /><input ref={input} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search products, sports, clubs or schools…" aria-label="Search products, clubs and schools" autoComplete="off" />{query && <button type="button" className="icon-button" onClick={() => { setQuery(''); input.current?.focus(); }} aria-label="Clear search"><X size={18} /></button>}</form>
    {!search ? <div className="search-suggestions"><span className="eyebrow">POPULAR SEARCHES</span><div>{['Footballs', 'Mesh bibs', 'Coaches board', 'Whistle', 'East Ringwood', 'Lakers'].map(term => <button key={term} onClick={() => setQuery(term)}>{term}<Plus size={15} /></button>)}</div><div className="search-explore"><a href="#equipment" onClick={onClose}><PackageSearch size={28} />Explore sports equipment</a><a href="#clubs" onClick={onClose}><Shirt size={28} />Find your club shop</a><a href="#schools" onClick={onClose}><School size={28} />Find your school shop</a></div></div> : <div className="search-results" aria-live="polite">
      {clubResults.length > 0 && <div className="search-clubs"><span className="eyebrow">CLUB & SCHOOL SHOPS</span>{clubResults.map(club => <a key={club.id} href={club.previewUnavailable ? club.source : `#club/${club.id}`} target={club.previewUnavailable ? '_blank' : undefined} rel="noreferrer" onClick={onClose}><img src={asset(club.logo)} alt="" />{club.name}<Plus size={16} /></a>)}</div>}
      {results.length > 0 && <><span className="eyebrow">PRODUCTS · {results.length}{results.length === 12 ? '+' : ''}</span><div className="search-product-list">{results.map(product => <button onClick={() => { onClose(); onSelect(product); }} key={product.id}><ProductPhoto image={product.image} alt="" label={false} /><span><small>{product.club ? getClub(product.club)?.shortName : categoryName(product.category)}</small><strong>{product.name}</strong></span><b>{product.price > 0 ? `${product.priceFrom ? 'From ' : ''}${money(product.price)}` : 'Request price'}</b></button>)}</div>{equipmentCount > 0 && <button type="button" className="btn btn-dark search-all" onClick={showAll}>See all {equipmentCount} equipment results</button>}</>}
      {!results.length && !clubResults.length && <div className="search-empty"><PackageSearch size={36} /><h3>Let’s find your game.</h3><p>No matches for “{query}”. Try a sport, product name or club.</p><a href="#quote?type=equipment" onClick={onClose} className="btn btn-dark">Ask our equipment team</a></div>}
    </div>}
  </Modal>;
}
