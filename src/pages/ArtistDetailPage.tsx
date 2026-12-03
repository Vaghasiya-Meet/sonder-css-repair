import React, { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { gsap, ScrollTrigger } from '../lib/gsapSetup';
import { ARTISTS, ARTISTS_BY_SLUG } from '../data/artists';
import { usePageSlaterEffects } from '../hooks/useGlobalAnimations';
import { Eyebrow } from '../components/shared/Eyebrow';
import { MarqueeBanner } from '../components/shared/MarqueeBanner';
import { ArtistMiniWall } from '../components/shared/ArtistMiniWall';
import { NextItemBanner } from '../components/shared/NextItemBanner';
import { NotFoundPage } from './NotFoundPage';

function toRoman(n: number): string {
  if (n <= 0 || n >= 40) return String(n);
  const ones = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  return 'X'.repeat(Math.floor(n / 10)) + ones[n % 10];
}

export const ArtistDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const artist = slug ? ARTISTS_BY_SLUG[slug] : undefined;
  const scopeRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const nameWrapRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const reviewsSecRef = useRef<HTMLElement>(null);

  usePageSlaterEffects(scopeRef, slug || 'artist');

  useEffect(() => {
    if (!artist) return;
    document.title = `${artist.name} — Tattoo Artist at Sonder London`;
    document.documentElement.style.setProperty('--artist-colour', artist.accentColor);
    return () => {
      document.documentElement.style.removeProperty('--artist-colour');
    };
  }, [artist]);

  // 1. Auto-fit H1 + portrait top + hero clip-path scrub (Inline Scripts #33 & #34)
  useEffect(() => {
    const hero = heroRef.current;
    const about = aboutRef.current;
    const nameWrap = nameWrapRef.current;
    const h1 = h1Ref.current;
    if (!artist || !hero || !about || !nameWrap || !h1) return;

    const land = window.matchMedia('(max-height:500px) and (orientation:landscape)');
    const setSize = (k: number) => {
      h1.style.setProperty('font-size', `${parseFloat(getComputedStyle(h1).fontSize) * k * 0.995}px`, 'important');
    };
    const fitName = () => {
      h1.style.removeProperty('font-size');
      h1.style.whiteSpace = 'nowrap';
      const a = nameWrap.clientWidth;
      const c = h1.children;
      if (!a || !c.length) return;
      const f = c[0] as HTMLElement;
      const l = c[c.length - 1] as HTMLElement;
      const spanW = l.getBoundingClientRect().right - f.getBoundingClientRect().left;
      if (spanW <= 0) return;
      let k = a / spanW;
      if (k >= 0.85) {
        if (k < 1 || (window.innerWidth < 992 && !land.matches)) setSize(k);
        return;
      }
      h1.style.removeProperty('white-space');
      const maxPart = Math.max(f.getBoundingClientRect().width, l.getBoundingClientRect().width);
      if (maxPart > 0) {
        k = a / maxPart;
        if (k < 1) setSize(k);
      }
    };

    const box = hero.querySelector<HTMLElement>('.u-container');
    const fitPortrait = () => {
      if (!box) return;
      let y = h1.offsetHeight;
      let el: HTMLElement | null = h1;
      while (el && el !== box) {
        y += el.offsetTop;
        el = el.offsetParent as HTMLElement | null;
      }
      hero.style.setProperty('--artist-ptop', `${Math.round(y - h1.offsetHeight * 0.4)}px`);
    };

    const onResize = () => {
      fitName();
      fitPortrait();
    };
    fitName();
    fitPortrait();
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(onResize);

    const insetTop = () => {
      const m = getComputedStyle(about).clipPath.match(/inset\(([\d.]+)px/);
      return m ? parseFloat(m[1]) : 0;
    };
    const clipHero = () => {
      const cut = Math.max(
        0,
        hero.getBoundingClientRect().bottom - about.getBoundingClientRect().top - insetTop() - 1
      );
      hero.style.clipPath = cut ? `inset(0 0 ${cut}px 0)` : '';
    };

    const st = ScrollTrigger.create({
      trigger: about,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: clipHero,
      onRefresh: clipHero,
      onLeave: clipHero,
      onLeaveBack: clipHero,
    });

    return () => {
      window.removeEventListener('resize', onResize);
      st.kill();
      hero.style.clipPath = '';
    };
  }, [artist]);

  // 2. Fanned Artist Reviews (reviews() in Inline Script #34)
  useEffect(() => {
    const sec = reviewsSecRef.current;
    if (!artist || !artist.reviews.length || !sec) return;
    const wrap = sec.querySelector<HTMLElement>('[data-testimonial-container]');
    const cont = sec.querySelector<HTMLElement>('.u-container');
    if (!wrap || !cont) return;
    const cards = Array.from(wrap.querySelectorAll<HTMLElement>('[data-testimonial-card]'));
    if (!cards.length) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const phone = window.matchMedia('(max-width: 767px)');
    const mid = (cards.length - 1) / 2;
    let pos: Array<{ x: number; y: number; rotation: number; scale: number; z: number }> = [];
    let dealt = reduce;
    let push = 0;

    const layout = () => {
      if (phone.matches) {
        gsap.set(cards, { clearProps: 'all' });
        return;
      }
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const cw = cards[0].offsetWidth;
      const pad = parseFloat(getComputedStyle(cont).paddingLeft) || 0;
      const avail = cont.clientWidth - 2 * pad;
      const step = Math.min(15 * rem, Math.max(0, (avail - cw - 7 * rem) / 2 / Math.max(mid, 1)));
      pos = cards.map((_, i) => {
        const o = i - mid;
        const a = Math.abs(o);
        return {
          x: o * step,
          y: a * a * 0.9 * rem,
          rotation: o * 5,
          scale: 1 - a * 0.05,
          z: 10 - Math.round(a),
        };
      });
      cards.forEach((c, i) => {
        c.style.zIndex = String(pos[i].z);
        gsap.set(
          c,
          dealt
            ? { x: pos[i].x, y: pos[i].y, rotation: pos[i].rotation, scale: pos[i].scale }
            : { x: 0, y: 10 * rem, rotation: 0, scale: 1 }
        );
      });
      push = Math.min(3 * rem, step * 0.6);
    };

    const spreadTo = (hot: number | null) => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      cards.forEach((c, j) => {
        const p = pos[j];
        if (!p) return;
        c.style.zIndex = String(j === hot ? 20 : p.z);
        if (hot === null) {
          gsap.to(c, { x: p.x, y: p.y, rotation: p.rotation, scale: p.scale, duration: 0.6, ease: 'ink', overwrite: 'auto' });
        } else if (j === hot) {
          gsap.to(c, { x: p.x, y: p.y - 2 * rem, rotation: 0, scale: 1.04, duration: 0.6, ease: 'ink', overwrite: 'auto' });
        } else {
          gsap.to(c, {
            x: p.x + push * (j < hot ? -1 : 1),
            y: p.y,
            rotation: p.rotation,
            scale: p.scale,
            duration: 0.6,
            ease: 'ink',
            overwrite: 'auto',
          });
        }
      });
    };

    layout();
    let rt: number;
    const onResize = () => {
      window.clearTimeout(rt);
      rt = window.setTimeout(layout, 150);
    };
    window.addEventListener('resize', onResize);

    let st: ScrollTrigger | null = null;
    if (!reduce) {
      st = ScrollTrigger.create({
        trigger: wrap,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          dealt = true;
          if (phone.matches) return;
          cards
            .map((c, i) => [c, i] as const)
            .sort((a, b) => Math.abs(a[1] - mid) - Math.abs(b[1] - mid))
            .forEach(([card, i], k) => {
              gsap.to(card, {
                x: pos[i].x,
                y: pos[i].y,
                rotation: pos[i].rotation,
                scale: pos[i].scale,
                duration: 1.1,
                ease: 'sonder',
                delay: k * 0.06,
              });
            });
        },
      });
    }

    const cleanups: Array<() => void> = [];
    cards.forEach((c, i) => {
      const onEnter = (e: PointerEvent) => {
        if (e.pointerType === 'mouse' && !phone.matches && dealt) spreadTo(i);
      };
      const onLeave = (e: PointerEvent) => {
        if (e.pointerType === 'mouse' && !phone.matches && dealt) spreadTo(null);
      };
      c.addEventListener('pointerenter', onEnter);
      c.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        c.removeEventListener('pointerenter', onEnter);
        c.removeEventListener('pointerleave', onLeave);
      });
    });

    return () => {
      window.clearTimeout(rt);
      window.removeEventListener('resize', onResize);
      st?.kill();
      cleanups.forEach((fn) => fn());
    };
  }, [artist]);

  if (!artist) {
    return <NotFoundPage />;
  }

  const currentIdx = ARTISTS.findIndex((a) => a.slug === artist.slug);
  const nextArtist = ARTISTS[(currentIdx + 1) % ARTISTS.length];

  return (
    <div ref={scopeRef} className="u-display-contents">
      <div className="artist_stack">
        <section ref={heroRef} className="u-section is-hero u-padding-bottom-0 u-padding-top-large">
          <div className="u-background-slot" />
          <div className="u-container u-flex-grow">
            <div ref={nameWrapRef} className="artist_card_name_wrap">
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
                      <div className="u-circle u-theme-brand" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="stacking_card_name">
                <h1 ref={h1Ref} className="artist_card_name u-text-style-display1 u-text-color-1">
                  <span className="u-color-faded">{artist.firstName}</span>
                  <span> </span>
                  <span>{artist.lastName}</span>
                </h1>
              </div>
            </div>

            {artist.portrait && (
              <div className="artist_portrait">
                <img
                  src={artist.portrait}
                  loading="eager"
                  fetchPriority="high"
                  alt={artist.portraitAlt}
                  className="image"
                />
              </div>
            )}

            <div
              aria-hidden="true"
              style={{ backgroundColor: artist.accentColor }}
              className="artist_colour"
            />

            <div className="artist_corners">
              <div className="artist_corner u-text-style-label2">
                <div className="artist_corner_no">{toRoman(artist.number)}</div>
                <div>Tattoo Artist</div>
              </div>
              {artist.instagramUrl && artist.instagramHandle && (
                <a
                  rel="noopener noreferrer"
                  target="_blank"
                  href={artist.instagramUrl}
                  className="artist_corner is-link u-text-style-label2 w-inline-block"
                >
                  <div>{artist.instagramHandle}</div>
                  <div aria-hidden="true">↗</div>
                  <div className="u-sr-only">(opens in a new tab)</div>
                </a>
              )}
            </div>
          </div>
        </section>

        <section
          ref={aboutRef}
          className="u-section u-padding-top-large u-padding-bottom-large u-theme-dark u-clippath-inset"
        >
          <div className="u-container u-radius-main u-flex-grow u-container-full">
            <div data-wf--layout--variant="stack-centered" className="u-layout-wrapper u-padding-inline-4">
              <div className="u-layout">
                <div className="u-layout-column-1 w-variant-d69d5003-e9bc-b347-4e02-eb46976beb1c">
                  <Eyebrow text="About The Artist" asHeading />
                  <div
                    data-number="42"
                    data-wf--typography-paragraph--variant="h3"
                    className="u-text w-variant-ad482112-9d0e-852c-0f6e-ba1e5a3aee59 u-rich-text w-richtext u-weight-regular"
                  >
                    {artist.aboutParagraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {artist.quote && (
        <section
          data-highlight-split="words"
          data-highlight-blur="7"
          data-highlight-scrub="0.8"
          data-highlight-duration="0.7"
          data-highlight-fade="0.12"
          data-highlight-ease="osmo"
          className="u-section artist_quote"
        >
          <div className="u-container">
            <div className="artist_quote_inner">
              <div
                data-highlight-text=""
                data-number="32"
                data-wf--typography-heading--variant="h2"
                className="u-heading w-variant-433d40c6-c261-f13f-c899-61d2cadf150f w-richtext u-letter-spacing-normal u-margin-bottom-8"
              >
                <p>{artist.quote}</p>
              </div>
              <div className="artist_quote_by u-text-style-label2">
                <div className="artist_quote_line" />
                <div>{artist.name}</div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section data-layered-slider-autoplay="5" data-layered-slider-init="" className="u-section u-padding-bottom-0">
        <MarqueeBanner text="Latest Works" />
        <div className="u-background-slot" />
      </section>

      <ArtistMiniWall
        items={artist.miniWall}
        preposition="pieces by"
        subjectName={artist.firstName}
      />

      {artist.reviews.length > 0 && (
        <section ref={reviewsSecRef} data-artist-reviews="" className="u-section u-padding-top-large u-padding-bottom-large">
          <div className="u-container">
            <div data-wf--layout--variant="stack-centered" className="u-layout-wrapper u-margin-bottom-8">
              <div className="u-layout">
                <div className="u-layout-column-1 w-variant-d69d5003-e9bc-b347-4e02-eb46976beb1c">
                  <div
                    data-number="20"
                    data-wf--typography-heading--variant="h2"
                    className="u-heading w-variant-433d40c6-c261-f13f-c899-61d2cadf150f w-richtext"
                  >
                    <h2>
                      What People <em>Say About</em> {artist.firstName}
                    </h2>
                  </div>
                </div>
              </div>
            </div>

            <div data-testimonial-container="" className="testimonial_cards_wrap">
              <div className="w-dyn-list">
                <div role="list" className="testimonial_cards_list w-dyn-items">
                  {artist.reviews.map((rev, idx) => (
                    <div
                      key={`${rev.reviewer}-${idx}`}
                      data-testimonial-card=""
                      role="listitem"
                      className="testimonial_card_wrap w-dyn-item"
                    >
                      <div
                        data-testimonial-card-content=""
                        data-wf--testimonial-card--variant="text"
                        className="testimonial_card"
                      >
                        <div className="testimonial_card_inner">
                          {rev.photoSrc && (
                            <div className="testimonial_card_img">
                              <div
                                data-wf--visual-image--variant="cover"
                                className="u-image-wrapper w-variant-4972adff-107c-1f37-d19c-526a2bf55c28"
                              >
                                <img src={rev.photoSrc} loading="lazy" alt={rev.photoAlt} className="u-image" />
                              </div>
                            </div>
                          )}
                          <div className="testimonial_card_text">
                            <div className="testimonial_card_top">
                              <div aria-label="5 out of 5 stars" role="img" className="rating_wrap" />
                              <div className="u-text-style-small">
                                5 star review from <strong>Google</strong>
                              </div>
                            </div>
                            <div
                              data-number="-1"
                              data-wf--typography-paragraph--variant="h6"
                              className="u-text w-variant-b8555f10-fa7d-e9ba-e262-f9aa44c27c1c u-rich-text w-richtext u-weight-regular u-alignment-start u-align-self-start u-margin-bottom-0"
                            >
                              <p>{rev.quote}</p>
                            </div>
                            {rev.ornamentSrc && (
                              <img src={rev.ornamentSrc} loading="lazy" alt="" className="testimonial_img" />
                            )}
                          </div>
                          <div className="testimonial_title">
                            <p
                              data-wf--typography-plain--variant="h5"
                              data-number="-1"
                              className="u-text w-variant-12e93187-f8ac-b1a1-2e50-59d85a6bf516 u-margin-bottom-0"
                            >
                              <span>{rev.reviewer}</span>
                            </p>
                          </div>
                        </div>
                        <div className="card_overlay_wrap" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {nextArtist && <NextItemBanner kind="artist" nextArtist={nextArtist} />}
    </div>
  );
};
