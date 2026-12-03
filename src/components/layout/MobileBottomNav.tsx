import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from '../../lib/gsapSetup';
import { SONDER_WORDMARK_SVG } from '../../data/svgs';

const MOBILE_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/tattoo-gallery', label: 'Gallery' },
  { href: '/find-the-shop', label: 'Find the shop' },
  { href: '/tattoo-artists', label: 'Artists' },
  { href: '/tattoo-styles', label: 'Styles' },
  { href: '/tattoo-booking-form', label: 'Contact ↗', isCta: true },
];

export const MobileBottomNav: React.FC = () => {
  const { pathname } = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const closeFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const inner = nav.querySelector<HTMLElement>('[data-bottom-nav-inner]');
    const bar = nav.querySelector<HTMLElement>('[data-bottom-nav-bar]');
    const panel = nav.querySelector<HTMLElement>('[data-bottom-nav-panel]');
    const toggle = nav.querySelector<HTMLButtonElement>('[data-bottom-nav-toggle]');
    if (!inner || !bar || !panel || !toggle) return;

    const reveals = panel.querySelectorAll('[data-bottom-nav-reveal]');
    const barTop = toggle.querySelector('.bottom-nav__toggle-bar.is--top');
    const barBot = toggle.querySelector('.bottom-nav__toggle-bar.is--btm');
    const divider = nav.querySelector('[data-bottom-nav-divider]');

    let isOpen = false;
    let enterEnd = 0;
    let dimensions = { closedW: 0, closedH: 0, openW: 0, openH: 0 };
    let tl: gsap.core.Timeline;

    const measure = () => {
      const w = inner.style.width;
      const h = inner.style.height;
      inner.style.width = 'var(--open-width)';
      inner.style.height = 'auto';
      const openW = inner.offsetWidth;
      const openH = inner.offsetHeight;
      inner.style.width = 'var(--closed-width)';
      const closedW = inner.offsetWidth;
      inner.style.width = w;
      inner.style.height = h;
      return { closedW, closedH: bar.offsetHeight, openW, openH };
    };

    const applyClosed = () => {
      gsap.set(inner, { width: dimensions.closedW, height: dimensions.closedH });
    };

    const buildTimeline = () => {
      tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'sonder' },
      });

      tl.to(
        inner,
        {
          width: () => dimensions.openW,
          height: () => dimensions.openH,
          duration: 0.65,
        },
        0
      )
        .to(
          barTop,
          {
            y: '0.175em',
            rotation: 45,
            duration: 0.4,
            ease: 'ink',
          },
          0.05
        )
        .to(
          barBot,
          {
            y: '-0.175em',
            rotation: -45,
            duration: 0.4,
            ease: 'ink',
          },
          0.05
        )
        .set(panel, { autoAlpha: 1 }, 0.1)
        .fromTo(
          reveals,
          { autoAlpha: 0, yPercent: 100 },
          { autoAlpha: 1, yPercent: 0, duration: 0.6, stagger: 0.03 },
          0.1
        );

      if (divider) {
        tl.fromTo(
          divider,
          { scaleX: 0, autoAlpha: 0 },
          { scaleX: 1, autoAlpha: 1, duration: 1.1 },
          0
        );
      }

      enterEnd = tl.duration();
      tl.addPause();

      // Close half
      tl.to(reveals, {
        autoAlpha: 0,
        yPercent: 10,
        duration: 0.25,
        ease: 'exit',
        stagger: { each: 0.01, from: 'end' },
      })
        .to(
          inner,
          {
            width: () => dimensions.closedW,
            height: () => dimensions.closedH,
            duration: 0.45,
            ease: 'ink',
          },
          '<'
        )
        .to([barTop, barBot], { y: 0, rotation: 0, duration: 0.3, ease: 'ink' }, '<')
        .set(panel, { autoAlpha: 0 });
    };

    const setState = (open: boolean) => {
      isOpen = open;
      nav.setAttribute('data-bottom-nav-open', String(open));
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'close menu' : 'open menu');
      panel.setAttribute('aria-hidden', String(!open));
      (panel as HTMLElement & { inert?: boolean }).inert = !open;
    };

    const toggleNav = () => {
      setState(!isOpen);
      if (isOpen) {
        tl.invalidate();
        if (tl.time() >= enterEnd) tl.timeScale(1).restart();
        else tl.timeScale(1).play();
      } else if (tl.time() < enterEnd) {
        tl.timeScale(1).reverse();
      } else {
        tl.timeScale(1).play();
      }
    };

    closeFnRef.current = () => {
      if (isOpen) toggleNav();
    };

    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        toggleNav();
        toggle.focus();
      }
    };

    let resizeTimer: number;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        dimensions = measure();
        if (isOpen) gsap.set(inner, { width: dimensions.openW, height: dimensions.openH });
        else {
          tl.invalidate();
          applyClosed();
        }
      }, 150);
    };

    dimensions = measure();
    applyClosed();
    buildTimeline();
    (panel as HTMLElement & { inert?: boolean }).inert = true;

    toggle.addEventListener('click', toggleNav);
    document.addEventListener('keydown', onKeydown);
    window.addEventListener('resize', onResize);

    return () => {
      window.clearTimeout(resizeTimer);
      toggle.removeEventListener('click', toggleNav);
      document.removeEventListener('keydown', onKeydown);
      window.removeEventListener('resize', onResize);
      tl.kill();
    };
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    closeFnRef.current?.();
  }, [pathname]);

  const isCurrent = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      data-bottom-nav-init=""
      data-bottom-nav-open="false"
      className="nav_mobile_wrap"
    >
      <div data-bottom-nav-inner="" className="bottom-nav__inner">
        <div aria-hidden="true" data-bottom-nav-panel="" className="bottom-nav__panel">
          <ul className="bottom-nav__list">
            {MOBILE_LINKS.map((item) => {
              const active = isCurrent(item.href);
              return (
                <li key={item.href} data-bottom-nav-reveal="" className="bottom-nav__list-item">
                  <a
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`bottom-nav__link${item.isCta ? ' is--cta' : ''}${active ? ' w--current' : ''}`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
          <div data-bottom-nav-divider="" className="bottom-nav__divider" />
          <div className="bottom-nav__secondary">
            <div className="bottom-nav__col">
              <span data-bottom-nav-reveal="" className="bottom-nav__label">
                socials
              </span>
              <ul className="bottom-nav__list">
                <li data-bottom-nav-reveal="" className="bottom-nav__list-item">
                  <a
                    href="https://www.instagram.com/sondertattoolondon/"
                    target="_blank"
                    rel="noreferrer"
                    className="bottom-nav__sublink"
                  >
                    Instagram
                  </a>
                </li>
                <li data-bottom-nav-reveal="" className="bottom-nav__list-item">
                  <a
                    href="https://www.tiktok.com/@sonder.tattoo.london"
                    target="_blank"
                    rel="noreferrer"
                    className="bottom-nav__sublink"
                  >
                    TikTok
                  </a>
                </li>
                <li data-bottom-nav-reveal="" className="bottom-nav__list-item">
                  <a
                    href="https://www.facebook.com/sondertattoo"
                    target="_blank"
                    rel="noreferrer"
                    className="bottom-nav__sublink"
                  >
                    Facebook
                  </a>
                </li>
              </ul>
            </div>
            <div className="bottom-nav__col">
              <span data-bottom-nav-reveal="" className="bottom-nav__label">
                studio
              </span>
              <ul className="bottom-nav__list">
                <li data-bottom-nav-reveal="" className="bottom-nav__list-item">
                  <a href="/find-the-shop" className="bottom-nav__sublink">
                    43 Fulham High Street,{'\n'}London, SW6 3JJ
                  </a>
                </li>
                <li data-bottom-nav-reveal="" className="bottom-nav__list-item">
                  <a href="mailto:hello@sondertattoo.com" className="bottom-nav__sublink">
                    hello@sondertattoo.com
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div data-bottom-nav-bar="" className="bottom-nav__bar">
          <a
            aria-label="Sonder home"
            href="/"
            aria-current={pathname === '/' ? 'page' : undefined}
            className={`nav_mobile_logo w-inline-block${pathname === '/' ? ' w--current' : ''}`}
          >
            <div className="u-max-width-full">
              <div
                className="u-icon w-embed"
                dangerouslySetInnerHTML={{ __html: SONDER_WORDMARK_SVG }}
              />
            </div>
          </a>
          <button
            type="button"
            data-bottom-nav-toggle=""
            aria-expanded="false"
            aria-label="open menu"
            className="bottom-nav__toggle"
          >
            <span className="bottom-nav__toggle-bar is--top" />
            <span className="bottom-nav__toggle-bar is--btm" />
          </button>
        </div>
      </div>
    </nav>
  );
};
