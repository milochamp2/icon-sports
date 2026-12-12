import type { Department } from '../types';
import { sports } from './catalog';

export interface Section {
  id: Department;
  name: string;
  href: string;
  /** Photos shown side by side in the page banner. */
  banner: string[];
}

export const sections: Section[] = [
  { id: 'sport', name: 'Sport', href: '#equipment', banner: ['assets/category-afl.jpg', 'assets/category-soccer.png', 'assets/teamwear-netball-uniforms-worn-on-court.jpg', 'assets/category-volleyball.png', 'assets/category-cricket.jpg'] },
  { id: 'fitness', name: 'Fitness', href: '#equipment/fitness', banner: ['assets/category-athletics.jpg', 'assets/hero-team-training.jpg', 'assets/teamwear-performance-training-jacket.jpg', 'assets/category-swimming.jpg', 'assets/category-basketball.jpg'] },
  { id: 'play', name: 'Games & play', href: '#equipment/play', banner: ['assets/category-handball.jpg', 'assets/category-badminton.jpg', 'assets/hero-team-training.jpg', 'assets/category-golf.jpg', 'assets/category-baseball-softball-t-ball.jpg'] },
  { id: 'accessories', name: 'Accessories', href: '#equipment/accessories', banner: ['assets/category-rugby.jpg', 'assets/subcategory-coaches-boards.jpg', 'assets/hero-team-training.jpg', 'assets/category-racquet-sports.jpg', 'assets/category-afl.jpg'] },
];

/** Store "sports" that are really equipment types, so they are not offered as a sport to shop by. */
const notSports = ['fitness', 'fun-games', 'ground-marking', 'ribbons-medals', 'storage', 'clothing'];
export const shopSports = sports.filter(sport => !notSports.includes(sport.id));

/** Action photos. Some have white bars above and below; the zoom crops them out. */
const photoZoom: Record<string, number> = {
  'category-athletics': 1.6, 'category-badminton': 2.15, 'category-baseball-softball-t-ball': 1.62, 'category-basketball': 2.1,
  'category-golf': 1.4, 'category-racquet-sports': 1.85, 'category-rugby': 1.58, 'category-soccer': 1.7, 'category-swimming': 1.85,
  'category-volleyball': 1.75, 'category-waterpolo': 1.75, 'category-afl': 1.1, 'category-cricket': 1, 'category-handball': 1,
  'subcategory-coaches-boards': 1.3,
};

const photoName = (image: string) => image.split('/').pop()?.replace(/\.\w+$/, '') ?? '';
export const zoomFor = (image: string): number => photoZoom[photoName(image)] ?? 1;

/** The photo for a sport, and whether it is an action scene or a product on white. */
export function sportPhoto(id: string): { image: string; scene: boolean } {
  if (id === 'netball') return { image: 'assets/teamwear-netball-uniforms-worn-on-court.jpg', scene: true };
  const image = sports.find(sport => sport.id === id)?.image ?? '';
  return { image, scene: photoName(image) in photoZoom };
}
