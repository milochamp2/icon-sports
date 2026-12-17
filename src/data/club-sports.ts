// The sport sections of the club shops. A sport appears once it has a club.
import { clubs } from './catalog';

const sportSections = [
  { id: 'football', sport: 'afl', name: 'Football', image: 'assets/category-afl.jpg', equipment: 'afl' },
  { id: 'cricket', sport: 'cricket', name: 'Cricket', image: 'assets/category-cricket.jpg', equipment: 'cricket' },
  { id: 'basketball', sport: 'basketball', name: 'Basketball', image: 'assets/category-basketball.jpg', equipment: 'basketball' },
  { id: 'netball', sport: 'netball', name: 'Netball', image: 'assets/teamwear-netball-uniforms-worn-on-court.jpg', equipment: 'netball' },
  { id: 'soccer', sport: 'soccer', name: 'Soccer', image: 'assets/category-soccer.png', equipment: 'soccer' },
  { id: 'rugby', sport: 'rugby', name: 'Rugby', image: 'assets/category-rugby.jpg', equipment: 'rugby' },
  { id: 'hockey', sport: 'hockey', name: 'Hockey', image: 'assets/category-hockey.jpg', equipment: 'hockey' },
  { id: 'baseball', sport: 'baseball', name: 'Baseball', image: 'assets/category-baseball-softball-t-ball.jpg', equipment: 'baseball-softball-t-ball' },
  { id: 'tennis', sport: 'tennis', name: 'Tennis', image: 'assets/category-racquet-sports.jpg', equipment: '' },
  { id: 'running', sport: 'running', name: 'Running', image: 'assets/category-athletics.jpg', equipment: 'athletics' },
  { id: 'fitness', sport: 'fitness', name: 'Fitness', image: 'assets/teamwear-performance-training-jacket.jpg', equipment: 'fitness' },
];

export const clubSports = sportSections
  .map(section => ({ ...section, href: `#clubs/${section.id}`, clubs: clubs.filter(club => club.sport === section.sport) }))
  .filter(section => section.clubs.length > 0);

export const clubSportOf = (sport: string) => clubSports.find(section => section.sport === sport);
