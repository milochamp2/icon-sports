import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import { asset } from '../lib/catalog';
import '../styles/marquee.css';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

export function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(reduced);
  useEffect(() => {
    if (reduced) { setVisible(true); return; }
    if (!ref.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.08, rootMargin: '0px 0px 30px 0px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced]);
  return <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}>{children}</div>;
}

interface MarqueeProps {
  words: string[];
  dark?: boolean;
  paused: boolean;
  onToggle: () => void;
}

export function Marquee({ words, dark = false, paused, onToggle }: MarqueeProps) {
  const reduced = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const firstCopy = useRef<HTMLDivElement>(null);
  const text = words.join('. ');

  useEffect(() => {
    const copy = firstCopy.current;
    if (!copy || reduced) return;

    // Measure after font/layout changes to keep the loop moving at a steady pace.
    const updatePace = () => {
      const pixelsPerSecond = window.matchMedia('(max-width: 760px)').matches ? 48 : 66;
      const seconds = Math.max(24, copy.getBoundingClientRect().width / pixelsPerSecond);
      track.current?.style.setProperty('--marquee-duration', `${seconds}s`);
    };
    const observer = new ResizeObserver(updatePace);
    observer.observe(copy);
    updatePace();
    return () => observer.disconnect();
  }, [text, reduced]);

  return (
    <section
      className={`marquee-band ${dark ? 'marquee-dark' : ''} ${paused || reduced ? 'is-paused' : ''} ${reduced ? 'is-reduced' : ''}`}
      aria-label={dark ? 'Your next season with ICON' : 'The ICON standard'}
    >
      <div className="container marquee-header">
        <div className="marquee-kicker">
          <span className="marquee-mini-stripes" aria-hidden="true"><i /><i /><i /></span>
          <span>{dark ? 'YOUR NEXT CHAPTER' : 'THE ICON STANDARD'}</span>
        </div>
        <p className="marquee-caption">{dark ? 'For the people who play it.' : 'For your team. For the love of the game.'}</p>
        {!reduced && (
          <button className="marquee-control" onClick={onToggle} aria-label={paused ? 'Play scrolling text' : 'Pause scrolling text'}>
            {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} />}
            <span>{paused ? 'Play' : 'Pause'}</span>
          </button>
        )}
      </div>
      <p className="marquee-accessible-copy">{text}.</p>
      <div className="marquee-surface">
        <div className="marquee-viewport" aria-hidden="true">
          <div className="marquee-track" ref={track}>
            {[0, 1].map(copy => (
              <div className="marquee-copy" ref={copy === 0 ? firstCopy : undefined} key={copy}>
                {words.map((word, index) => (
                  <div className={`marquee-word ${index % 2 ? 'is-outline' : ''}`} key={`${word}-${index}`}>
                    <span className="marquee-lettering">{word}<span className="marquee-period">.</span></span>
                    {index % 2 === 0 ? (
                      <span className="marquee-brand-seal"><img src={asset('assets/icon-logo.png')} alt="" width="64" height="24" /></span>
                    ) : (
                      <span className="marquee-performance-mark"><i /><i /><i /></span>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${distance > 0 ? window.scrollY / distance : 0})`;
      document.documentElement.style.setProperty('--hero-shift', `${reduced ? 0 : Math.min(window.scrollY * 0.12, 65)}px`);
      raf = 0;
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    update();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); };
  }, [reduced]);
  return <div className="scroll-progress" ref={bar} aria-hidden="true" />;
}
