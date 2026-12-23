// Equipment range for the shop. Products come from two generated files; edit the rules below, not the JSON.
// - equipment.json: ICON's online store (`npm run import:equipment`), for photos, descriptions and options.
// - price-list.json: ICON's price list (`npm run import:prices`). For every sport ICON has finished, only the
//   price list is shown, at its RRP. Other sports show the store's products until ICON sends their list.
import type { Category, Department, Product } from '../types';
import rows from './equipment.json';
import priceList from './price-list.json';

interface EquipmentRow {
  id: string;
  name: string;
  price: number;
  category: string;
  sports: string[];
  image: string;
  options: Product['options'];
  variantPrices?: { options: Record<string, string>; price: number }[];
  description: string;
  source: string;
  sku?: string;
}

interface PriceListRow { code: string; name: string; unit: string; price: number; sport: string; group: string }

interface EquipmentType {
  id: string;
  name: string;
  department: Department;
  /** Name of the product whose photo represents the type. Defaults to the first product with a photo. */
  cover?: string;
  /** Store categories that only hold this type of product. */
  from?: string[];
  /** Sorts everything else by product name. The first match in the list wins. */
  match?: RegExp;
}

// The store's own categories mix products together ("accessories" alone holds 73 unrelated items),
// so clean store categories are mapped directly and the rest are sorted by name.
const types: EquipmentType[] = [
  // Accessories
  { id: 'whistles', name: 'Whistles', department: 'accessories', cover: 'Regent Chrome Whistle with Lanyard', from: ['whistles'], match: /whistle/i },
  { id: 'coaching-boards', name: 'Coaching boards', department: 'accessories', cover: 'AFL Coaches Board Large 36cm x 46cm', from: ['coaches-boards'], match: /coach|magnets?\b/i },
  { id: 'bags', name: 'Bags', department: 'accessories', cover: 'Large Ball Carry Bags', from: ['bags', 'carry-bags'], match: /\bbags?\b(?! set)/i },
  { id: 'bibs', name: 'Bibs & training singlets', department: 'accessories', cover: 'SSA Sports Mesh Bibs', from: ['bibs', 'mesh-bibs'], match: /\bbibs?\b|training singlet|safety vest/i },
  { id: 'ball-inflation', name: 'Ball inflation', department: 'accessories', cover: 'Double Action Pump', from: ['pumps-inflation'], match: /\bpump\b|inflation needle|air compressor/i },
  { id: 'drink-bottles', name: 'Drink bottles', department: 'accessories', cover: 'Drink Bottle Carrier-3 Sizes', from: ['drink-bottles-holders'], match: /bottle/i },
  { id: 'first-aid', name: 'First aid', department: 'accessories', cover: 'Sports Action First Aid Kit', from: ['tape-first-aid'], match: /first aid/i },
  { id: 'starting-equipment', name: 'Starting equipment', department: 'accessories', cover: 'Starter Block School-Junior', match: /start(er|ing) block|gas horn|siren|megaphone/i },
  { id: 'timers-scoring', name: 'Timers & scoring', department: 'accessories', cover: 'Basic Stopwatch A1000', from: ['stopwatch-timers'], match: /timer|counter|score|stopwatch/i },
  { id: 'umpiring', name: 'Umpiring', department: 'accessories', cover: 'AFL Goal Umpire Flags with Grip', match: /umpire|referee|linesman|official flags/i },
  { id: 'measuring', name: 'Measuring', department: 'accessories', from: ['measuring'], match: /measuring/i },
  { id: 'post-pads', name: 'Post pads', department: 'accessories', from: ['post-padding'], match: /post padding|post guard/i },
  { id: 'ribbons', name: 'Ribbons', department: 'accessories', cover: 'Placing Ribbons', from: ['ribbons-pinned-medals'] },
  { id: 'bands', name: 'Headbands & wristbands', department: 'accessories', match: /head ?band|wrist ?band|arm ?bands?/i },
  { id: 'socks', name: 'Socks', department: 'accessories', match: /\bsocks?\b/i },

  // Fitness
  { id: 'agility', name: 'Speed & agility', department: 'fitness', cover: 'Patrick Speed Hurdles', from: ['speed-hurdles'], match: /agility|parachute|passing arch|pole set|mann?[ei]quin|hands up|court vision|foot armour/i },
  { id: 'rebounders', name: 'Rebounders & targets', department: 'fitness', match: /rebounder|trampoline|target(?! man)/i },
  { id: 'mats', name: 'Mats', department: 'fitness', cover: 'Ringmaster Yoga Mat', from: ['mats'], match: /\bmats?\b/i },
  { id: 'gymnastics', name: 'Gymnastics', department: 'fitness', match: /beatboard|foam vault|foam beam|gym clubs/i },
  { id: 'strength', name: 'Strength & weights', department: 'fitness', cover: 'Rubber Hex Dumbbells', from: ['weights'], match: /aqua dumbell|dumbell|kettle|medicine ball|resistance bands|battle rope|skipping rope|focus pads/i },
  { id: 'recovery', name: 'Recovery & balance', department: 'fitness', from: ['yoga-recovery'], match: /foam roller(?! exercise)|gym ball|fitness ball|balance board/i },
  { id: 'cardio', name: 'Cardio machines', department: 'fitness', match: /rower|spin bike|treadmill|cross trainer/i },
  { id: 'fitness-testing', name: 'Fitness testing', department: 'fitness', cover: 'Sit N Reach', from: ['fitness-physiology-testing'], match: /dynamometer|body fat|performance tracker/i },
  { id: 'exercise-charts', name: 'Exercise charts', department: 'fitness', from: ['exercise-fitness'] },

  // Games & play
  { id: 'hoops', name: 'Hoops', department: 'play', cover: 'Solid Hoops', from: ['hula-hoops'], match: /hoop/i },
  { id: 'bean-bags', name: 'Bean bags', department: 'play', from: ['bean-bags'] },
  { id: 'soft-balls', name: 'Soft play balls', department: 'play', from: ['gator-skin-balls'] },
  { id: 'throw-catch', name: 'Throw & catch', department: 'play', cover: 'Scoop Ball', from: ['throwing-catching', 'fun-games'] },
  { id: 'games', name: 'Games', department: 'play', cover: '10 Pin Bowling Set', from: ['indoor-outdoor-games'], match: /velcro bands/i },
  { id: 'darts', name: 'Darts', department: 'play', from: ['darts'] },
  { id: 'golf', name: 'Golf', department: 'play', from: ['golf'] },

  // Sport
  { id: 'balls', name: 'Balls', department: 'sport', cover: 'SSA Leather Football', from: ['balls', 'footballs', 'kookaburra-footballs', 'soccer-balls', 'basketballs', 'netballs', 'union', 'touch'], match: /water polo ball|official? ball|offical ball|official ball|cricket ball|squash ball|racketball canned|handball s$/i },
  { id: 'shuttles', name: 'Shuttles', department: 'sport', from: ['shuttles'] },
  { id: 'stumps', name: 'Stumps', department: 'sport', from: ['stumps'], match: /stumps|wicket$/i },
  { id: 'bases-tees', name: 'Bases & tees', department: 'sport', from: ['bases'], match: /\btees?\b|tee ?ball|superbase/i },
  { id: 'grips', name: 'Grips', department: 'sport', match: /grip/i },
  { id: 'bats-racquets', name: 'Bats & racquets', department: 'sport', cover: 'Alliance Eclipse 5 Star Table Tennis Bat', from: ['bats', 'racquets'], match: /\bbat\b|racquet(?! stand)|racket |cricket set/i },
  { id: 'gloves', name: 'Gloves', department: 'sport', from: ['gloves'], match: /gloves|keeping inners/i },
  { id: 'goals', name: 'Goals', department: 'sport', cover: 'Portable AFL Goals with Bases', from: ['soccer-goals', 'portable-goals'], match: /\bgoal\b/i },
  { id: 'nets-posts', name: 'Nets & posts', department: 'sport', cover: 'Tennis Net', from: ['nets', 'net-posts'], match: /\bnet\b(?! hanger)|corner post|netball stand|25 ?kg weight/i },
  { id: 'tables', name: 'Tables & surrounds', department: 'sport', from: ['tables'] },
  { id: 'protective', name: 'Protective gear', department: 'sport', cover: 'Baseball Helmet with Strap', from: ['protective-equipment', 'protective'], match: /helmet|mouthguard|shinguard|knee pad|thigh (guard|pad)|protector/i },
  { id: 'bump-pads', name: 'Bump pads & tackle bags', department: 'sport', from: ['bump-pads'], match: /tackle/i },
  { id: 'hurdles', name: 'Hurdles', department: 'sport', from: ['hurdles'], match: /hurdle/i },
  { id: 'high-jump', name: 'High jump', department: 'sport', from: ['high-jump'] },
  { id: 'throws', name: 'Throws', department: 'sport', cover: 'Discus - Wooden 1000g', from: ['javelins', 'discuss', 'shot-put'] },
  { id: 'relay', name: 'Relay batons', department: 'sport', from: ['relay-batons'] },
  { id: 'swimming', name: 'Swimming', department: 'sport', cover: 'Pool Buoy Regular - 5 Layer', from: ['goggles', 'swim-caps'], match: /pool|snorkel|\bfin\b|nose clip|hand paddle|ear plug|swim cap|silicone swim|waterpolo cap|watergoal/i },

  // Checked last so "Batting Cone", "Racquet Stand" and similar names reach a closer match first.
  { id: 'markers-cones', name: 'Markers & cones', department: 'accessories', cover: 'Cone Markers', match: /marker|\bcones?\b|\bdomes?\b/i },
  { id: 'storage', name: 'Storage', department: 'accessories', cover: '240 Ltr Storage Bin', from: ['ball-carts-and-racks', 'storage'], match: /storage|bucket|basket$|racquet stand|hanger/i },
  { id: 'sets-kits', name: 'Sets & kits', department: 'sport', match: /\b(set|kit)\b/i },
  { id: 'other', name: 'More accessories', department: 'accessories' },
];

// Products whose store category or name points to the wrong type.
const corrections: Record<string, string> = {
  '20 Litre Bucket Only': 'storage',
};

// Spelling mistakes in the store's product names.
const spelling: [RegExp, string][] = [
  [/Fiirst/g, 'First'], [/Tappered/g, 'Tapered'], [/Laynard/g, 'Lanyard'], [/Synthtic/g, 'Synthetic'], [/Dumbell/g, 'Dumbbell'], [/Offical/g, 'Official'],
  [/Maniquin/g, 'Mannequin'], [/Bowenet/g, 'Bownet'], [/Portbale/g, 'Portable'], [/Kookaburraa/g, 'Kookaburra'], [/Mikassa/g, 'Mikasa'], [/Criket/g, 'Cricket'],
  [/Uion/g, 'Union'], [/Hndball/g, 'Handball'], [/Modifield/g, 'Modified'], [/Phamtom/g, 'Phantom'], [/Tacle/g, 'Tackle'], [/Vollyball/g, 'Volleyball'],
  [/Womans/g, 'Women’s'], [/Carry Creates/g, 'Carry Crates'], [/Aerobi /g, 'Aerobie '], [/\bAfl\b/g, 'AFL'], [/Discuss\b/g, 'Discus'],
  [/Champro Chest guard/g, 'Champro Chest Guard'], [/\bJNR\b/g, 'Junior'], [/\bSNR\b/g, 'Senior'],
];
const correctName = (name: string) => spelling.reduce((text, [wrong, right]) => text.replace(wrong, right), name);

/** Which type a store product is. Anything unrecognised is listed under "More accessories". */
export function equipmentType(storeCategory: string, name: string): string {
  return corrections[name]
    ?? types.find(type => type.from?.includes(storeCategory))?.id
    ?? types.find(type => type.match?.test(name))?.id
    ?? 'other';
}

/** ICON's groups, such as "AFL/footballs", and the type each one is listed under. Others go by product name. */
const groupTypes: [RegExp, string][] = [
  [/coach/, 'coaching-boards'], [/sock/, 'socks'], [/shuttle/, 'shuttles'], [/post padding/, 'post-pads'], [/\bgoals$/, 'goals'],
  [/umpire/, 'umpiring'], [/discus|shot put|javelin/, 'throws'], [/measuring/, 'measuring'], [/high jump/, 'high-jump'],
  [/starting/, 'starting-equipment'], [/hurdle/, 'hurdles'], [/relay/, 'relay'], [/racquets|\bbats\b/, 'bats-racquets'],
  [/nets/, 'nets-posts'], [/stumps/, 'stumps'], [/bases|stands/, 'bases-tees'], [/helmet|catchers|legguards|goalie/, 'protective'],
  [/gloves/, 'gloves'], [/\bbags\b/, 'bags'], [/storage/, 'storage'], [/weights|dumbbells|kettlebells|medicine balls|resistance/, 'strength'],
  [/stopwatches|timers/, 'timers-scoring'], [/\bmats\b/, 'mats'], [/physiology/, 'fitness-testing'], [/juggling/, 'throw-catch'], [/balls$/, 'balls'],
];

/** Codes such as "SSAFUN033" on the price list are "BUFFUN033" or "FUN033" on the store. */
const codeKey = (code: string) => code.toUpperCase().replace(/\s+/g, '').replace(/^(SSA|BUF)/, '');

const fromStore = (row: EquipmentRow): Product => ({
  id: row.id,
  name: correctName(row.name),
  price: row.price,
  category: equipmentType(row.category, row.name),
  sport: row.sports[0] ?? '',
  sports: row.sports,
  image: row.image,
  club: null,
  options: row.options,
  personalisable: false,
  description: row.description,
  details: [],
  source: row.source,
  variantPrices: row.variantPrices,
  priceFrom: Boolean(row.variantPrices),
});

const storeRows = rows as EquipmentRow[];
const finished = new Set<string>(priceList.finishedSports);
const byCode = new Map(storeRows.flatMap(row => row.sku ? [[codeKey(row.sku), row] as const] : []));

/** A product from ICON's price list. Where the store has the same code, it lends its photo and description. */
function fromPriceList(item: PriceListRow): Product {
  const store = byCode.get(codeKey(item.code));
  // A store product sold in several sizes at different prices is one size on the price list, so only its photo is used.
  const sameItem = store && !store.variantPrices;
  const name = correctName(item.name);
  const unit = item.unit && !name.toLowerCase().includes(item.unit.toLowerCase()) ? ` (${item.unit})` : '';
  const sports = [item.sport, ...(store?.sports ?? []).filter(sport => sport !== item.sport && !finished.has(sport))];
  return {
    id: sameItem ? store.id : `list-${item.code.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    name: name + unit,
    price: item.price,
    category: groupTypes.find(([pattern]) => pattern.test(item.group))?.[1] ?? equipmentType('', name),
    sport: item.sport,
    sports,
    image: store?.image ?? '',
    club: null,
    options: sameItem ? store.options : [],
    personalisable: false,
    description: store?.description ?? '',
    details: [],
    source: sameItem ? store.source : '',
  };
}

// The price list gives a few different products the same code, so the second one gets its own id.
const seen = new Map<string, number>();
const listed = (priceList.products as PriceListRow[]).map(fromPriceList).map(product => {
  const count = (seen.get(product.id) ?? 0) + 1;
  seen.set(product.id, count);
  return count === 1 ? product : { ...product, id: `${product.id}-${count}`, source: '' };
});
const listedIds = new Set(listed.map(product => product.id));

const later = new Set(priceList.laterCodes);

/** The store's products, without those on the price list or only in sports the price list now covers.
 * General gear the spreadsheet files elsewhere, such as pumps, stays in the shop without those sports. */
const storeOnly = storeRows
  .filter(row => !listedIds.has(row.id))
  .filter(row => !row.sports.length || row.sports.some(sport => !finished.has(sport)) || (row.sku && later.has(codeKey(row.sku))))
  .map(row => fromStore({ ...row, sports: row.sports.filter(sport => !finished.has(sport)) }));

export const equipment: Product[] = [...listed, ...storeOnly];

export const categories: Category[] = types
  .map(({ id, name, department, cover }) => ({
    id, name, department,
    image: (equipment.find(product => product.name === cover && product.image) ?? equipment.find(product => product.category === id && product.image))?.image ?? '',
  }))
  // "More accessories" stays at the end of the list.
  .sort((a, b) => Number(a.id === 'other') - Number(b.id === 'other') || a.name.localeCompare(b.name));
