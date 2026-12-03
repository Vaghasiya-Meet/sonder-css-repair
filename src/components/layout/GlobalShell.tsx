import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DesktopNavbar } from './DesktopNavbar';
import { MobileBottomNav } from './MobileBottomNav';
import { StickyCtaPill } from './StickyCtaPill';
import { CookieConsent } from './CookieConsent';
import { Footer } from './Footer';

const NO_FOOTER_ROUTES = ['/tattoo-styles', '/tattoo-gallery', '/cookie-banner'];

export const GlobalShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const [cookieOpenSignal, setCookieOpenSignal] = useState(0);

  // 1. Touch class, keyboard focus flag, and click ink ripple (Inline Scripts #1, #9, #10)
  useEffect(() => {
    const html = document.documentElement;
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      html.classList.add('w-mod-touch');
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') html.setAttribute('data-kbd', '');
    };
    const onPointerDownFlag = () => {
      html.removeAttribute('data-kbd');
    };

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMouseDownInk = (e: PointerEvent) => {
      if (e.button !== 0 || e.pointerType !== 'mouse' || !fine.matches || rm.matches) return;
      const ring = document.createElement('i');
      ring.className = 'cursor-ink';
      ring.setAttribute('aria-hidden', 'true');
      ring.style.left = `${e.clientX}px`;
      ring.style.top = `${e.clientY}px`;
      document.body.appendChild(ring);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          ring.classList.add('is-go');
        });
      });
      window.setTimeout(() => ring.remove(), 650);
    };

    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('pointerdown', onPointerDownFlag, true);
    window.addEventListener('pointerdown', onMouseDownInk, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('pointerdown', onPointerDownFlag, true);
      window.removeEventListener('pointerdown', onMouseDownInk);
    };
  }, []);

  // 2. Dynamic Navbar Contrast Detection (Inline Script #12)
  useEffect(() => {
    if (pathname === '/cookie-banner') return;

    const LIGHT_TEXT = [247, 228, 232];
    const DARK_TEXT = [32, 50, 40];

    const lum = (c: number[]) => {
      const a = c.map((v) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
    };

    const contrast = (a: number[], b: number[]) => {
      const x = lum(a);
      const y = lum(b);
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
    };

    const parseRgba = (str: string): number[] | null => {
      const n = str.match(/[\d.]+/g);
      if (!n) return null;
      if (str.startsWith('color(')) {
        return [+n[0] * 255, +n[1] * 255, +n[2] * 255, n[3] == null ? 1 : +n[3]];
      }
      return [+n[0], +n[1], +n[2], n[3] == null ? 1 : +n[3]];
    };

    const themeAt = (x: number, y: number, skip: Element[]) => {
      const stack = document.elementsFromPoint(x, y);
      for (let i = 0; i < stack.length; i++) {
        const el = stack[i];
        if (skip.some((s) => s.contains(el))) continue;
        const forced = el.closest('[data-nav-theme]');
        if (forced) return forced.getAttribute('data-nav-theme') || 'light';
        const c = parseRgba(getComputedStyle(el).backgroundColor);
        if (c && c[3] >= 0.5) {
          return contrast(c, LIGHT_TEXT) > contrast(c, DARK_TEXT) ? 'dark' : 'light';
        }
      }
      return 'light';
    };

    let ticking = false;
    const check = () => {
      ticking = false;
      const bars = [
        document.querySelector<HTMLElement>('.nav_desktop_contain'),
        document.querySelector<HTMLElement>('.bottom-nav__inner'),
      ].filter((b): b is HTMLElement => b !== null);
      const skip = [
        document.querySelector('.nav_component'),
        document.querySelector('.cta_sticky'),
        ...Array.from(document.querySelectorAll('[data-nav-theme-ignore]')),
      ].filter((s): s is Element => s !== null);
      const footer = document.querySelector<HTMLElement>('[data-footer-parallax-inner][data-nav-theme]');

      bars.forEach((bar) => {
        const r = bar.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const h = bar.classList.contains('bottom-nav__inner') ? Math.min(r.height, 48) : r.height;
        let t = themeAt(r.left + r.width / 2, r.top + h / 2, skip);
        let onFooter = false;
        if (footer) {
          const f = footer.getBoundingClientRect();
          if (f.height && f.top <= r.top + h + 3 && f.bottom > r.top) {
            t = footer.getAttribute('data-nav-theme') || 'dark';
            onFooter = true;
          }
        }
        bar.classList.toggle('is-dark', t === 'dark');
        bar.classList.toggle('is-footer', onFooter);
      });
    };

    const queue = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(check);
      }
    };

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    const t1 = window.setTimeout(check, 60);
    const t2 = window.setTimeout(check, 400);
    check();

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [pathname]);

  // Standalone /cookie-banner route renders just the consent component, matching cookie-banner.html
  if (pathname === '/cookie-banner') {
    return <CookieConsent alwaysShowBanner externalOpenSignal={cookieOpenSignal} />;
  }

  const showFooter = !NO_FOOTER_ROUTES.includes(pathname);

  return (
    <div className="page_wrap">
      {/* Global SVG duotone filter (#sonder-plate) used by Tarot & Spread cards */}
      <div className="u-position-fixed" aria-hidden="true">
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
          <filter id="sonder-plate" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="linear" slope="1.6" intercept="-0.32" />
              <feFuncG type="linear" slope="1.6" intercept="-0.32" />
              <feFuncB type="linear" slope="1.6" intercept="-0.32" />
            </feComponentTransfer>
            <feComponentTransfer>
              <feFuncR type="table" tableValues=".125 .42 .902" />
              <feFuncG type="table" tableValues=".196 .49 .914" />
              <feFuncB type="table" tableValues=".157 .45 .906" />
            </feComponentTransfer>
          </filter>
        </svg>
      </div>

      <div className="nav_component">
        <a
          href="#main"
          data-pt-ignore=""
          className="nav_skip_wrap w-inline-block"
          onClick={(e) => {
            e.preventDefault();
            const main = document.getElementById('main');
            if (main) {
              main.setAttribute('tabindex', '-1');
              main.focus();
            }
          }}
        >
          <div className="nav_skip_text u-text-style-small">Skip to main content</div>
        </a>
        <DesktopNavbar />
        <MobileBottomNav />
        <div className="nav_dropdown_backdrop" />
        <div className="nav_menu_backdrop" />
      </div>

      <StickyCtaPill />
      <CookieConsent externalOpenSignal={cookieOpenSignal} />

      {/* Note: /tattoo-styles places .typo-scroll directly inside .page_wrap alongside <main> */}
      {pathname === '/tattoo-styles' ? (
        <>
          {children}
          <main id="main" className="page_main" />
        </>
      ) : (
        <main id="main" className="page_main">
          {children}
        </main>
      )}

      {showFooter && <Footer onOpenCookiePreferences={() => setCookieOpenSignal((n) => n + 1)} />}
    </div>
  );
};
