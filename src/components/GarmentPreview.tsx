import { useId } from 'react';

export const garments = [
  { id: 'tee', name: 'T-shirt', plural: 'T-shirts', note: 'The club and staff favourite', shown: '#1d1f21' },
  { id: 'singlet', name: 'Singlet', plural: 'Singlets', note: 'Training, gym and summer', shown: '#f7f7f5' },
  { id: 'longsleeve', name: 'Long sleeve tee', plural: 'Long sleeve tees', note: 'Cooler mornings and winter training', shown: '#1b2740' },
  { id: 'hoodie', name: 'Hoodie', plural: 'Hoodies', note: 'Team, leavers and event hoodies', shown: '#b4b7ba' },
  { id: 'crew', name: 'Crew jumper', plural: 'Crew jumpers', note: 'Supporters, staff and coaches', shown: '#1f49b6' },
  { id: 'cap', name: 'Cap', plural: 'Caps', note: 'Finish the look', shown: '#1d1f21' },
] as const;
export type Garment = (typeof garments)[number]['id'];

export const colours = [
  { name: 'Black', value: '#1d1f21' }, { name: 'White', value: '#f7f7f5' }, { name: 'Grey', value: '#b4b7ba' }, { name: 'Navy', value: '#1b2740' },
  { name: 'Royal', value: '#1f49b6' }, { name: 'Red', value: '#c02228' }, { name: 'Green', value: '#1f5a3c' }, { name: 'Purple', value: '#4b2a86' },
] as const;

export const positions = ['Centre front', 'Left chest', 'Full back'] as const;
export type Position = (typeof positions)[number];

const SLEEVES = 'M140 52 L98 66 C66 82 56 116 48 168 L24 356 L70 364 L100 206 L98 408 Q200 420 302 408 L300 206 L330 364 L376 356 L352 168 C344 116 334 82 302 66 L260 52 C238 82 162 82 140 52Z';
const BODY: Record<Garment, string> = {
  tee: 'M140 52 L98 66 L24 136 L66 192 L98 166 L98 408 Q200 420 302 408 L302 166 L334 192 L376 136 L302 66 L260 52 C238 82 162 82 140 52Z',
  singlet: 'M134 46 L104 54 C112 112 104 152 82 172 L88 408 Q200 420 312 408 L318 172 C296 152 288 112 296 54 L266 46 C252 104 148 104 134 46Z',
  longsleeve: SLEEVES, hoodie: SLEEVES, crew: SLEEVES,
  cap: 'M66 250 C62 120 130 84 200 84 C270 84 338 120 334 250 C250 222 150 222 66 250Z',
};

/** Garments with a plain round neck, so the inside of the collar shows. */
const NECKED: Garment[] = ['tee', 'longsleeve', 'crew'];

/** Where the print sits: x, y, width, height. */
function printArea(garment: Garment, position: Position): [number, number, number, number] {
  if (garment === 'cap') return [142, 122, 116, 84];
  if (position === 'Left chest') return [222, 146, 56, 56];
  if (position === 'Full back') return [118, 122, 164, 210];
  return garment === 'hoodie' ? [128, 148, 144, 118] : [124, 130, 152, 140];
}

export interface GarmentPreviewProps { garment: Garment; colour: string; position?: Position; logo?: string; label: string; plain?: boolean }

/** A simple drawing of the garment with the customer's logo on it. */
export function GarmentPreview({ garment, colour, position = 'Centre front', logo, label, plain }: GarmentPreviewProps) {
  const id = useId();
  const light = ['#f7f7f5', '#b4b7ba'].includes(colour);
  const seam = light ? '#00000030' : '#ffffff2e';
  const back = position === 'Full back' && garment !== 'cap';
  const ribbed = garment === 'hoodie' || garment === 'crew';
  const [x, y, width, height] = printArea(garment, position);
  return <svg className="garment" viewBox="0 0 400 430" role="img" aria-label={label}>
    <defs>
      <linearGradient id={id + 'shade'} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".2" /><stop offset=".28" stopColor="#fff" stopOpacity=".07" /><stop offset=".55" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".24" /></linearGradient>
      <clipPath id={id + 'clip'}><path d={BODY[garment]} /></clipPath>
    </defs>
    {garment === 'hoodie' && <path d="M122 70 C112 4 152 2 200 2 C248 2 288 4 278 70 C262 100 232 112 200 114 C168 112 138 100 122 70Z" fill={colour} stroke={seam} strokeWidth="1.5" />}
    {garment === 'hoodie' && !back && <path d="M142 62 C142 26 166 18 200 18 C234 18 258 26 258 62 C244 88 222 100 200 102 C178 100 156 88 142 62Z" fill="#00000059" />}
    {NECKED.includes(garment) && <path d="M140 52 C164 44 236 44 260 52 C238 82 162 82 140 52Z" fill={colour} />}
    {NECKED.includes(garment) && !back && <path d="M140 52 C164 44 236 44 260 52 C238 82 162 82 140 52Z" fill="#00000059" />}
    <path d={BODY[garment]} fill={colour} stroke={light ? '#00000026' : 'none'} strokeWidth="1.5" />
    <path d={BODY[garment]} fill={`url(#${id}shade)`} />
    <g fill="none" stroke={seam} strokeWidth="1.8" clipPath={`url(#${id}clip)`}>
      {garment === 'singlet' && <><path d="M128 47 C146 114 254 114 272 47" /><path d="M110 54 C118 114 110 156 86 178M290 54 C282 114 290 156 314 178" /></>}
      {garment !== 'cap' && garment !== 'singlet' && garment !== 'hoodie' && <path d="M130 55 C158 94 242 94 270 55" />}
      {garment === 'tee' && <path d="M98 66 C88 100 94 140 98 166M302 66 C312 100 306 140 302 166M30 130 L72 186M370 130 L328 186" />}
      {garment !== 'tee' && garment !== 'cap' && garment !== 'singlet' && <path d="M98 66 C86 110 94 170 100 206M302 66 C314 110 306 170 300 206M26 340 L74 348M374 340 L326 348" />}
      {garment === 'hoodie' && !back && <path d="M134 298 H266 L290 366 V396 H110 V366Z" />}
      {garment !== 'cap' && <path d={ribbed ? 'M90 386 Q200 398 310 386' : 'M84 398 Q200 410 316 398'} />}
      {garment === 'cap' && <path d="M200 84 V228M200 84 C150 104 128 160 126 236M200 84 C250 104 272 160 274 236" />}
    </g>
    {garment === 'hoodie' && !back && <path d="M180 104 V164M220 104 V158" stroke={light ? '#00000055' : '#ffffff8c'} strokeWidth="3" strokeLinecap="round" />}
    {garment === 'cap' && <><circle cx="200" cy="82" r="7" fill={colour} stroke={seam} /><path d="M66 250 C150 220 250 220 334 250 C366 272 378 308 356 318 C286 284 114 284 44 318 C22 308 34 272 66 250Z" fill={colour} stroke={seam} strokeWidth="1.5" /><path d="M66 250 C150 220 250 220 334 250 C366 272 378 308 356 318 C286 284 114 284 44 318 C22 308 34 272 66 250Z" fill="#00000026" /></>}
    {!plain && (logo
      ? <image href={logo} x={x} y={y} width={width} height={height} preserveAspectRatio="xMidYMid meet" />
      : <g><rect x={x} y={y} width={width} height={height} rx="4" fill="none" stroke={light ? '#00000070' : '#ffffffa0'} strokeWidth="1.5" strokeDasharray="6 5" />{width > 100 ? <text x={x + width / 2} y={y + height / 2 + 7} textAnchor="middle" fill={light ? '#22303a' : '#fff'} fontSize="20" fontWeight="700">Your logo</text> : <text x={x + width / 2} y={y + height / 2 + 4} textAnchor="middle" fill={light ? '#22303a' : '#fff'} fontSize="12" fontWeight="700">Logo</text>}</g>)}
  </svg>;
}
