import { useEffect, useState } from 'react';
import { Asterisk, ChevronDown, Plus, Palette, Truck, Headphones, ShieldCheck, Shirt, Trophy, School, Sparkles, Layers3 } from 'lucide-react';
import type { Product } from '../types';
import { clubs, products, sports } from '../data/catalog';
import { clubSports } from '../data/club-sports';
import { zoomFor } from '../data/sections';
import { TileRow } from '../components/TileRow';
import '../styles/shop.css';
import '../styles/clubs.css';
import '../styles/printing.css';
import { asset } from '../lib/catalog';
import { ProductCard } from '../components/ProductCard';
import { Marquee, Reveal, useReducedMotion } from '../components/Motion';

/** Home page photos, shown one after another. `at` frames each one behind the heading. */
const heroSlides = [
  { image: 'hero.jpg', at: '62% 30%', alt: 'Two people in ICON Bears teamwear in a stadium tunnel at night' },
  { image: 'hero-lakers-team.jpg', at: '50% 30%', alt: 'MLBC Lakers junior basketball team and coaches in their ICON kit' },
  { image: 'hero-mitcham-tee.jpg', at: '50% 45%', alt: 'Black and gold Mitcham Tigers football top made by ICON' },
  { image: 'hero-blaze-netball.jpg', at: '55% 8%', alt: 'Two Blaze netballers in ICON rugby jumpers on court' },
  { image: 'hero-pakenham-jacket.jpg', at: '50% 40%', alt: 'Maroon, gold and navy Pakenham Lions jacket made by ICON' },
];
const SLIDE_SECONDS = 6;

interface HomePageProps {
  onSelect: (product: Product) => void;
  motionPaused: boolean;
  onMotionToggle: () => void;
}

export function HomePage({ onSelect, motionPaused, onMotionToggle }: HomePageProps) {
  const reducedMotion = useReducedMotion();
  const [slide, setSlide] = useState(0);
  const playing = !motionPaused && !reducedMotion;
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setSlide(current => (current + 1) % heroSlides.length), SLIDE_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, slide]);
  const featuredNames = ['SSA Leather Football', 'SSA Sports Mesh Bibs', 'AFL Coaches Board', 'Traffic Cone Pole Set'];
  const featured = featuredNames.map(name => products.find(product => !product.club && product.name.includes(name))).filter((product): product is Product => !!product);
  const collection = ['east-ringwood-fc', 'beaconsfield-fc'].map(id => clubs.find(club => club.id === id)).filter(club => club !== undefined);
  const sportTiles = clubSports.map(section => ({ name: section.name, href: section.href, image: section.image, scene: true, zoom: zoomFor(section.image) }));
  const crestRows = clubSports.filter(section => section.clubs.length > 2).map(section => ({ ...section, tiles: section.clubs.map(club => ({ name: club.shortName, href: `#club/${club.id}`, image: club.logo })) }));
  const schoolTiles = clubs.filter(club => club.sport === 'school').map(club => ({ name: club.shortName, href: `#club/${club.id}`, image: club.logo }));
  const goToSports = () => document.getElementById('shop-by-sport')?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
  return <>
    <section className="home-hero" aria-labelledby="hero-title">
      <div className="hero-image-wrap"><div className="hero-slides" style={{ transform: `translateX(${-slide * 100}%)` }}>
        {heroSlides.map((item, index) => <img key={item.image} className="hero-image" src={asset(`assets/${item.image}`)} alt={index === slide ? item.alt : ''} aria-hidden={index !== slide} style={{ objectPosition: item.at }} {...(index === 0 ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} />)}
      </div></div>
      <div className="hero-gridlines" aria-hidden="true" />
      <div className="container hero-content">
        <div className="hero-eyebrow"><span /> EQUIPPED FOR EVERY MOMENT</div>
        <h1 id="hero-title"><span>Your team.</span><span>Your colours.</span><span className="hero-accent">Your edge<span className="period">.</span></span></h1>
        <p>For the training nights. The big games.<br />The teams that feel like family.<br /><strong>We’re in your corner.</strong></p>
        <div className="hero-buttons"><a href="#equipment" className="btn btn-primary">Shop sports equipment</a><a href="#clubs" className="btn btn-glass">Club shops</a><a href="#schools" className="btn btn-glass">School shops</a></div>
        <div className="hero-footer"><button className="hero-scroll" onClick={goToSports}><span className="scroll-circle"><ChevronDown size={18} /></span>EXPLORE YOUR GAME</button><span className="hero-location">MELBOURNE, AUSTRALIA<span>LOCAL KNOWLEDGE. EVERY LEVEL.</span></span>
          <div className="hero-dots" role="group" aria-label="Photos">{heroSlides.map((item, index) => <button type="button" key={item.image} aria-label={`Photo ${index + 1} of ${heroSlides.length}`} aria-current={index === slide ? 'true' : undefined} onClick={() => setSlide(index)}><span /></button>)}</div></div>
      </div>
      <div className="hero-side-note" aria-hidden="true">PREPARE. PERFORM. REPEAT.</div>
      <a href="#teamwear" className="hero-story"><span className="hero-story-icon"><Shirt size={26} strokeWidth={1.5} /></span><span>More than a uniform.<strong>A sense of belonging.</strong></span><Plus size={20} /></a>
    </section>

    <Marquee words={['Made for your game', 'Worn with pride', 'Back your team', 'Make your mark']} paused={motionPaused} onToggle={onMotionToggle} />

    <div className="service-strip"><div className="container service-grid">{[
      { icon: ShieldCheck, title: 'Gear for every level', text: 'From first training to finals' },
      { icon: Palette, title: 'Your colours. Your club.', text: 'Custom teamwear & branding' },
      { icon: Truck, title: 'Delivered or collected', text: 'Local pickup in Mitcham' },
      { icon: Headphones, title: 'A team behind your team', text: 'Real people. Real support.' },
    ].map(item => <div className="service-item" key={item.title}><item.icon size={26} strokeWidth={1.5} /><div><strong>{item.title}</strong><span>{item.text}</span></div></div>)}</div></div>

    <section className="section sport-section" id="shop-by-sport"><div className="container">
      <Reveal><div className="section-heading"><div><span className="eyebrow">FIND YOUR GAME</span><h2 className="section-title">Big on every sport.</h2></div><a href="#equipment" className="text-link">Explore all sports<Plus size={18} /></a></div></Reveal>
      <div className="home-sport-grid">{sports.slice(0, 6).map((sport, index) => <Reveal key={sport.id} delay={index * 55}><a className={`home-sport-card sport-${sport.id}`} href={`#equipment/${sport.id}`}><div className="sport-image"><img src={asset(sport.image)} alt={`${sport.name} equipment`} loading="lazy" /><span className="sport-plus"><Plus size={20} /></span></div><div className="sport-card-label"><h3>{sport.name}</h3><span>Find your essentials</span></div></a></Reveal>)}</div>
    </div></section>

    <section className="section featured-section"><div className="container">
      <Reveal><div className="section-heading"><div><span className="eyebrow">THE TEAM SHEET</span><h2 className="section-title">Everyday essentials.<br /><span className="muted-heading">Game-day favourites.</span></h2></div><div className="heading-aside"><p>The gear that keeps your club moving.<br />Ready for the next session.</p><a href="#equipment/all" className="text-link">Shop all equipment<Plus size={18} /></a></div></div></Reveal>
      <div className="product-grid home-products">{featured.map((product, index) => <Reveal key={product.id} delay={index * 70}><ProductCard product={product} onSelect={onSelect} /></Reveal>)}</div>
    </div></section>

    <section className="home-clubs"><div className="container">
      <Reveal><div className="section-heading"><div><span className="eyebrow">CLUB SHOPS</span><h2 className="section-title">Your club.<br /><span className="outline-heading">Your own shop.</span></h2></div><div className="heading-aside"><p>Your club colours. Your official gear.<br />A home for the whole team.</p><a href="#clubs" className="btn btn-outline-light">Find your club</a></div></div></Reveal>
      <div className="club-story-grid">{collection.map((club, index) => {
        const garment = products.find(product => product.club === club.id && /warm-up top|hoodie/i.test(product.name));
        return <Reveal key={club.id} delay={index * 100}><a href={`#club/${club.id}`} className="club-story" style={{ background: club.color }}>
          <div className="club-story-top"><img className="club-story-crest" src={asset(club.logo)} alt={`${club.shortName} crest`} /><span className="club-story-label">OFFICIAL CLUB COLLECTION</span></div>
          <div className="club-story-garment">{garment && <img src={asset(garment.image)} alt={`${club.shortName} teamwear`} loading="lazy" />}</div>
          <span className="club-watermark" aria-hidden="true">{club.shortName.split(' ')[0].toUpperCase()}</span>
          <div className="club-story-bottom"><div><span className="eyebrow">{club.type}</span><h3>{club.shortName}</h3></div><span className="club-shop-link">Shop your club<Plus size={18} /></span></div>
        </a></Reveal>;
      })}</div>
      <div className="home-crests"><h3>Shop by sport</h3><TileRow tiles={sportTiles} label="sports" /></div>
      {crestRows.map(row => <div className="home-crests" key={row.id}><h3>{row.name}<a href={row.href}>All {row.name.toLowerCase()} clubs</a></h3><TileRow tiles={row.tiles} label={`${row.name.toLowerCase()} clubs`} /></div>)}
    </div></section>

    <section className="section home-schools"><div className="container">
      <Reveal><div className="section-heading"><div><span className="eyebrow">FOR SCHOOLS</span><h2 className="section-title">Uniforms and equipment.<br /><span className="muted-heading">One school account.</span></h2></div><div className="heading-aside"><p>School shops for students and staff, and every piece of sports equipment your school needs.</p><a href="#schools" className="btn btn-outline">See school shops</a></div></div></Reveal>
      <div className="home-schools-grid">
        <Reveal><a href="#schools" className="home-school-card"><span className="eyebrow">SCHOOL SHOPS</span><h3>Uniforms, house polos and staff wear</h3><div className="home-school-crests">{schoolTiles.slice(0, 8).map(tile => <img key={tile.href} src={asset(tile.image)} alt={tile.name} loading="lazy" />)}</div><span className="club-shop-link">Find your school<Plus size={18} /></span></a></Reveal>
        <Reveal delay={100}><a href="#equipment" className="home-school-card is-equipment"><span className="eyebrow">SPORTS EQUIPMENT</span><h3>PE, sport and play, delivered</h3><img className="home-school-photo" src={asset('assets/category-athletics.jpg')} alt="" loading="lazy" /><span className="club-shop-link">Shop equipment<Plus size={18} /></span></a></Reveal>
        <Reveal delay={200}><a href="#quote?type=school" className="home-school-card is-account"><span className="eyebrow">SCHOOL ACCOUNTS</span><h3>Charge it to your school account</h3><p>Pay by purchase order or invoice at checkout, or by card. Send Andy your list for a bulk quote.</p><span className="club-shop-link">Get a school quote<Plus size={18} /></span></a></Reveal>
      </div>
    </div></section>

    <section className="home-print" aria-labelledby="home-print-title"><div className="container">
      <Reveal><span className="eyebrow">IN-HOUSE PRINTING</span><h2 className="section-title" id="home-print-title">Got a logo?<br />We’ll print it.</h2><p>Tees, singlets, hoodies and more, printed by our own team in Mitcham. 1–2 week turnaround. Add your logo and see it on the garment.</p><div className="print-actions"><a href="#printing" className="btn btn-primary">Send us your logo</a><a href="tel:0398733511" className="btn btn-outline-light">Call 03 9873 3511</a></div></Reveal>
      <Reveal delay={100}><div className="home-print-photos"><img src={asset('assets/print-full-back.jpg')} alt="Black T-shirt with a full-colour back print" loading="lazy" /><img src={asset('assets/print-lakers-tees.jpg')} alt="Lakers Basketball T-shirts" loading="lazy" /><img src={asset('assets/print-venom-hoodie.jpg')} alt="Navy hoodie with the Venom Basketball logo" loading="lazy" /></div></Reveal>
    </div></section>

    <section className="section custom-section"><div className="container custom-grid">
      <Reveal className="custom-visual"><div className="custom-image-main"><img src={asset('assets/custom-design.jpg')} alt="Custom club teamwear being designed" loading="lazy" /></div><div className="custom-image-inset"><img src={asset('assets/teamwear-custom-football-jersey.jpg')} alt="Custom football team jersey" loading="lazy" /></div><div className="custom-stamp"><Asterisk size={32} strokeWidth={1.4} /><span>YOUR IDENTITY.<br />IN EVERY DETAIL.</span></div></Reveal>
      <Reveal className="custom-copy" delay={120}><span className="eyebrow">CUSTOM TEAMWEAR & BRANDED GEAR</span><h2 className="section-title">One team.<br />One unmistakable<br /><span className="blue-word">look.</span></h2><p>Great teams have something in common. A kit that brings them together. Create yours with custom colours, thoughtful details and a little local know-how.</p><ul className="custom-details"><li><Palette size={20} />Your colours. Your crest. Your identity.</li><li><Layers3 size={20} />Playing kits, training gear & supporter wear.</li><li><Sparkles size={20} />A dedicated shop for your whole club.</li></ul><a href="#teamwear" className="btn btn-dark">Create your teamwear</a></Reveal>
    </div></section>

    <section className="section audience-section"><div className="container"><Reveal><div className="section-heading"><div><span className="eyebrow">A PARTNER IN YOUR CORNER</span><h2 className="section-title">Built around your team.</h2></div></div></Reveal><div className="audience-grid">{[
      { icon: School, title: 'Schools & academies', copy: 'The uniforms, PE essentials and equipment to keep every student in the game.', href: '#equipment', label: 'Equip your school' },
      { icon: ShieldCheck, title: 'Clubs & communities', copy: 'From the first team to the youngest supporters. One club, together.', href: '#clubs', label: 'Find your club shop' },
      { icon: Trophy, title: 'Coaches & teams', copy: 'Better sessions start with the right tools. Make every training night count.', href: '#equipment/fitness/agility', label: 'Build your training kit' },
    ].map((item, index) => <Reveal key={item.title} delay={index * 70}><a className="audience-card" href={item.href}><item.icon size={31} strokeWidth={1.3} /><h3>{item.title}</h3><p>{item.copy}</p><span>{item.label}<Plus size={18} /></span></a></Reveal>)}</div></div></section>

    <div className="partners-section"><div className="container"><span className="eyebrow">A FEW OF THE NAMES IN OUR EQUIPMENT RANGE</span><div className="partner-names"><span>SHERRIN</span><span>KOOKABURRA</span><span>GILBERT</span><span className="partner-burley">Burley</span><span>SUMMIT</span></div></div></div>
    <Marquee dark words={['Your next great season', 'Starts here']} paused={motionPaused} onToggle={onMotionToggle} />
  </>;
}

export default HomePage;
