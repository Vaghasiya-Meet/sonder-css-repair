import React, { createContext, useContext, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { gsap } from '../lib/gsapSetup';
import { PAGE_TRANSITION_PATH } from '../data/svgs';
import { ARTISTS_BY_SLUG } from '../data/artists';
import { STYLES_BY_SLUG } from '../data/styles';

interface PageTransitionContextValue {
  navigateWithTransition: (to: string) => void;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  navigateWithTransition: () => {},
});

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

const GREEN = '#203228';
const BLUSH = '#f7e4e8';
const DRAW_EASE = 'power2.inOut';

const PAGE_LABELS: Record<string, string> = {
  '/': 'Home',
  '/tattoo-artists': 'Artists',
  '/tattoo-gallery': 'Gallery',
  '/tattoo-styles': 'Styles',
  '/find-the-shop': 'Find the Shop',
  '/tattoo-booking-form': 'Contact',
  '/privacy-policy': 'Privacy',
  '/terms-and-conditions': 'Terms',
  '/search': 'Search',
};

function normalizePath(p: string) {
  return p.replace(/\/+$/, '') || '/';
}

function titleFromSlug(s: string) {
  return s
    .split('-')
    .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
    .join(' ');
}

function getTargetInfo(pathname: string): { label: string; color: string; isArtist: boolean } {
  const norm = normalizePath(pathname);
  const segs = norm.split('/');
  if (segs[1] === 'tattoo-artists' && segs[2]) {
    const artist = ARTISTS_BY_SLUG[segs[2]];
    return {
      label: artist ? artist.name : titleFromSlug(segs[2]),
      color: artist ? artist.accentColor : GREEN,
      isArtist: Boolean(artist),
    };
  }
  if (segs[1] === 'tattoo-styles' && segs[2]) {
    const style = STYLES_BY_SLUG[segs[2]];
    return {
      label: style ? style.name : titleFromSlug(segs[2]),
      color: GREEN,
      isArtist: false,
    };
  }
  return {
    label: PAGE_LABELS[norm] || 'Sonder',
    color: GREEN,
    isArtist: false,
  };
}

export const PageTransitionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const wrapRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const busyRef = useRef(false);
  const pendingRevealRef = useRef<{ color: string; label: string } | null>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const ctx2dRef = useRef<CanvasRenderingContext2D | null>(null);

  const isCenterOnDark = useCallback(() => {
    const elStart = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
    if (!ctx2dRef.current) {
      ctx2dRef.current = document
        .createElement('canvas')
        .getContext('2d', { willReadFrequently: true });
    }
    const cx = ctx2dRef.current;
    if (!cx) return false;
    for (let el = elStart; el && el !== document.documentElement; el = el.parentElement) {
      const bg = getComputedStyle(el).backgroundColor;
      cx.clearRect(0, 0, 1, 1);
      cx.fillStyle = '#000';
      cx.fillStyle = bg;
      cx.fillRect(0, 0, 1, 1);
      const p = cx.getImageData(0, 0, 1, 1).data;
      if (p[3] > 128) {
        const lum = (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
        return lum < 0.4;
      }
    }
    return false;
  }, []);

  const riseHeroCopy = useCallback((delaySec: number) => {
    if (document.querySelector('[data-loading-container], .gx')) return;
    const vh = window.innerHeight;
    const h1 = Array.from(document.querySelectorAll('h1')).find(
      (e) => e.getBoundingClientRect().top < vh && !e.closest('.u-sr-only')
    );
    if (!h1) return;
    const hero = h1.closest('section, [class*=section], header') || h1.parentElement;
    if (!hero) return;
    const els: HTMLElement[] = [];
    hero
      .querySelectorAll<HTMLElement>(
        'h1, h2, h3, p, li, a[class*=button], a[class*=btn], button, [class*=eyebrow-wrapper]'
      )
      .forEach((e) => {
        if (els.length >= 8 || els.some((o) => o.contains(e))) return;
        const r = e.getBoundingClientRect();
        if (r.top > vh * 0.92 || r.bottom < 0 || e.closest('.u-sr-only')) return;
        for (let a: HTMLElement | null = e; a && a !== hero; a = a.parentElement) {
          if (getComputedStyle(a).position === 'fixed') return;
        }
        els.push(e);
      });
    els.forEach((e, i) => {
      e.style.animationDelay = `${delaySec + i * 0.06}s`;
      e.classList.add('pt-rise');
    });
    window.setTimeout(() => {
      els.forEach((e) => {
        e.classList.remove('pt-rise');
        e.style.animationDelay = '';
      });
    }, (delaySec + els.length * 0.06 + 1.1) * 1000);
  }, []);

  const playReveal = useCallback(
    (color: string, label: string) => {
      const wrap = wrapRef.current;
      const ink = pathRef.current;
      const dot = dotRef.current;
      const word = wordRef.current;
      if (!wrap || !ink || !dot || !word) {
        busyRef.current = false;
        return;
      }
      if (tlRef.current) tlRef.current.kill();

      const totalLen = ink.getTotalLength();
      const placeDot = (p: number) => {
        const pt = ink.getPointAtLength(p * totalLen);
        dot.style.translate = `${(pt.x * window.innerWidth) / 1000}px ${(pt.y * window.innerHeight) / 1000}px`;
      };

      riseHeroCopy(0.55);
      wrap.style.setProperty('--pt-c', color);
      word.textContent = label;
      gsap.set(dot, { autoAlpha: 0, scale: 1 });
      gsap.set(wrap, { visibility: 'visible' });
      wrap.classList.add('is-on');
      gsap.set(ink, { drawSVG: '0% 100%', strokeWidth: '62%' });
      gsap.set(word, { yPercent: 0 });
      document.documentElement.classList.remove('pt-in');

      const needleObj = { p: 0 };
      placeDot(0);

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(wrap, { visibility: 'hidden' });
          busyRef.current = false;
        },
      });
      tlRef.current = tl;

      tl.to(word, { yPercent: -110, duration: 0.4, ease: 'exit' }, 0.1);
      tl.to(ink, { drawSVG: '100% 100%', duration: 1, ease: DRAW_EASE }, 0.15);
      tl.to(ink, { strokeWidth: '0.35%', duration: 0.9, ease: 'power2.out' }, 0.25);
      tl.to(
        needleObj,
        {
          p: 1,
          duration: 1,
          ease: DRAW_EASE,
          onUpdate: () => placeDot(needleObj.p),
        },
        0.15
      );
      tl.to(dot, { autoAlpha: 1, duration: 0.15, ease: 'none' }, 0.6);
      tl.call(() => wrap.classList.remove('is-on'), [], 0.6);
      tl.to(dot, { autoAlpha: 0, scale: 0, duration: 0.3, ease: 'exit' }, 0.95);
    },
    [riseHeroCopy]
  );

  // When React Router commits the new pathname, unveil the page
  useEffect(() => {
    if (pendingRevealRef.current) {
      const { color, label } = pendingRevealRef.current;
      pendingRevealRef.current = null;
      requestAnimationFrame(() => {
        playReveal(color, label);
      });
    }
  }, [location.pathname, location.search, playReveal]);

  const navigateWithTransition = useCallback(
    (to: string) => {
      if (busyRef.current) return;
      const url = new URL(to, window.location.origin);
      if (
        normalizePath(url.pathname) === normalizePath(window.location.pathname) &&
        url.search === window.location.search
      ) {
        return;
      }

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || !wrapRef.current || !pathRef.current || !dotRef.current || !wordRef.current) {
        navigate(url.pathname + url.search + url.hash);
        return;
      }

      busyRef.current = true;
      const wrap = wrapRef.current;
      const ink = pathRef.current;
      const dot = dotRef.current;
      const word = wordRef.current;
      const info = getTargetInfo(url.pathname);
      const dark = !info.isArtist && isCenterOnDark();

      if (tlRef.current) tlRef.current.kill();
      wrap.style.setProperty('--pt-c', dark ? BLUSH : info.color);
      word.textContent = info.label;
      gsap.set(dot, { autoAlpha: 0, scale: 1 });
      gsap.set(wrap, { visibility: 'visible' });
      wrap.classList.add('is-on');
      gsap.set(ink, { drawSVG: '0% 0%', strokeWidth: '0.35%' });

      const totalLen = ink.getTotalLength();
      const placeDot = (p: number) => {
        const pt = ink.getPointAtLength(p * totalLen);
        dot.style.translate = `${(pt.x * window.innerWidth) / 1000}px ${(pt.y * window.innerHeight) / 1000}px`;
      };
      const needleObj = { p: 0 };
      placeDot(0);

      const tl = gsap.timeline();
      tlRef.current = tl;
      tl.set(dot, { autoAlpha: 1 }, 0);
      tl.to(ink, { drawSVG: '0% 100%', duration: 0.9, ease: DRAW_EASE }, 0);
      tl.to(
        needleObj,
        {
          p: 1,
          duration: 0.9,
          ease: DRAW_EASE,
          onUpdate: () => placeDot(needleObj.p),
        },
        0
      );
      tl.to(dot, { autoAlpha: 0, duration: 0.15, ease: 'none' }, 0.72);
      tl.to(ink, { strokeWidth: '62%', duration: 0.65, ease: 'power2.in' }, 0.55);
      if (dark) {
        tl.to(wrap, { '--pt-c': info.color, duration: 0.3, ease: 'none' }, 0.6);
      }
      tl.fromTo(word, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'sonder' }, 0.9);
      tl.call(
        () => {
          pendingRevealRef.current = { color: info.color, label: info.label };
          navigate(url.pathname + url.search + url.hash);
        },
        [],
        1.5
      );
    },
    [isCenterOnDark, navigate]
  );

  // Global internal link interceptor matching Inline Script #8
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        busyRef.current ||
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const a = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a) return;
      if ((a.target && a.target !== '_self') || a.hasAttribute('download') || a.closest('[data-pt-ignore]')) {
        return;
      }
      const rawHref = a.getAttribute('href') || '';
      if (rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin || !/^https?:$/.test(url.protocol)) return;
      if (/\.[a-z0-9]{2,4}$/i.test(url.pathname)) return;
      if (
        normalizePath(url.pathname) === normalizePath(window.location.pathname) &&
        url.search === window.location.search
      ) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      navigateWithTransition(url.pathname + url.search + url.hash);
    };

    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, [navigateWithTransition]);

  return (
    <PageTransitionContext.Provider value={{ navigateWithTransition }}>
      {children}
      <div ref={wrapRef} className="pt-draw" aria-hidden="true">
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <path ref={pathRef} d={PAGE_TRANSITION_PATH} />
        </svg>
        <div ref={dotRef} className="pt-draw_dot" />
        <div className="pt-draw_label">
          <span className="pt-draw_clip">
            <span ref={wordRef} className="pt-draw_word" />
          </span>
        </div>
      </div>
    </PageTransitionContext.Provider>
  );
};
