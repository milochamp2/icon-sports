import { useEffect, useRef, useState } from 'react';
import { Search, ShoppingBag, Menu, ChevronDown, Phone, Plus, X, LogIn, LogOut, UserRound, ArrowRight } from 'lucide-react';
import { clubs } from '../data/catalog';
import { isSchool } from '../data/shops';
import { clubSports } from '../data/club-sports';
import { sections, shopSports } from '../data/sections';
import { asset, equipmentInSection, getClub, groupsFor } from '../lib/catalog';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Modal } from './Modal';
import '../styles/header.css';

interface MenuLink { name: string; href: string; external?: boolean }
interface MenuGroup { id: string; name: string; href: string; all: string; links: MenuLink[]; sections?: { title: string; href?: string; links: MenuLink[] }[] }

const clubLink = (club: (typeof clubs)[number]): MenuLink => ({ name: club.shortName, href: club.previewUnavailable ? club.source : `#club/${club.id}`, external: club.previewUnavailable });
/** Sports with only one or two clubs share a column. */
const bigSports = clubSports.filter(section => section.clubs.length > 2);
const smallSports = clubSports.filter(section => section.clubs.length <= 2);
const clubSections = [
  ...bigSports.map(section => ({ title: section.name, href: section.href, links: section.clubs.map(clubLink) })),
  { title: 'More sports', links: smallSports.flatMap(section => section.clubs.map(club => ({ ...clubLink(club), name: section.id === 'fitness' ? club.shortName : `${club.shortName} ${section.name}` }))) },
];

/** Sport, fitness, games & play and accessories, side by side in one menu. */
const equipmentSections = sections.map(section => ({
  title: section.name, href: section.href,
  links: section.id === 'sport'
    ? shopSports.map(sport => ({ name: sport.name, href: `#equipment/${sport.id}` }))
    : groupsFor(equipmentInSection(section.id)).map(({ group }) => ({ name: group.name, href: `#equipment/${section.id}/${group.id}` })),
}));

const menus: MenuGroup[] = [
  {
    id: 'equipment', name: 'Sports equipment', href: '#equipment/all', all: 'Shop all sports equipment',
    links: sections.map(section => ({ name: section.name, href: section.href })), sections: equipmentSections,
  },
  {
    id: 'clubs', name: 'Club shops', href: '#clubs', all: 'Find your club',
    links: clubSports.map(section => ({ name: section.name, href: section.href })), sections: clubSections,
  },
  {
    id: 'schools', name: 'Schools', href: '#schools', all: 'All school shops and equipment',
    links: clubs.filter(isSchool).map(clubLink),
  },
];

const otherLinks: MenuLink[] = [
  { name: 'In-house printing', href: '#printing' },
  { name: 'Custom teamwear', href: '#teamwear' },
  { name: 'Get a quote', href: '#quote' },
  { name: 'Contact', href: '#contact' },
];

function MenuAnchor({ link, onClick }: { link: MenuLink; onClick: () => void }) {
  return <a href={link.href} onClick={onClick} {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}>{link.name}</a>;
}

/** Which main menu item the current page belongs to. */
function activeMenu(route: string): string | undefined {
  const [page, section] = route.replace(/^#/, '').split('?')[0].split('/');
  if (page === 'schools') return 'schools';
  if (page === 'club') return isSchool(getClub(section) ?? { sport: '' }) ? 'schools' : 'clubs';
  if (page === 'clubs') return 'clubs';
  return page === 'equipment' ? 'equipment' : undefined;
}

export function Header({ onSearch, onCart, route }: { onSearch: () => void; onCart: () => void; route: string }) {
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const { count } = useCart();
  const { customer, signOut } = useAuth();
  const active = activeMenu(route);
  const loginHref = route.startsWith('#login') ? '#login' : `#login?next=${encodeURIComponent((route.split('?')[0] || '#home'))}`;

  useEffect(() => { setMenu(null); setMobile(false); setAccountOpen(false); }, [route]);
  useEffect(() => {
    if (!accountOpen) return;
    const close = (event: Event) => { if (event instanceof KeyboardEvent ? event.key === 'Escape' : !accountRef.current?.contains(event.target as Node)) setAccountOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [accountOpen]);
  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenu(null); };
    document.addEventListener('keydown', onEscape);
    return () => document.removeEventListener('keydown', onEscape);
  }, []);
  const dismiss = () => { setMenu(null); setMobile(false); };

  return <>
    <header className="site-header">
      <div className="container header-top">
        <a href="#home" className="brand" aria-label="ICON Sports Melbourne home"><img src={asset('assets/icon-logo.png')} alt="ICON Sports" width="150" height="48" /><span>MELBOURNE</span></a>
        <button type="button" className="header-search" onClick={() => { dismiss(); onSearch(); }}><span>Search products and clubs</span><Search size={20} aria-hidden="true" /></button>
        <a className="header-phone" href="tel:0398733511"><Phone size={19} aria-hidden="true" /><span><small>Customer service</small>03 9873 3511</span></a>
        <div className="header-actions">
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
          <button className="icon-button mobile-toggle" onClick={() => setMobile(true)} aria-label="Open navigation"><Menu size={23} /></button>
        </div>
      </div>
      <div className="header-nav"><div className="container">
        <nav aria-label="Main navigation"><ul>{menus.map(item => <li key={item.id} className={item.sections || item.links.length > 24 ? 'has-full-menu' : undefined} onPointerEnter={event => { if (event.pointerType === 'mouse') setMenu(item.id); }} onPointerLeave={event => { if (event.pointerType === 'mouse') setMenu(null); }}>
          <a href={item.href} className={active === item.id ? 'active' : undefined} onClick={dismiss}>{item.name}</a>
          <button type="button" aria-expanded={menu === item.id} aria-controls={`menu-${item.id}`} aria-label={`${item.name} menu`} onClick={() => setMenu(menu === item.id ? null : item.id)}><ChevronDown size={14} /></button>
          {menu === item.id && <div className={`header-menu${item.sections ? ' is-grouped' : item.links.length > 24 ? ' is-full' : item.links.length > 8 ? ' is-wide' : ''}`} id={`menu-${item.id}`}>
            {item.sections ? <div className={`header-menu-sections is-${item.id}`}>{item.sections.map(section => <section key={section.title}><h3>{'href' in section && section.href ? <a href={section.href} onClick={dismiss}>{section.title}</a> : section.title}</h3><div>{section.links.map(link => <MenuAnchor key={link.href} link={link} onClick={dismiss} />)}</div></section>)}</div>
              : <div>{item.links.map(link => <MenuAnchor key={link.href} link={link} onClick={dismiss} />)}</div>}
            <a className="header-menu-all" href={item.href} onClick={dismiss}>{item.all}</a>
          </div>}
        </li>)}</ul></nav>
        <div className="header-links">{otherLinks.map(link => <MenuAnchor key={link.href} link={link} onClick={dismiss} />)}</div>
      </div></div>
    </header>
    <Modal open={mobile} onClose={dismiss} title="Menu" variant="panel" className="mobile-nav-modal">
      <nav className="mobile-navigation" aria-label="Mobile navigation">
        {menus.map(item => <div key={item.id}>
          <button className="mobile-group" onClick={() => setExpanded(expanded === item.id ? null : item.id)} aria-expanded={expanded === item.id}>{item.name}{expanded === item.id ? <X size={17} /> : <Plus size={17} />}</button>
          {expanded === item.id && <div className="mobile-subnav"><a href={item.href} onClick={dismiss}><strong>{item.all}</strong></a>{item.links.map(link => <MenuAnchor key={link.href} link={link} onClick={dismiss} />)}</div>}
        </div>)}
        {otherLinks.map(link => <a className="mobile-group" key={link.href} href={link.href} onClick={dismiss}>{link.name}</a>)}
        <a className="mobile-group" href="tel:0398733511">Call 03 9873 3511<Phone size={17} /></a>
        {customer ? <button className="mobile-group" onClick={() => { dismiss(); signOut(); }}>Log out ({customer.name})<LogOut size={17} /></button> : <a className="mobile-group" href={loginHref} onClick={dismiss}>Log in or register<LogIn size={17} /></a>}
      </nav>
    </Modal>
  </>;
}
