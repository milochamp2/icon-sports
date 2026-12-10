import type { CSSProperties } from 'react';
import { Palette, Shirt, ShoppingBag } from 'lucide-react';
import { Reveal } from '../components/Motion';
import { clubs, products } from '../data/catalog';
import { asset } from '../lib/catalog';

const ranges = [
  { title: 'On-field teamwear', detail: 'A club identity, worn with pride.', image: 'teamwear-custom-football-jersey.jpg', alt: 'Red, white and black ICON club jersey' },
  { title: 'Netball uniforms', detail: 'Your colours. Your court.', image: 'teamwear-netball-uniforms-worn-on-court.jpg', alt: 'Netball players wearing matching club uniforms' },
  { title: 'Cricket playing kit', detail: 'Ready for your next innings.', image: 'teamwear-malvern-cricket-club-one-day-jersey.jpg', alt: 'Malvern Cricket Club one-day playing jersey' },
  { title: 'Club layers', detail: 'Keep the whole club together.', image: 'teamwear-polar-fleece-club-mid-layer.jpg', alt: 'ICON polar fleece club mid-layer' },
  { title: 'Training jackets', detail: 'Part of the team, every day.', image: 'teamwear-performance-training-jacket.jpg', alt: 'ICON performance training jacket in blue and black' },
  { title: 'Supporter gear', detail: 'For the people behind the team.', image: 'teamwear-skye-bombers-club-crew-merchandise.jpg', alt: 'Skye Bombers branded club crew merchandise' },
];

export function TeamwearPage() {
  return (
    <div className="info-page teamwear-page">
      <header className="info-teamwear-hero">
        <div className="info-teamwear-hero-copy">
          <nav className="info-breadcrumb" aria-label="Breadcrumb"><a href="#home">Home</a><span aria-hidden="true">/</span><span aria-current="page">Custom teamwear</span></nav>
          <Reveal>
            <span className="eyebrow">CUSTOM TEAMWEAR & BRANDED GEAR</span>
            <h1>Your colours.<br />Your people.<br /><span>Your identity.</span></h1>
            <p>A kit should feel like your club. Bring your colours, your ideas and your ambition. Let’s bring them together.</p>
            <div className="info-actions"><a className="btn btn-primary" href="#quote?type=teamwear">Start your custom kit</a><a className="info-hero-link" href="#clubs">Explore club shops</a></div>
          </Reveal>
        </div>
        <div className="info-teamwear-hero-image"><img src={asset('assets/custom-design.jpg')} alt="Custom teamwear designs and fabric colours being developed at a design desk" fetchPriority="high" /><span className="info-image-caption">FROM YOUR FIRST IDEA TO YOUR CLUB’S NEXT LOOK.</span></div>
      </header>

      <section className="section info-ranges-section">
        <div className="container">
          <Reveal><div className="info-section-heading"><div><span className="eyebrow">ONE CLUB. EVERY OCCASION.</span><h2 className="section-title">Made for your<br />whole team.</h2></div><p>Playing kit, training gear and club essentials. Explore the ICON range and start a conversation about your colours.</p></div></Reveal>
          <div className="info-range-grid">
            {ranges.map((range, index) => (
              <Reveal key={range.title} delay={(index % 3) * 65}>
                <a className="info-range-card" href="#quote?type=teamwear" aria-label={`Enquire about ${range.title.toLowerCase()}`}>
                  <div className="info-range-photo"><img src={asset(`assets/${range.image}`)} alt={range.alt} loading="lazy" /><span className="info-range-action">Discuss this range</span></div>
                  <div className="info-range-caption"><h3>{range.title}</h3><p>{range.detail}</p></div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section info-process-section">
        <div className="container">
          <Reveal><div className="info-section-heading"><div><span className="eyebrow">FROM YOUR IDEA TO YOUR TEAM</span><h2 className="section-title">Made together.<br />Worn with pride.</h2></div><p>Start with what makes your club yours. We’ll help you explore the kit and ordering setup that brings it all together.</p></div></Reveal>
          <div className="info-process-grid">
            {[
              { Icon: Palette, title: 'Make it your own', text: 'Share your club colours, crest and ideas. Start shaping a look that feels like your team.' },
              { Icon: Shirt, title: 'Bring the kit together', text: 'Explore playing uniforms, warm-up gear, outerwear and supporter essentials for a consistent club identity.' },
              { Icon: ShoppingBag, title: 'Give your club a home', text: 'A dedicated club collection helps members find their gear, choose their size and personalise eligible items.' },
            ].map(({ Icon, title, text }, index) => <Reveal key={title} delay={index * 65}><article className="info-process-card"><div className="info-process-icon"><Icon size={30} strokeWidth={1.5} aria-hidden="true" /></div><h3>{title}</h3><p>{text}</p></article></Reveal>)}
          </div>
        </div>
      </section>

      <section className="section info-teamwear-clubs">
        <div className="container">
          <Reveal><div className="info-section-heading"><div><span className="eyebrow">SEE IT IN YOUR COLOURS</span><h2 className="section-title">Every club<br />has a story.</h2></div><div><p>Explore the club shop previews, with their original colours, crests and teamwear.</p><a href="#clubs" className="info-text-link">Find your club shop</a></div></div></Reveal>
          <div className="info-teamwear-club-grid">
            {clubs.filter((club) => !club.previewUnavailable).map((club, index) => {
              const garment = products.find((product) => product.club === club.id && (club.id === 'east-ringwood' ? /training singlet/i.test(product.name) : /hoodie/i.test(product.name)));
              return <Reveal key={club.id} delay={index * 80}><a className="info-teamwear-club" href={`#club/${club.id}`} style={{ '--info-club-color': club.color } as CSSProperties}><div className="info-teamwear-club-copy"><img className="info-club-crest" src={asset(club.logo)} alt={`${club.name} crest`} loading="lazy" /><span className="eyebrow">CLUB SHOP PREVIEW</span><h3>{club.shortName}</h3><span className="info-club-shop-label">Explore the collection</span></div>{garment && <img className="info-club-garment" src={asset(garment.image)} alt={garment.name} loading="lazy" />}</a></Reveal>;
            })}
          </div>
        </div>
      </section>

      <section className="info-teamwear-cta"><div className="container"><Reveal><div className="info-teamwear-cta-inner"><div><span className="eyebrow">YOUR NEXT CHAPTER</span><h2>Start with<br />your colours.</h2></div><div><p>Bring us your brief. Let’s talk about the next look for your club.</p><a className="btn btn-primary" href="#quote?type=teamwear">Get a custom teamwear quote</a></div></div></Reveal></div></section>
    </div>
  );
}

export default TeamwearPage;
