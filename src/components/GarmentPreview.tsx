import type { CSSProperties } from 'react';
import { garmentPhoto } from '../data/garments';
import type { Garment, GarmentColour } from '../data/garments';
import { asset } from '../lib/catalog';

export const positions = ['Centre front', 'Left chest', 'Full back'] as const;
export type Position = (typeof positions)[number];

/** Where the print sits on the photo, as percentages: left, top, width, height. Left chest is the wearer's left. */
type Area = [number, number, number, number];
const areas: Record<Garment, Record<Position, Area>> = {
  tee: { 'Centre front': [35, 28, 30, 28], 'Left chest': [55, 28, 12, 12], 'Full back': [33, 20, 34, 44] },
  singlet: { 'Centre front': [36, 26, 28, 27], 'Left chest': [53, 25, 11, 11], 'Full back': [35, 22, 30, 42] },
  longsleeve: { 'Centre front': [35, 28, 30, 28], 'Left chest': [55, 28, 12, 12], 'Full back': [33, 20, 34, 44] },
  hoodie: { 'Centre front': [36, 46, 29, 21], 'Left chest': [55, 43, 11, 11], 'Full back': [34, 38, 33, 38] },
  crew: { 'Centre front': [36, 32, 29, 27], 'Left chest': [55, 32, 12, 12], 'Full back': [34, 26, 32, 42] },
  cap: { 'Centre front': [39, 38, 22, 17], 'Left chest': [39, 38, 22, 17], 'Full back': [39, 38, 22, 17] },
};

function isLight(hex: string) {
  const [red, green, blue] = [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16)) as [number, number, number];
  return red * .299 + green * .587 + blue * .114 > 150;
}

export interface GarmentPreviewProps { garment: Garment; colour: GarmentColour; position: Position; logo?: string; label: string }

/** A photo of the real garment with the customer's logo on it. */
export function GarmentPreview({ garment, colour, position, logo, label }: GarmentPreviewProps) {
  const [left, top, width, height] = areas[garment][position];
  const place: CSSProperties = { left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` };
  return <div className={`garment${garment === 'cap' ? ' is-cap' : ''}`} role="img" aria-label={label}>
    <img src={asset(garmentPhoto(colour, position === 'Full back' && garment !== 'cap'))} alt="" />
    {logo ? <img className="garment-logo" src={logo} alt="" style={place} />
      : <span className={`garment-area${isLight(colour.value) ? ' on-light' : ''}${width < 15 ? ' is-small' : ''}`} style={place}>{width < 15 ? 'Logo' : 'Your logo'}</span>}
  </div>;
}
