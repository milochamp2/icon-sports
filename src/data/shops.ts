// Club and school shops. Products, crests and size guides come from the .json files here, made by `npm run import:clubs`; names, colours and wording are edited here.
import type { Club, Product } from '../types';
import footballRows from './football.json';
import cricketRows from './cricket.json';
import basketballRows from './basketball.json';
import netballRows from './netball.json';
import moreRows from './more-clubs.json';
import schoolRows from './schools.json';

interface ShopRow {
  id: string;
  logo: string;
  sizeGuide: string;
  source: string;
  products: (Pick<Product, 'id' | 'name' | 'price' | 'image' | 'options' | 'description' | 'source'> & Pick<Product, 'priceFrom' | 'variantPrices'>)[];
}

/** id: [short name, type, main colour, second colour, sport if the group holds several] */
type Details = Record<string, [string, string, string, string, string?]>;

const FC = 'Football Club';
const FNC = 'Football Netball Club';
const CC = 'Cricket Club';
const PS = 'Primary School';
const BC = 'Basketball Club';
const NC = 'Netball Club';

const football: Details = {
  'east-ringwood-fc': ['East Ringwood', FC, '#174C98', '#9FC3F2'],
  'east-ringwood-jfc': ['East Ringwood Juniors', FC, '#174C98', '#9FC3F2'],
  'north-ringwood-fc': ['North Ringwood', FC, '#C62828', '#F0F0F0'],
  'mooroolbark-fc': ['Mooroolbark', FC, '#0B6B3A', '#EF9A3C'],
  'beaconsfield-fc': ['Beaconsfield', FC, '#15305E', '#F3B31B'],
  'scoresby-fnc': ['Scoresby', FNC, '#26292C', '#B9C0C5'],
  'emerald-fnc': ['Emerald', FNC, '#C9222B', '#F0F0F0'],
  'kilsyth-fnc': ['Kilsyth', FNC, '#C4161C', '#F0F0F0'],
  'blackburn-fnc': ['Blackburn', FNC, '#C4161C', '#D4D4D4'],
  'woori-yallock-fnc': ['Woori Yallock', FNC, '#2B2A26', '#F4C520'],
  'healesville-fnc': ['Healesville', FNC, '#C8202F', '#F0F0F0'],
  'dromana-jfnc': ['Dromana Juniors', 'Football & Netball Club', '#0E7A3B', '#F4C520'],
  'tyabb-fnc': ['Tyabb', FNC, '#14284F', '#F2B81C'],
  'wandin-fnc': ['Wandin', FNC, '#1E5FD0', '#D8232A'],
  'sale-fnc': ['Sale', FNC, '#26292C', '#E4E4E4'],
  'st-bedes-mentone-tigers': ['St Bedes/Mentone Tigers', 'Amateur Football Club', '#1C2A6B', '#F2B81C'],
  'parkdale-vultures': ['Parkdale Vultures', FNC, '#15366F', '#D8232A'],
  'southside-jfc': ['Southside', 'Junior Football Club', '#141C3A', '#D8232A'],
  'forest-hill-fc': ['Forest Hill', FC, '#1C6B45', '#E4E4E4'],
  'nunawading-fnc': ['Nunawading', FNC, '#6D1636', '#F2B81C'],
  'moorabbin-fc': ['Moorabbin Kangaroos', FC, '#1D6FC4', '#DCE6EE'],
  'templestowe-fc': ['Templestowe', FC, '#3A2272', '#D9D2EC'],
  'echuca-united-fnc': ['Echuca United', FNC, '#1A2C63', '#F2B81C'],
  'doncaster-east-fc': ['Doncaster East', FC, '#17204A', '#F2C21C'],
  'heatherton-fnc': ['Heatherton', FNC, '#26292C', '#E4E4E4'],
  'croydon-north-mloc': ['Croydon North MLOC', FC, '#1C4E8C', '#F08A24'],
  'aquinas-ocfc': ['Aquinas Old Collegians', FC, '#B01E33', '#1C7A45'],
};

const cricket: Details = {
  'balwyn-cricket-club': ['Balwyn', CC, '#2A1A86', '#F7C81C'],
  'east-burwood-cc': ['East Burwood', CC, '#1C1C1C', '#F7D23A'],
  'ferntree-gully-cc': ['Ferntree Gully', 'Footballers Cricket Club', '#1C1C1C', '#E43505'],
  'glen-alvie-cc': ['Glen Alvie', '& District Cricket Club', '#8A1F2B', '#CAB576'],
  'inverloch-cc': ['Inverloch', CC, '#180D52', '#D8252D'],
  'knoxfield-cc': ['Knoxfield', CC, '#57172F', '#E8D9DE'],
  'lilydale-cricket-club': ['Lilydale', CC, '#0657A8', '#F4DA36'],
  'longford-cc': ['Longford', CC, '#0A412E', '#E2B93B'],
  'middle-park-cc': ['Middle Park', CC, '#0B7A3B', '#E41C25'],
  'mooroolbark-cc': ['Mooroolbark', CC, '#072446', '#D6DEE8'],
  'mt-evelyn-cc': ['Mt Evelyn', CC, '#7A1418', '#E8D8D8'],
  'mulgrave-wheelers-hill-cc': ['Mulgrave-Wheelers Hill', CC, '#2A176A', '#F2B81C'],
  'norwood-cricket-club': ['Norwood', CC, '#3C2774', '#FEC83C'],
  'nyora-cc': ['Nyora', CC, '#6B0132', '#E8D9DE'],
  'preston-ycw-cc': ['Preston YCW', 'District Cricket Club', '#02214D', '#D60908'],
  'scoresby-cc': ['Scoresby', CC, '#1C1C1C', '#BDBDBD'],
  'seville-cc': ['Seville', CC, '#2E3194', '#FCEA06'],
  'st-davids-cc': ['St David’s', CC, '#14378A', '#A9C3E8'],
  'surrey-hills-cc': ['Surrey Hills', CC, '#A70203', '#EEDDDD'],
  'tyabb-cc': ['Tyabb', CC, '#751842', '#E8D3DD'],
  'wantirna-south-cc': ['Wantirna South', CC, '#085237', '#C93532'],
  'warranwood-cc': ['Warranwood', CC, '#1B6E3A', '#FBD11A'],
  'wurruk-cc': ['Wurruk', CC, '#1E7A3A', '#FCD344'],
};

const basketball: Details = {
  'lakers-bc': ['MLBC Lakers', BC, '#1F4FA8', '#F5E21B'],
  'rowville-rockets-bc': ['Rowville Rockets', BC, '#C9222B', '#E6E6E6'],
  'yarra-panthers-bc': ['Yarra Panthers', BC, '#0E1A33', '#6FB1E8'],
  'heat-bc': ['Heat', BC, '#1C1C1C', '#F26A1B'],
};

const netball: Details = {
  'coldstream-nc': ['Coldstream', NC, '#1C2F8C', '#F45FCB'],
  'healesville-na': ['Healesville', 'Netball Association', '#C4141C', '#F2DADA'],
  'spj-stars-nc': ['SPJ Stars', NC, '#7E1F2C', '#E0D3D5'],
  'st-thomas-nc': ['St Thomas Blackburn', NC, '#1565B5', '#BFE0FA'],
  'upper-yarra-na': ['Upper Yarra', 'Netball Association', '#3B2068', '#F0C838'],
  'wantirna-south-nc': ['Wantirna South', NC, '#127A3A', '#BFE3CF'],
};

const more: Details = {
  'sfnl-umpires': ['SFNL Umpires', 'Football Netball League Umpires', '#12397F', '#F0B6BA', 'afl'],
  'mines-hockey-club': ['Mines', 'Hockey Club', '#1F2F5C', '#C9D2E8', 'hockey'],
  'sale-baseball-club': ['Sale Rangers', 'Baseball Club', '#0A2150', '#F08A93', 'baseball'],
  'langwarrin-tennis-club': ['Langwarrin', 'Tennis Club', '#2C5AA0', '#C4D7F2', 'tennis'],
  'langwarrin-running-club': ['Langwarrin', 'Running Club', '#14262E', '#38C6DF', 'running'],
  'crossfit-bayswater': ['CrossFit Bayswater', 'Gym', '#222C33', '#C9D2D6', 'fitness'],
  'hyperfit': ['Hyperfit', 'Gym', '#1C1C1C', '#BDBDBD', 'fitness'],
};

const schools: Details = {
  'badger-creek-ps': ['Badger Creek', PS, '#B5151B', '#E8E8E8'],
  'bayswater-sc': ['Bayswater', 'Secondary College', '#0B3A5B', '#C9A75A'],
  'beaumaris-sc': ['Beaumaris', 'Secondary College', '#1F8FB0', '#9FDCEB'],
  'botanic-ridge-ps': ['Botanic Ridge', PS, '#1E6FA8', '#E66A46'],
  'doveton-college': ['Doveton', 'College', '#0A344A', '#BE6984'],
  'grayling-ps': ['Grayling', PS, '#1F5FA8', '#F1595C'],
  'great-ryrie-ps': ['Great Ryrie', PS, '#1A2BA8', '#F2D21B'],
  'john-henry-ps': ['John Henry', PS, '#1C1C1C', '#BDBDBD'],
  'karoo-ps': ['Karoo', PS, '#0B6B3E', '#BFE3CF'],
  'mernda-central': ['Mernda Central', 'P-12 College', '#0A8F8A', '#7FD9D4'],
  'ngayuk-college': ['Ngayuk', 'College', '#6C0229', '#E2C9C9'],
};

// Shop window order: the things most people come for go first.
const shelves: Record<string, RegExp[]> = {
  afl: [/hoodie/i, /retro/i, /warm-up|training top/i, /1\/4|quarter zip/i, /polo/i, /puffer/i, /subzero/i, /singlet/i, /shorts?\b/i, /jacket|vest/i, /crew|jumper/i, /pants?\b/i, /tee|t-shirt/i, /bag|backpack/i],
  cricket: [/one.?day|1 day/i, /two.?day|2 day/i, /playing (top|shirt)|playing vest/i, /reversible|vest/i, /pants?\b/i, /warm-up|training top/i, /hoodie/i, /retro/i, /singlet/i, /shorts?\b/i, /polo/i, /jacket|jumper/i, /cap|hat/i, /bag|backpack/i],
  basketball: [/^(basketball )?singlet|basketball singlet/i, /hoodie/i, /basketball shorts/i, /warm-up|training top/i, /singlet/i, /tee|t-shirt/i, /shorts?\b/i, /jacket|vest|crew/i, /polo/i, /sock/i, /cap|beanie/i, /bag|backpack/i],
  netball: [/dress/i, /hoodie/i, /warm-up|playing|game day/i, /jacket|vest|zip|crew/i, /singlet/i, /shorts?\b/i, /polo/i, /beanie|scarf/i, /bag|backpack/i],
  other: [/hoodie/i, /playing|rangers|club singlet|running top/i, /warm-up|training/i, /singlet|crop/i, /jacket|vest|zip|crew/i, /tee|t-shirt/i, /polo/i, /shorts?\b|skort/i, /pants?\b/i, /cap|beanie|visor/i, /sock/i, /bag|backpack/i],
  school: [/house polo/i, /grade 6/i, /polo|shirt/i, /zip|jumper|hoodie/i, /jacket/i, /vest/i, /shorts?\b/i, /hat/i],
};
function shelfPlace(sport: string, name: string) {
  const shelf = shelves[sport] ?? shelves.other;
  const place = shelf.findIndex(pattern => pattern.test(name));
  // Students’ items come before staff wear.
  return (place < 0 ? shelf.length : place) + (/\bstaff\b/i.test(name) ? 100 : 0);
}

const isStaff = (product: { name: string }) => /\bstaff\b/i.test(product.name);

function describe(sport: string, shortName: string, type: string, row: ShopRow) {
  if (sport !== 'school') return `Official ${shortName} kit for players, families and supporters.`;
  const staff = row.products.some(isStaff), students = row.products.some(product => !isStaff(product));
  return `Official ${shortName} ${type} wear for ${staff && students ? 'students and staff' : staff ? 'staff' : 'students'}.`;
}

function build(rows: ShopRow[], details: Details, groupSport: string): { clubs: Club[]; products: Product[] } {
  const clubs = rows.map(row => {
    if (!details[row.id]) throw new Error(`Add ${row.id} to the shop details in src/data/shops.ts`);
    const [shortName, type, color, secondaryColor, sport = groupSport] = details[row.id];
    return {
      id: row.id, name: `${shortName} ${type}`, shortName, type, sport, color, secondaryColor, logo: row.logo,
      description: describe(sport, shortName, type, row),
      source: row.source,
      deliveryNote: 'Free collection from ICON Sports Melbourne, Mitcham, or $20 home delivery.',
      shippingPrice: 20,
      ...(row.sizeGuide ? { sizeGuide: row.sizeGuide } : {}),
    };
  });
  const products = rows.flatMap(row => { const sport = details[row.id][4] ?? groupSport; return [...row.products]
    .sort((a, b) => shelfPlace(sport, a.name) - shelfPlace(sport, b.name))
    .map(product => ({
      ...product, category: 'teamwear', sport, club: row.id, personalisable: false, details: [],
      // The store offers clothing sizes on some bags.
      options: /\bbags?\b|backpack|kit ?bag/i.test(product.name) ? [] : product.options,
      ...(/\bbags?\b|backpack|kit ?bag/i.test(product.name) ? { variantPrices: undefined, priceFrom: undefined } : {}),
    })); });
  return { clubs, products };
}

const footballShops = build(footballRows as ShopRow[], football, 'afl');
const cricketShops = build(cricketRows as ShopRow[], cricket, 'cricket');
const basketballShops = build(basketballRows as ShopRow[], basketball, 'basketball');
const netballShops = build(netballRows as ShopRow[], netball, 'netball');
const moreShops = build(moreRows as ShopRow[], more, 'fitness');
const schoolShops = build(schoolRows as ShopRow[], schools, 'school');

export const footballClubs = footballShops.clubs;
export const footballProducts = footballShops.products;
export const cricketClubs = cricketShops.clubs;
export const cricketProducts = cricketShops.products;
/** Basketball, netball and the sports with one or two clubs. */
export const otherClubs = [...basketballShops.clubs, ...netballShops.clubs, ...moreShops.clubs];
export const otherClubProducts = [...basketballShops.products, ...netballShops.products, ...moreShops.products];
export const schoolClubs = schoolShops.clubs;
export const schoolProducts = schoolShops.products;

export const isSchool = (club: Pick<Club, 'sport'>) => club.sport === 'school';
