import { useEffect, useRef, useState } from 'react';
import { Search, ShoppingBag, Menu, ChevronDown, Phone, Plus, MapPin, X, Grid2X2, LogIn, LogOut, UserRound, ArrowRight } from 'lucide-react';
import { sports, categories, clubs } from '../data/catalog';
import { asset } from '../lib/catalog';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Modal } from './Modal';

export function Header({ onSearch, onCart, route }: { onSearch: () => void; onCart: () => void; route: string }) {
  const [menu, setMenu] = useState<'equipment' | 'clubs' | null>(null);
  const [sport, setSport] = useState('afl');
  const [mobile, setMobile] = useState(false);
  const [expanded, setExpanded] = useState<'equipment' | 'clubs' | null>('equipment');
  const [scrolled, setScrolled] = useState(window.scrollY > 20);
  const { count } = useCart();
  const { customer, signOut } = useAuth();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  useEffect(() => { setMenu(null); setMobile(false); setAccountOpen(false); }, [route]);
  useEffect(() => {
    if (!accountOpen) return;
    const close = (event: Event) => { if (event instanceof KeyboardEvent ? event.key === 'Escape' : !accountRef.current?.contains(event.target as Node)) setAccountOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [accountOpen]);
  const loginHref = route.startsWith('#login') ? '#login' : `#login?next=${encodeURIComponent((route.split('?')[0] || '#home'))}`;
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    const onEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenu(null); };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('keydown', onEscape);
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('keydown', onEscape); };
  }, []);
  const selectedSport = sports.find(item => item.id === sport) ?? sports[0];
  const sportCategories = categories.filter(item => item.sport === sport || (sport !== 'afl' && ['bibs', 'training-aids', 'accessories'].includes(item.id)));
  const dismiss = () => { setMenu(null); setMobile(false); };
  return <>
    <div className="utility-bar"><div className="container utility-inner"><span>FOR THE LOVE OF THE GAME.</span><a href="#contact"><MapPin size={12} /> Melbourne based. Club focused.</a><a href="tel:0398733511"><Phone size={12} /> 03 9873 3511</a></div></div>
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`} onMouseLeave={() => setMenu(null)}>
      <div className="container header-inner">
        <a href="#home" className="brand" aria-label="ICON Sports Melbourne home"><img src={asset('assets/icon-logo.png')} alt="ICON Sports" width="150" height="48" /><span>MELBOURNE</span></a>
        <nav className="desktop-nav" aria-label="Main navigation">
          <button className={`nav-link ${route.includes('equipment') ? 'active' : ''}`} aria-expanded={menu === 'equipment'} aria-controls="equipment-menu" onClick={() => setMenu(menu === 'equipment' ? null : 'equipment')}>Sports equipment<ChevronDown size={13} /></button>
          <button className={`nav-link ${route.includes('club') ? 'active' : ''}`} aria-expanded={menu === 'clubs'} aria-controls="clubs-menu" onClick={() => setMenu(menu === 'clubs' ? null : 'clubs')}>Club shops<ChevronDown size={13} /></button>
          <a href="#teamwear" className={`nav-link ${route.includes('teamwear') ? 'active' : ''}`}>Custom teamwear</a><a href="#contact" className={`nav-link ${route.includes('contact') ? 'active' : ''}`}>Contact</a>
        </nav>
        <div className="header-actions"><button className="icon-button" onClick={() => { dismiss(); onSearch(); }} aria-label="Search products and clubs"><Search size={21} /></button>
          {customer ? <>
            <button className="icon-button bag-button" onClick={() => { dismiss(); onCart(); }} aria-label={`Open shopping bag${count ? `, ${count} items` : ''}`}><ShoppingBag size={21} />{count > 0 && <span className="bag-count">{count}</span>}</button>
            <div className="account-menu" ref={accountRef}>
              <button className="icon-button account-button" onClick={() => { dismiss(); setAccountOpen(open => !open); }} aria-expanded={accountOpen} aria-controls="account-popover" aria-label={`Your account, signed in as ${customer.name}`}><UserRound size={21} /><span className="account-initial" aria-hidden="true">{customer.name.charAt(0).toUpperCase()}</span></button>
              {accountOpen && <div className="account-popover" id="account-popover">
                <div className="account-popover-head"><span className="account-avatar" aria-hidden="true">{customer.name.charAt(0).toUpperCase()}</span><span><strong>{customer.name}</strong><small>{customer.email}</small>{customer.club && <small>{customer.club}</small>}</span></div>
                <button type="button" onClick={() => { setAccountOpen(false); onCart(); }}><ShoppingBag size={16} />Your bag{count > 0 ? ` (${count})` : ''}</button>
                <a href="#checkout" onClick={() => setAccountOpen(false)}><ArrowRight size={16} />Checkout</a>
                <button type="button" className="account-signout" onClick={() => { setAccountOpen(false); signOut(); }}><LogOut size={16} />Log out</button>
              </div>}
            </div>
          </> : <a href={loginHref} className="btn btn-primary header-login" onClick={dismiss}><LogIn size={17} /><span>Log in</span></a>}
          <button className="icon-button mobile-toggle" onClick={() => setMobile(true)} aria-label="Open navigation"><Menu size={23} /></button></div>
      </div>
      {menu === 'equipment' && <div className="mega-panel" id="equipment-menu"><div className="container mega-grid">
        <div className="mega-sports"><span className="eyebrow">FIND YOUR GAME</span>{sports.slice(0, 6).map(item => <a onMouseEnter={() => setSport(item.id)} onFocus={() => setSport(item.id)} onClick={dismiss} className={sport === item.id ? 'selected' : ''} href={`#equipment/${item.id}`} key={item.id}>{item.name}<Plus size={15} /></a>)}<a href="#equipment" onClick={dismiss} className="all-sports"><Grid2X2 size={16} />View all sports</a></div>
        <div className="mega-categories"><span className="eyebrow">{selectedSport.name.toUpperCase()} ESSENTIALS</span><div>{sportCategories.map(category => <a href={`#equipment/${category.sport === sport || sport === 'fitness' ? sport : 'all'}/${category.id}`} onClick={dismiss} key={category.id}><img src={asset(category.image)} alt="" />{category.name}</a>)}</div></div>
        <a className="mega-feature" href={`#equipment/${sport}`} onClick={dismiss}><img src={asset(selectedSport.image)} alt={`${selectedSport.name} equipment`} /><div><span className="eyebrow">READY FOR YOUR NEXT SESSION</span><h3>Make it<br />your game.</h3><span className="small-link">Shop {selectedSport.name}</span></div></a>
      </div></div>}
      {menu === 'clubs' && <div className="mega-panel" id="clubs-menu"><div className="container club-mega"><div><span className="eyebrow">ONE CLUB. ONE PLACE.</span><h3>Your colours.<br />Your club shop.</h3><p>Find your official kit, choose your fit and wear it with pride.</p><a href="#clubs" className="btn btn-dark" onClick={dismiss}>Find your club</a></div><div className="club-menu-grid">{clubs.map(club => <a key={club.id} href={club.previewUnavailable ? club.source : `#club/${club.id}`} target={club.previewUnavailable ? '_blank' : undefined} rel={club.previewUnavailable ? 'noreferrer' : undefined} onClick={dismiss}><img src={asset(club.logo)} alt="" /><span>{club.shortName}<small>{club.previewUnavailable ? 'Current club store' : `${club.sport} collection`}</small></span><Plus size={16} /></a>)}</div></div></div>}
    </header>
    {menu && <button className="nav-scrim" aria-label="Close navigation menu" onClick={dismiss} />}
    <Modal open={mobile} onClose={dismiss} title="Find your game" variant="panel" className="mobile-nav-modal">
      <nav className="mobile-navigation" aria-label="Mobile navigation">
        <button className="mobile-group" onClick={() => setExpanded(expanded === 'equipment' ? null : 'equipment')} aria-expanded={expanded === 'equipment'}>Sports equipment{expanded === 'equipment' ? <X size={17} /> : <Plus size={17} />}</button>
        {expanded === 'equipment' && <div className="mobile-subnav"><a href="#equipment" onClick={dismiss}>All sports</a>{sports.slice(0, 8).map(item => <details key={item.id}><summary>{item.name}<ChevronDown size={15} /></summary><div><a onClick={dismiss} href={`#equipment/${item.id}`}>Shop all {item.name}</a>{categories.filter(cat => cat.sport === item.id).map(cat => <a onClick={dismiss} key={cat.id} href={`#equipment/${item.id}/${cat.id}`}>{cat.name}</a>)}</div></details>)}</div>}
        <button className="mobile-group" onClick={() => setExpanded(expanded === 'clubs' ? null : 'clubs')} aria-expanded={expanded === 'clubs'}>Club shops{expanded === 'clubs' ? <X size={17} /> : <Plus size={17} />}</button>
        {expanded === 'clubs' && <div className="mobile-subnav"><a href="#clubs" onClick={dismiss}>Find your club</a>{clubs.map(club => <a href={club.previewUnavailable ? club.source : `#club/${club.id}`} target={club.previewUnavailable ? '_blank' : undefined} rel="noreferrer" onClick={dismiss} key={club.id}>{club.shortName}</a>)}</div>}
        <a className="mobile-group" href="#teamwear" onClick={dismiss}>Custom teamwear</a><a className="mobile-group" href="#contact" onClick={dismiss}>Contact our team</a><a className="btn btn-primary" href="#quote" onClick={dismiss}>Get a team quote</a>
        {customer ? <button className="mobile-group" onClick={() => { dismiss(); signOut(); }}>Log out ({customer.name})<LogOut size={17} /></button> : <a className="mobile-group" href={loginHref} onClick={dismiss}>Log in or register<LogIn size={17} /></a>}
      </nav>
    </Modal>
  </>;
}
