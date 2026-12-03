import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsapSetup';
import { ARTISTS_BY_SLUG, ARTISTS_STACK_ORDER, ARTISTS_SPREAD_ORDER } from '../../data/artists';
import { ARTIST_FRAME_STROKE_PATH } from '../../data/svgs';
import { MarqueeBanner } from '../shared/MarqueeBanner';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export const ArtistsShowcaseSection: React.FC = () => {
  const secRef = useRef<HTMLElement>(null);
  const spreadListRef = useRef<HTMLDivElement>(null);

  const stackArtists = ARTISTS_STACK_ORDER.map((s) => ARTISTS_BY_SLUG[s]).filter(Boolean);
  const spreadArtists = ARTISTS_SPREAD_ORDER.map((s) => ARTISTS_BY_SLUG[s]).filter(Boolean);

  // 1. Stacking Cards Parallax + Entrance Reveal (Slater 62155)
  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    const cards = Array.from(sec.querySelectorAll<HTMLElement>('[data-stacking-cards-item]'));
    if (!cards.length) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 992px) and (prefers-reduced-motion: no-preference)', () => {
      cards.forEach((card, i) => {
        if (i === 0) return;
        const prev = cards[i - 1];
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'top top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          })
          .fromTo(
            prev,
            { yPercent: 0, scale: 1, '--card-dim': 0 },
            { yPercent: 50, scale: 0.92, '--card-dim': 0.5 }
          )
          .fromTo(prev.querySelector('[data-stacking-cards-img]'), { yPercent: 0 }, { yPercent: 8 }, 0);
      });
    });

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      cards.forEach((card) => {
        const q = (s: string) => card.querySelectorAll(s);
        const tl = gsap.timeline({ paused: true, defaults: { ease: 'sonder' } });
        tl.from(q('[data-style-item]'), { autoAlpha: 0, y: '0.75rem', duration: 0.8, stagger: 0.05 }, 0)
          .from(
            q('.artist_card_name > span:not(:empty)'),
            { yPercent: 105, duration: 1.1, stagger: 0.08 },
            0.05
          )
          .from(q('[data-stacking-cards-img]'), { yPercent: 12, autoAlpha: 0, duration: 1.2 }, 0.15)
          .from(
            q('.artist_card_text > *'),
            { autoAlpha: 0, y: '1.25rem', duration: 0.9, stagger: 0.1 },
            0.4
          );

        ScrollTrigger.create({
          trigger: card,
          start: 'top 70%',
          once: true,
          onEnter: () => tl.play(),
        });
      });
    });

    return () => mm.revert();
  }, []);

  // 2. Tarot Fan Spread (Inline Script #18)
  useEffect(() => {
    const list = spreadListRef.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>('.artist_list_item'));
    if (!items.length) return;

    const wide = window.matchMedia('(min-width:992px)');
    const hover = window.matchMedia('(hover:hover)');
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mid = (items.length - 1) / 2;
    const tiles: HTMLElement[] = [];
    const cleanups: Array<() => void> = [];

    items.forEach((it) => {
      const t = it.querySelector<HTMLElement>('.artist_tile');
      const img = t?.querySelector<HTMLImageElement>('.u-image');
      if (!t) return;
      tiles.push(t);

      if (!img || !img.getAttribute('src')) {
        t.classList.add('is-noimg');
      } else {
        const setSrc = () => t.style.setProperty('--src', `url("${img.currentSrc || img.src}")`);
        if (img.complete && img.naturalWidth) setSrc();
        else {
          img.addEventListener('load', setSrc);
          cleanups.push(() => img.removeEventListener('load', setSrc));
        }
      }

      const onEnter = (e: PointerEvent) => {
        if (e.pointerType === 'mouse') t.classList.add('is-inked');
      };
      const onLeave = (e: PointerEvent) => {
        if (e.pointerType === 'mouse') t.classList.remove('is-inked');
      };
      const onFocus = () => t.classList.add('is-inked');
      const onBlur = () => {
        if (hover.matches) t.classList.remove('is-inked');
      };

      t.addEventListener('pointerenter', onEnter);
      t.addEventListener('pointerleave', onLeave);
      t.addEventListener('focus', onFocus);
      t.addEventListener('blur', onBlur);
      cleanups.push(() => {
        t.removeEventListener('pointerenter', onEnter);
        t.removeEventListener('pointerleave', onLeave);
        t.removeEventListener('focus', onFocus);
        t.removeEventListener('blur', onBlur);
      });
    });

    const fan = () => {
      items.forEach((it, i) => {
        const o = wide.matches && !rm.matches ? i - mid : 0;
        it.style.setProperty('--r0', `${o * 7}deg`);
        it.style.setProperty('--y0', `${o * o * 0.9}rem`);
      });
    };

    const cv = document.createElement('canvas').getContext('2d');
    const fit = () => {
      if (!cv) return;
      items.forEach((it) => {
        const n = it.querySelector<HTMLElement>('.testimonial_title .u-text');
        if (!n) return;
        n.style.fontSize = '';
        const cs = getComputedStyle(n);
        cv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const tw = cv.measureText((n.textContent || '').trim()).width;
        const w = n.clientWidth - 32;
        if (tw > w && w > 0) {
          n.style.fontSize = `${((parseFloat(cs.fontSize) * w) / tw).toFixed(2)}px`;
        }
      });
    };

    const px = (el: HTMLElement | null) => {
      let x = 0;
      let cur = el;
      while (cur) {
        x += cur.offsetLeft;
        cur = cur.offsetParent as HTMLElement | null;
      }
      return x;
    };

    const pile = () => {
      const c = px(list) + list.clientWidth / 2;
      items.forEach((it, i) => {
        it.style.setProperty('--i', String(i));
        it.style.setProperty(
          '--dx',
          wide.matches ? `${(c - px(it) - it.offsetWidth / 2).toFixed(1)}px` : '0px'
        );
      });
    };

    let dealIo: IntersectionObserver | null = null;
    if (!rm.matches && typeof IntersectionObserver !== 'undefined') {
      pile();
      list.classList.add('is-deal');
      dealIo = new IntersectionObserver(
        (es) => {
          if (!es[0]?.isIntersecting) return;
          dealIo?.disconnect();
          pile();
          requestAnimationFrame(() => list.classList.add('is-dealt'));
          window.setTimeout(
            () => list.classList.remove('is-deal', 'is-dealt'),
            1100 + items.length * 90 + 100
          );
        },
        { threshold: 0.35 }
      );
      dealIo.observe(list);
    }

    const nearIo = new IntersectionObserver(
      (es) => {
        if (es[0]?.isIntersecting) {
          nearIo.disconnect();
          list.classList.add('is-near');
        }
      },
      { rootMargin: '800px 0px' }
    );
    nearIo.observe(list);

    let touchIo: IntersectionObserver | null = null;
    if (!hover.matches && !wide.matches) {
      touchIo = new IntersectionObserver(
        (es) => {
          es.forEach((en) => en.target.classList.toggle('is-inked', en.isIntersecting));
        },
        { rootMargin: '-48% 0px -48% 0px' }
      );
      tiles.forEach((t) => touchIo?.observe(t));
    }

    const onResize = () => {
      fan();
      fit();
    };
    window.addEventListener('resize', onResize);
    fan();
    fit();
    document.fonts?.ready.then(fit);

    return () => {
      window.removeEventListener('resize', onResize);
      dealIo?.disconnect();
      nearIo.disconnect();
      touchIo?.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  const stripQuote = (q: string) => q.trim().replace(/^["“]/, '').replace(/["”]$/, '');

  return (
    <section ref={secRef} className="u-section u-zindex-91 u-padding-0">
      <div className="u-background-slot" />
      <div className="u-container u-container-full u-width-full u-gap-2">
        <MarqueeBanner text="Our Artists" />

        <div className="u-container-full">
          {/* Desktop/All Stacking Cards (Alex Day & Nick Reed) */}
          <div className="stacking-cards__collection w-dyn-list">
            <div role="list" className="stacking-cards__list w-dyn-items">
              {stackArtists.map((artist) => (
                <div
                  key={artist.slug}
                  data-stacking-cards-item=""
                  style={{ backgroundColor: artist.accentColor }}
                  role="listitem"
                  className="stacking-cards__item w-dyn-item"
                >
                  <div className="sdsd">
                    <div data-wf--layout--variant="auto-width" className="u-layout-wrapper">
                      <div className="u-layout w-variant-1b1d171f-31c6-739b-bff9-2d7efa9674c4">
                        <div className="u-layout-column-1 w-variant-1b1d171f-31c6-739b-bff9-2d7efa9674c4">
                          <p
                            data-wf--typography-plain--variant="label-small"
                            data-number="-1"
                            className="u-text w-variant-e3ac300d-1112-a16c-6dbc-ddc94a79322a"
                          >
                            <span>Tattoo Artist</span>
                          </p>
                        </div>
                        <div className="u-layout-column-2 w-variant-1b1d171f-31c6-739b-bff9-2d7efa9674c4">
                          <p
                            data-wf--typography-plain--variant="label-small"
                            data-number="-1"
                            className="u-text w-variant-e3ac300d-1112-a16c-6dbc-ddc94a79322a"
                          >
                            <span>Sonder</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="artist_card_name_wrap">
                      <div className="w-dyn-list">
                        <div role="list" className="collection-list w-dyn-items">
                          {artist.styles.map((st) => (
                            <div key={st} data-style-item="" role="listitem" className="collection-item w-dyn-item">
                              <p
                                data-wf--typography-plain--variant="h5"
                                data-number="-1"
                                className="u-text w-variant-12e93187-f8ac-b1a1-2e50-59d85a6bf516 u-min-width-auto u-text-transform-italic u-margin-bottom-0 u-text-transform-uppercase"
                              >
                                <span>{st}</span>
                              </p>
                              <div className="u-circle" />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="stacking_card_name">
                        <h2 className="artist_card_name u-text-style-display1">
                          <span className="u-color-faded">{artist.firstName}</span>
                          <span>&nbsp;</span>
                          <span>{artist.lastName}</span>
                        </h2>
                      </div>
                    </div>
                  </div>

                  {artist.portrait && (
                    <img
                      data-stacking-cards-img=""
                      alt={artist.name}
                      src={artist.portrait}
                      loading="lazy"
                      className="stacking-cards__item-img"
                    />
                  )}

                  <div className="artist_card_text">
                    <div
                      data-number="26"
                      data-wf--typography-paragraph--variant="text-large"
                      className="u-text w-variant-fdb8e663-01e0-aae6-13eb-e6dfca16b689 u-rich-text w-richtext u-min-width-auto u-margin-bottom-0"
                    >
                      <p>{artist.aboutParagraphs[0]}</p>
                    </div>
                    {artist.quote && (
                      <div
                        data-number="23"
                        data-wf--typography-paragraph--variant="h5"
                        className="u-text w-variant-5c484503-e2a0-ac99-680d-56013d859efa u-rich-text w-richtext u-min-width-auto u-margin-bottom-0"
                      >
                        <p>
                          <span className="artist_quote_hang">“</span>
                          {stripQuote(artist.quote)}”
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="cta_source">
                    <div className="cta_source_name">
                      <p data-wf--typography-plain--variant="inherit" data-number="-1" className="u-text">
                        <span>{artist.firstName}</span>
                      </p>
                    </div>
                    <div className="cta_source_slug">
                      <p data-wf--typography-plain--variant="inherit" data-number="-1" className="u-text">
                        <span>{artist.slug}</span>
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4-Artist Tarot Fan Spread */}
          <div className="w-dyn-list">
            <div ref={spreadListRef} role="list" className="artist_list w-dyn-items">
              {spreadArtists.map((artist, i) => (
                <div key={artist.slug} role="listitem" className="artist_list_item w-dyn-item">
                  <a
                    aria-label={`${artist.name}, view portfolio`}
                    style={
                      {
                        backgroundColor: artist.accentColor,
                        '--artist-c': artist.accentColor,
                      } as React.CSSProperties
                    }
                    href={`/tattoo-artists/${artist.slug}`}
                    className={`artist_tile w-inline-block${!artist.cardImage ? ' is-noimg' : ''}`}
                  >
                    <div className="tarot_card">
                      <svg
                        className="tile_stroke"
                        viewBox="0 0 512 543.875"
                        preserveAspectRatio="xMidYMid slice"
                        aria-hidden="true"
                        focusable="false"
                        fill="none"
                      >
                        <path
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          pathLength={100}
                          d={ARTIST_FRAME_STROKE_PATH}
                        />
                      </svg>
                      <div data-num={ROMAN[i] || String(i + 1)} className="tarot_card_inner">
                        <div className="tarot_card_img">
                          <div
                            data-wf--visual-image--variant="square-1-1"
                            className="u-image-wrapper w-variant-a5f35569-5171-ee3d-f7bb-c5b2372249ac u-background-transparent u-object-fit-contain"
                          >
                            {artist.cardImage && (
                              <img
                                src={artist.cardImage}
                                loading="lazy"
                                alt={artist.cardAlt}
                                className="u-image"
                              />
                            )}
                          </div>
                        </div>
                        <div className="testimonial_title">
                          <p
                            data-wf--typography-plain--variant="h5"
                            data-number="-1"
                            className="u-text w-variant-12e93187-f8ac-b1a1-2e50-59d85a6bf516 u-margin-bottom-0"
                          >
                            <span>{artist.name}</span>
                          </p>
                          <p className="tarot_card_meta">{artist.shortStyles}</p>
                        </div>
                      </div>
                      <div className="card_overlay_wrap" />
                    </div>
                    <div className="u-sr-only">View profile</div>
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
