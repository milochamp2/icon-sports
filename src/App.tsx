import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronUp, PackageSearch } from 'lucide-react';
import type { Product } from './types';
import { getProduct } from './lib/catalog';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Modal } from './components/Modal';
import { SearchDialog } from './components/SearchDialog';
import { ScrollProgress, useReducedMotion } from './components/Motion';
import { ProductDetail } from './components/ProductDetail';
import { CartDrawer } from './components/CartDrawer';
import { OrderBar } from './components/OrderBar';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { ClubsPage } from './pages/ClubsPage';
import { ClubPage } from './pages/ClubPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { TeamwearPage } from './pages/TeamwearPage';
import { QuotePage } from './pages/QuotePage';
import { PrintingPage } from './pages/PrintingPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';
import './styles/info.css';

type InfoTopic = 'delivery' | 'sizing' | 'preview';
const infoTitles: Record<InfoTopic, string> = { delivery: 'Delivery & collection', sizing: 'Find your fit', preview: 'About this storefront' };

function BackToTop() {
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 700);
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <button className={`back-to-top ${visible ? 'is-visible' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })} aria-label="Back to top" tabIndex={visible ? 0 : -1}><ChevronUp size={20} /></button>;
}

export default function App() {
  const [hash, setHash] = useState(window.location.hash || '#home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [info, setInfo] = useState<InfoTopic | null>(null);
  const [motionPaused, setMotionPaused] = useState(false);
  const reduced = useReducedMotion();
  const main = useRef<HTMLElement>(null);
  const firstRoute = useRef(true);
  const [path, queryString = ''] = hash.replace(/^#/, '').split('?');
  const [route = 'home', slug, category] = path.split('/');
  const params = new URLSearchParams(queryString);
  const routedProduct = route === 'product' && slug ? getProduct(slug) : undefined;

  useEffect(() => {
    const onHash = () => setHash(window.location.hash || '#home');
    const onCart = () => setCartOpen(true);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('icon:open-cart', onCart);
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('icon:open-cart', onCart); };
  }, []);

  useEffect(() => {
    setSelectedProduct(null); setCartOpen(false); setSearchOpen(false); setInfo(null);
    const title = ({ home: 'Made for your game', equipment: 'Sports equipment', clubs: 'Find your club', schools: 'School shops', club: 'Your club shop', teamwear: 'Custom teamwear', printing: 'In-house printing', quote: 'Get a quote', contact: 'Meet your local team', checkout: 'Checkout', login: 'Log in or register', product: routedProduct?.name ?? 'Product' } as Record<string, string>)[route] ?? 'Page not found';
    document.title = `${title} | ICON Sports Melbourne`;
    if (!firstRoute.current) {
      window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' });
      if (route !== 'product') main.current?.focus({ preventScroll: true });
    }
    firstRoute.current = false;
  }, [hash, reduced]);

  const openProduct = (product: Product) => { setSearchOpen(false); setSelectedProduct(product); };
  const closeProduct = () => {
    setSelectedProduct(null);
    if (routedProduct) window.location.hash = routedProduct.club ? `#club/${routedProduct.club}` : `#equipment/${routedProduct.sport}`;
  };
  let page: ReactNode;
  switch (route || 'home') {
    case 'home': page = <HomePage onSelect={openProduct} motionPaused={motionPaused} onMotionToggle={() => setMotionPaused(value => !value)} />; break;
    case 'equipment': page = <CatalogPage key={hash} section={slug || undefined} category={category} query={params.get('q') ?? ''} onSelect={openProduct} />; break;
    case 'clubs': page = <ClubsPage sport={slug} />; break;
    case 'schools': page = <ClubsPage kind="schools" />; break;
    case 'club': page = <ClubPage key={slug} clubId={slug ?? ''} onSelect={openProduct} />; break;
    case 'teamwear': page = <TeamwearPage />; break;
    case 'printing': page = <PrintingPage />; break;
    case 'quote': page = <QuotePage key={hash} initialType={params.get('type') ?? undefined} clubName={params.get('club') ?? undefined} />; break;
    case 'contact': page = <ContactPage />; break;
    case 'checkout': page = <CheckoutPage />; break;
    case 'login': page = <LoginPage key={hash} next={params.get('next') ?? undefined} />; break;
    case 'product': page = routedProduct ? (routedProduct.club ? <ClubPage clubId={routedProduct.club} onSelect={openProduct} /> : <CatalogPage section={routedProduct.sport} onSelect={openProduct} />) : null; break;
    default: page = null;
  }
  if (!page) page = <section className="section empty-route container"><PackageSearch size={42} /><span className="eyebrow">LET’S GET YOU BACK IN THE GAME</span><h1 className="section-title">A fresh starting point.</h1><p>We couldn’t find that page. Your next team essential is waiting in the shop.</p><a href="#equipment" className="btn btn-dark">Explore equipment</a></section>;

  return <>
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); main.current?.focus(); }}>Skip to content</a>
    <ScrollProgress />
    <Header route={hash} onSearch={() => setSearchOpen(true)} onCart={() => setCartOpen(true)} />
    <main id="main-content" ref={main} tabIndex={-1} key={`${route}-${slug ?? ''}`}>{page}</main>
    {['equipment', 'product', 'club'].includes(route) && <OrderBar onReview={() => setCartOpen(true)} />}
    <Footer onInfo={setInfo} />
    <BackToTop />
    <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} onSelect={openProduct} />
    <ProductDetail key={(selectedProduct ?? routedProduct)?.id ?? 'closed'} product={selectedProduct ?? routedProduct ?? null} onClose={closeProduct} />
    <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onCheckout={() => { setCartOpen(false); window.location.hash = '#checkout'; }} />
    <Modal open={info !== null} onClose={() => setInfo(null)} title={info ? infoTitles[info] : ''} className="information-modal">
      {info === 'delivery' && <><p>Choose collection or delivery at the checkout. East Ringwood orders offer collection from ICON Sports Melbourne in Mitcham or $20 home delivery. Altona orders offer club pickup or $15 home delivery.</p><p>Other club kit, equipment and mixed orders are $20 to deliver. Our team will contact you first if something bulky needs a different rate.</p><a href="#contact" className="btn btn-dark" onClick={() => setInfo(null)}>Talk to our team</a></>}
      {info === 'sizing' && <><p>Choose the available size and colour on each product. East Ringwood’s club page includes its supplied sizing guide.</p><p>Selected garments offer name printing. The product panel shows the printing cost and updates your total before you add it to the bag.</p><a href="#contact" className="btn btn-dark" onClick={() => setInfo(null)}>Get help with sizing</a></>}
      {info === 'preview' && <><p>This is an interactive storefront concept for ICON Sports Melbourne. You can explore the product range, choose variations, personalise selected teamwear and go through the checkout.</p><p>Prices are shown in Australian dollars, including GST. When the checkout says “preview”, no payment is taken and no order is sent.</p><p>Quote requests prepare an email for you to review and send through your email app.</p><a href="https://melbourne.icon-sports.com.au/" target="_blank" rel="noreferrer" className="btn btn-dark">Visit the current store</a></>}
    </Modal>
  </>;
}
