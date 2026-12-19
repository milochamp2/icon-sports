// The blank AS Colour garments in the printing preview. Colours and photos come from
// garments.json, which `npm run import:garments` refreshes. Sizes are typed in from
// AS Colour's size guides, so check them if a style changes.
import imported from './garments.json';

export type Garment = keyof typeof imported;
export interface GarmentColour { name: string; value: string; image: string }
export interface SizeChart { sizes: string[]; rows: [label: string, ...centimetres: number[]][]; tolerance: number }
export interface GarmentStyle {
  id: Garment; name: string; plural: string; note: string;
  style: string; code: string; url: string; colours: GarmentColour[]; chart: SizeChart;
}

const garment = (id: Garment, name: string, plural: string, note: string, chart: SizeChart): GarmentStyle => ({ id, name, plural, note, ...imported[id], chart });
const body = (sizes: string, width: number[], length: number[]): SizeChart => ({ sizes: sizes.split(' '), rows: [['Width', ...width], ['Length', ...length]], tolerance: 2.5 });

export const garments: GarmentStyle[] = [
  garment('tee', 'T-shirt', 'T-shirts', 'The club and staff favourite',
    body('S M L XL 2XL 3XL 4XL 5XL', [47, 52, 56.5, 61, 64, 68, 74.5, 79], [70, 74, 77.5, 81, 84, 87, 88, 89])),
  garment('singlet', 'Singlet', 'Singlets', 'Training, gym and summer',
    body('XS S M L XL 2XL 3XL', [45, 48, 51, 54, 57, 60, 63], [69, 72, 75, 78, 81, 84, 87])),
  garment('longsleeve', 'Long sleeve tee', 'Long sleeve tees', 'Cooler mornings and winter training',
    body('S M L XL 2XL 3XL 4XL 5XL', [48.5, 52.5, 56.5, 60.5, 64.5, 68.5, 72.5, 76.5], [72, 75, 78, 81, 84, 87, 88, 89])),
  garment('hoodie', 'Hoodie', 'Hoodies', 'Team, leavers and event hoodies',
    body('XS S M L XL 2XL 3XL 4XL 5XL', [49, 52, 55, 58, 61, 64, 67, 70, 73], [69.5, 72, 74.5, 77, 79.5, 82, 84.5, 85.5, 86.5])),
  garment('crew', 'Crew jumper', 'Crew jumpers', 'Supporters, staff and coaches',
    body('XS S M L XL 2XL 3XL 4XL 5XL', [49.5, 52.2, 55.5, 58.5, 61.5, 64.5, 67.5, 70.5, 73.5], [69, 72, 75, 78, 81, 84, 87, 89, 91])),
  garment('cap', 'Cap', 'Caps', 'Finish the look',
    { sizes: ['One size'], rows: [['Around', 60], ['Height', 8.5]], tolerance: 1.5 }),
];

/** Same colour in the new garment, or black, which they all come in. */
export const matchColour = (style: GarmentStyle, name: string): GarmentColour =>
  style.colours.find(colour => colour.name === name) ?? style.colours.find(colour => colour.name === 'Black') ?? style.colours[0]!;

export const garmentPhoto = (colour: GarmentColour, back = false) => `assets/garments/${colour.image}${back ? '-back' : ''}.webp`;
