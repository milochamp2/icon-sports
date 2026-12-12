import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { asset } from '../lib/catalog';

export interface Tile {
  name: string;
  href: string;
  image: string;
  /** Fill the tile with an action photo; otherwise show the whole product on a plain background. */
  scene?: boolean;
  zoom?: number;
}

/** One row of category tiles that slides sideways. */
export function TileRow({ tiles, label }: { tiles: Tile[]; label: string }) {
  const row = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: true });
  const measure = () => {
    const list = row.current;
    if (list) setEnds({ start: list.scrollLeft < 8, end: list.scrollLeft + list.clientWidth > list.scrollWidth - 8 });
  };
  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [tiles.length]);
  const slide = (direction: number) => row.current?.scrollBy({ left: direction * row.current.clientWidth * .8 });

  return <div className={`tile-row${ends.start && ends.end ? ' fits' : ''}`}>
    <button type="button" className="tile-arrow" onClick={() => slide(-1)} disabled={ends.start} aria-label={`Previous ${label}`}><ChevronLeft size={20} /></button>
    <ul ref={row} onScroll={measure}>{tiles.map(tile => <li key={tile.href}><a href={tile.href}>
      <span className={`tile-photo${tile.scene ? ' is-scene' : ''}`}>{tile.image && <img src={asset(tile.image)} alt="" style={tile.zoom ? { transform: `scale(${tile.zoom})` } : undefined} />}</span>
      <strong>{tile.name}</strong>
    </a></li>)}</ul>
    <button type="button" className="tile-arrow" onClick={() => slide(1)} disabled={ends.end} aria-label={`More ${label}`}><ChevronRight size={20} /></button>
  </div>;
}
