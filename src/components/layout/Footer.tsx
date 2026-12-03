import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from '../../lib/gsapSetup';
import { FOOTER_SUBLOGO_PATHS } from '../../data/svgs';
import { getLondonStudioStatus } from '../../data/studio';
import { useDrawUnderline } from '../../hooks/useGlobalAnimations';

const FOOTER_PAGES = [
  { href: '/tattoo-gallery', label: 'Gallery' },
  { href: '/find-the-shop', label: 'Find the Shop' },
  { href: '/tattoo-artists', label: 'Artists' },
  { href: '/tattoo-styles', label: 'Styles' },
];

const FOOTER_STYLES = ['Fine Line', 'Ornamental', 'Illustrative', 'Neo Traditional', 'Black & Grey'];
const WORDMARK_CUTS = [0, 11.67, 29.96, 48.96, 67.12, 82.83, 100];

interface FooterProps {
  onOpenCookiePreferences: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenCookiePreferences }) => {
  const { pathname } = useLocation();
  const wrapRef = useRef<HTMLDivElement>(null);
  const wmBoxRef = useRef<HTMLDivElement>(null);
  const wmImgRef = useRef<HTMLImageElement>(null);
  const sublogoRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLParagraphElement>(null);
  const [studioStatus, setStudioStatus] = useState(() => getLondonStudioStatus());
  const [isStatusLive, setIsStatusLive] = useState(false);

  useDrawUnderline(wrapRef, pathname);

  // Live London studio clock & open/closed status
  useEffect(() => {
    const statusEl = statusRef.current;
    if (!statusEl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer: number | null = null;

    const tick = () => setStudioStatus(getLondonStudioStatus());
    tick();

    const io = new IntersectionObserver((entries) => {
      const on = entries[0]?.isIntersecting ?? false;
      setIsStatusLive(on && !reduced);
      if (on && !timer) {
        tick();
        timer = window.setInterval(tick, 20000);
      } else if (!on && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    });
    io.observe(statusEl);

    return () => {
      io.disconnect();
      if (timer) window.clearInterval(timer);
    };
  }, []);

  // Footer Parallax (Slater 62634) & Botanical Wordmark Letter Split Reveal (Inline Script #24)
  useEffect(() => {
    const wrap = wrapRef.current;
    const box = wmBoxRef.current;
    const img = wmImgRef.current;
    const subWrap = sublogoRef.current;
    if (!wrap) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      const inner = wrap.querySelector('[data-footer-parallax-inner]');
      const dark = wrap.querySelector('[data-footer-parallax-dark]');
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start: 'clamp(top bottom)',
          end: 'clamp(top top)',
          scrub: true,
        },
      });
      if (inner) tl.from(inner, { yPercent: -25, ease: 'linear' });
      if (dark) tl.from(dark, { opacity: 0.5, ease: 'linear' }, '<');
    }, wrap);

    let io: IntersectionObserver | null = null;
    let letters: HTMLElement[] = [];
    let words: SVGGElement[] = [];

    if (box && img) {
      box.querySelectorAll('.footer_wm-layer').forEach((n) => n.remove());
      box.classList.add('footer_wm-box');
      const layer = document.createElement('div');
      layer.className = 'footer_wm-layer';
      layer.setAttribute('aria-hidden', 'true');
      box.appendChild(layer);

      const setSrc = () => {
        box.style.setProperty('--wm', `url("${img.currentSrc || img.src}")`);
      };
      if (img.complete) setSrc();
      else img.addEventListener('load', setSrc, { once: true });

      letters = [];
      for (let i = 0; i < 6; i++) {
        const clip = document.createElement('div');
        clip.className = 'footer_wm-clip';
        clip.style.clipPath = `inset(-40% ${100 - WORDMARK_CUTS[i + 1]}% 0 ${WORDMARK_CUTS[i]}%)`;
        const l = document.createElement('div');
        l.className = 'footer_wm-l';
        clip.appendChild(l);
        layer.appendChild(clip);
        letters.push(l);
      }
      box.classList.add('is-split');

      if (subWrap) {
        const gNodes = subWrap.querySelectorAll('svg g');
        if (gNodes.length === 2) {
          words = [gNodes[0] as SVGGElement, gNodes[1] as SVGGElement];
          subWrap.classList.add('is-split');
        }
      }

      const hide = () => {
        gsap.killTweensOf([...letters, ...words]);
        gsap.set(letters, { yPercent: 102 });
        gsap.set(words, { yPercent: 120 });
      };
      const play = () => {
        gsap.to(letters, { yPercent: 0, duration: 1.2, ease: 'sonder', stagger: 0.08 });
        gsap.to(words, { yPercent: 0, duration: 1, ease: 'sonder', stagger: 0.12, delay: 0.55 });
      };
      hide();

      let played = false;
      io = new IntersectionObserver(
        (entries) => {
          const e = entries[0];
          if (!e) return;
          if (e.isIntersecting && e.intersectionRatio >= 0.6 && !played) {
            played = true;
            play();
          } else if (!e.isIntersecting && e.boundingClientRect.top > window.innerHeight && played) {
            played = false;
            hide();
          }
        },
        { threshold: [0, 0.6] }
      );
      io.observe(box);
    }

    return () => {
      io?.disconnect();
      ctx.revert();
    };
  }, [pathname]);

  const currentYear = new Date().getFullYear();

  return (
    <div ref={wrapRef} data-footer-parallax="" className="footer_wrap">
      <footer data-nav-theme="dark" data-footer-parallax-inner="" className="footer_main">
        <h2 className="footer_title u-sr-only">Site footer</h2>
        <div className="footer_top_layout">
          <div className="footer_col">
            <p className="u-text-style-label2 u-color-faded">( Pages )</p>
            <section data-trigger="group" className="footer_group_wrap">
              <div role="list" className="footer_group_list">
                {FOOTER_PAGES.map((p) => (
                  <div
                    key={p.href}
                    data-trigger="hover-other focus-other"
                    role="listitem"
                    className="footer_group_item"
                  >
                    <a
                      data-draw-line=""
                      href={p.href}
                      className={`footer_link_wrap w-inline-block${pathname === p.href ? ' w--current' : ''}`}
                    >
                      <div className="footer_link_text u-text-style-h2">{p.label}</div>
                      <div data-draw-line-box="" className="text-draw__box" />
                    </a>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="footer_col">
            <p className="u-text-style-label2 u-color-faded">( Styles )</p>
            <div className="footer_styles">
              {FOOTER_STYLES.map((st) => (
                <div key={st} className="u-text-style-label2">
                  <span>{st}</span>
                  <span className="u-color-faded">&nbsp;tattoo</span>
                </div>
              ))}
            </div>
          </div>

          <div className="footer_col">
            <p className="u-text-style-label2 u-color-faded">( Contact )</p>
            <p
              ref={statusRef}
              data-studio-status=""
              className={`u-text-style-label2 is-footer-status ${
                studioStatus.open ? 'is-open' : 'is-closed'
              }${isStatusLive ? ' is-live' : ''}`}
            >
              <span className="footer_dot" aria-hidden="true" />
              <span data-status-text="">{studioStatus.text}</span>
              <span className="footer_clock">
                London <span data-clock="">{studioStatus.time}</span>
              </span>
            </p>
            <div data-number="12" className="u-grid-wrapper">
              <div className="u-grid">
                <p
                  data-wf--typography-plain--variant="text-main"
                  data-number="18"
                  className="u-text w-variant-26cc9f23-e71c-deee-cd61-36dc24f35fae u-margin-bottom-0 u-align-self-start"
                >
                  <span>Creating with ambitious brands &amp; inspiring people.</span>
                </p>
                <p
                  data-wf--typography-plain--variant="text-small"
                  data-number="-1"
                  className="u-text w-variant-fe6f474d-1651-566b-eeff-3c86e8cbf153 u-margin-bottom-0 u-align-self-start"
                >
                  <span>43 Fulham High Street, London, SW6 3JJ</span>
                </p>
                <div className="footer_socials">
                  <a
                    href="https://www.instagram.com/sondertattoolondon/"
                    target="_blank"
                    rel="noreferrer"
                    className="footer_social_link u-text-style-small"
                  >
                    Instagram
                  </a>
                  <a
                    href="https://www.tiktok.com/@sonder.tattoo.london"
                    target="_blank"
                    rel="noreferrer"
                    className="footer_social_link u-text-style-small"
                  >
                    TikTok
                  </a>
                  <a
                    href="https://www.facebook.com/sondertattoo"
                    target="_blank"
                    rel="noreferrer"
                    className="footer_social_link u-text-style-small"
                  >
                    Facebook
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="footer_logo_layout">
          <div className="footer_wordmark_wrap">
            <div ref={wmBoxRef} className="u-max-width-full">
              <img
                ref={wmImgRef}
                className="footer_wordmark_img"
                src="/assets/images/6ae6233b483664b0eb77eeae_sonder-wordmark-botanical_2x.avif"
                data-footer-wordmark=""
                alt="Sonder"
                sizes="100vw"
                loading="lazy"
              />
            </div>
            <div ref={sublogoRef} className="footer_sublogo">
              <div className="u-max-width-full">
                <div className="u-icon w-embed">
                  <svg width="388" height="44" viewBox="0 0 388 44" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g>
                      {FOOTER_SUBLOGO_PATHS.slice(0, 6).map((d, idx) => (
                        <path key={idx} d={d} fill="#FDEDF0" />
                      ))}
                    </g>
                    <g>
                      {FOOTER_SUBLOGO_PATHS.slice(6).map((d, idx) => (
                        <path key={idx + 6} d={d} fill="#FDEDF0" />
                      ))}
                    </g>
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="footer_bottom_layout">
            <div className="footer_bottom_text u-text-style-small">
              <span>© </span>
              <span data-dynamic-year=" ">{currentYear}</span>
              <span>&nbsp;Sonder Tattoo London. All rights reserved.</span>
            </div>
            <div data-trigger="group" role="list" className="footer_bottom_list">
              <div data-trigger="hover-other focus-other" role="listitem" className="footer_bottom_item">
                <a
                  href="/privacy-policy"
                  className={`footer_bottom_link_wrap w-inline-block${
                    pathname === '/privacy-policy' ? ' w--current' : ''
                  }`}
                >
                  <div className="footer_bottom_link_text u-text-style-small">Privacy Policy</div>
                </a>
              </div>
              <div data-trigger="hover-other focus-other" role="listitem" className="footer_bottom_item">
                <a
                  href="/terms-and-conditions"
                  className={`footer_bottom_link_wrap w-inline-block${
                    pathname === '/terms-and-conditions' ? ' w--current' : ''
                  }`}
                >
                  <div className="footer_bottom_link_text u-text-style-small">Terms &amp; Conditions</div>
                </a>
              </div>
              <div data-trigger="hover-other focus-other" role="listitem" className="footer_bottom_item">
                <button
                  type="button"
                  fs-consent-element="open-preferences"
                  className="footer_bottom_link_wrap is-button"
                  onClick={onOpenCookiePreferences}
                >
                  <div className="footer_bottom_link_text u-text-style-small">Cookie settings</div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
      <div data-footer-parallax-dark="" className="footer_overlay" />
    </div>
  );
};
