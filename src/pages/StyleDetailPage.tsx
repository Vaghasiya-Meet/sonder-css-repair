import React, { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { gsap, ScrollTrigger } from '../lib/gsapSetup';
import { TATTOO_STYLES, STYLES_BY_SLUG } from '../data/styles';
import { ARTISTS_BY_SLUG } from '../data/artists';
import { usePageSlaterEffects } from '../hooks/useGlobalAnimations';
import { Eyebrow } from '../components/shared/Eyebrow';
import { MarqueeBanner } from '../components/shared/MarqueeBanner';
import { ArtistMiniWall } from '../components/shared/ArtistMiniWall';
import { ArtistFramesGrid } from '../components/shared/ArtistFramesGrid';
import { ArtOfLoveSection } from '../components/shared/ArtOfLoveSection';
import { WorkShowcase } from '../components/shared/WorkShowcase';
import { NextItemBanner } from '../components/shared/NextItemBanner';
import { NotFoundPage } from './NotFoundPage';

function toRoman(n: number): string {
  if (n <= 0 || n >= 40) return String(n);
  const ones = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  return 'X'.repeat(Math.floor(n / 10)) + ones[n % 10];
}

export const StyleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const style = slug ? STYLES_BY_SLUG[slug] : undefined;
  const scopeRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const nameWrapRef = useRef<HTMLDivElement>(null);
  const h1Ref = useRef<HTMLHeadingElement>(null);

  usePageSlaterEffects(scopeRef, slug || 'style');

  useEffect(() => {
    if (!style) return;
    document.title = `${style.name} Tattoos in London — Sonder Tattoo`;
  }, [style]);

  // Auto-fit H1 + 3D Elliptical Orbit Ring + Hero Clip-Path Scrub (Inline Scripts #35 & #36)
  useEffect(() => {
    const hero = heroRef.current;
    const about = aboutRef.current;
    const nameWrap = nameWrapRef.current;
    const h1 = h1Ref.current;
    if (!style || !hero || !about || !nameWrap || !h1) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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

    fitName();
    window.addEventListener('resize', fitName);
    document.fonts?.ready.then(fitName);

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
    const clipSt = ScrollTrigger.create({
      trigger: about,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: clipHero,
      onRefresh: clipHero,
      onLeave: clipHero,
      onLeaveBack: clipHero,
    });

    // 3D Orbit Ring
    const tiles = Array.from(hero.querySelectorAll<HTMLElement>('.style_orbit_tile'));
    const N = tiles.length;
    const st = { p: 0, flat: 0 };
    const R = { x: 0, y: 0, cy: 0 };

    const measureOrbit = () => {
      const w = hero.clientWidth;
      const hh = hero.clientHeight;
      const phone = w < 768;
      R.x = w * (phone ? 0.44 : 0.4);
      R.y = hh * (phone ? 0.27 : 0.31);
      R.cy = -hh * 0.02;
    };

    const renderOrbit = () => {
      if (N < 2) return;
      const ry = R.y * (1 - 0.6 * st.flat);
      for (let i = 0; i < N; i++) {
        const a = ((i - st.p) / N) * Math.PI * 2;
        const d = (Math.cos(a) + 1) / 2;
        const e = Math.pow(d, 1.25);
        const t = tiles[i].style;
        t.transform = `translate3d(${(Math.sin(a) * R.x).toFixed(1)}px,${(
          Math.cos(a) * ry +
          R.cy
        ).toFixed(1)}px,0) scale(${(0.4 + 0.6 * e).toFixed(3)})`;
        t.opacity = (0.45 + 0.55 * e).toFixed(3);
        t.filter =
          d < 0.97
            ? `blur(${((1 - d) * 4).toFixed(2)}px) brightness(${(0.72 + 0.28 * d).toFixed(3)})`
            : 'none';
        t.zIndex = String(Math.round(d * 100));
      }
    };

    const onResizeOrbit = () => {
      measureOrbit();
      renderOrbit();
    };
    measureOrbit();
    renderOrbit();
    window.addEventListener('resize', onResizeOrbit);

    let running = false;
    let delayedCall: gsap.core.Tween | null = null;
    let stepTween: gsap.core.Tween | null = null;
    let flatSt: ScrollTrigger | null = null;
    let pauseSt: ScrollTrigger | null = null;
    let startTimeout = 0;

    if (!reduce && N >= 2) {
      const step = () => {
        if (!running) return;
        stepTween = gsap.to(st, {
          p: st.p + 1,
          duration: 1.6,
          ease: 'sonder',
          onUpdate: renderOrbit,
          onComplete: () => {
            delayedCall = gsap.delayedCall(0.9, step);
          },
        });
      };
      const play = () => {
        if (running) return;
        running = true;
        step();
      };
      const pause = () => {
        running = false;
        delayedCall?.kill();
        stepTween?.kill();
      };

      flatSt = ScrollTrigger.create({
        trigger: about,
        start: 'top bottom',
        end: 'top top',
        scrub: true,
        onUpdate: (s) => {
          st.flat = s.progress;
          renderOrbit();
        },
      });
      pauseSt = ScrollTrigger.create({
        trigger: about,
        start: 'top top',
        onEnter: pause,
        onLeaveBack: play,
      });
      startTimeout = window.setTimeout(play, 600);
    }

    return () => {
      running = false;
      window.clearTimeout(startTimeout);
      delayedCall?.kill();
      stepTween?.kill();
      flatSt?.kill();
      pauseSt?.kill();
      clipSt.kill();
      window.removeEventListener('resize', fitName);
      window.removeEventListener('resize', onResizeOrbit);
      hero.style.clipPath = '';
    };
  }, [style]);

  if (!style) {
    return <NotFoundPage />;
  }

  const spaceIdx = style.name.indexOf(' ');
  const matchingArtists = style.artistSlugs.map((s) => ARTISTS_BY_SLUG[s]).filter(Boolean);
  const currentIdx = TATTOO_STYLES.findIndex((s) => s.slug === style.slug);
  const nextStyle = TATTOO_STYLES[(currentIdx + 1) % TATTOO_STYLES.length];

  return (
    <div ref={scopeRef} className="u-display-contents">
      <div className="artist_stack style_stack">
        <section
          ref={heroRef}
          data-style-orbit=""
          className="u-section is-hero style_hero u-padding-bottom-0 u-padding-top-0"
        >
          <div className="u-background-slot" />
          <div className="u-container">
            <div aria-hidden="true" className="style_orbit">
              <div className="w-dyn-list">
                <div role="list" className="w-dyn-items">
                  {style.orbitImages.map((im, idx) => (
                    <div key={idx} role="listitem" className="style_orbit_tile w-dyn-item">
                      <img
                        src={im.src}
                        loading={idx < 3 ? 'eager' : 'lazy'}
                        fetchPriority={idx === 0 ? 'high' : undefined}
                        alt={im.alt}
                        className="style_orbit_img"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div ref={nameWrapRef} className="artist_card_name_wrap style_name_wrap">
              <div className="w-dyn-list">
                <div role="list" className="collection-list w-dyn-items">
                  {style.traits.map((trait) => (
                    <div key={trait} data-style-item="" role="listitem" className="collection-item w-dyn-item">
                      <p
                        data-wf--typography-plain--variant="h5"
                        data-number="-1"
                        className="u-text w-variant-12e93187-f8ac-b1a1-2e50-59d85a6bf516 u-min-width-auto u-text-transform-italic u-margin-bottom-0 u-text-transform-uppercase"
                      >
                        <span>{trait}</span>
                      </p>
                      <div className="u-circle u-theme-brand" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="stacking_card_name">
                <h1 ref={h1Ref} className="artist_card_name u-text-style-display1 u-text-color-1">
                  {spaceIdx > 0 ? (
                    <>
                      <span className="u-color-faded">{style.name.slice(0, spaceIdx)}</span>
                      <span> </span>
                      <span>{style.name.slice(spaceIdx + 1)}</span>
                    </>
                  ) : (
                    <span>{style.name}</span>
                  )}
                </h1>
              </div>
            </div>

            <div aria-hidden="true" className="artist_colour" />

            <div className="artist_corners">
              <div className="artist_corner u-text-style-label2">
                <div className="artist_corner_no">{toRoman(style.number)}</div>
                <div>Tattoo Style</div>
              </div>
              {style.miniWall.length > 0 && (
                <a
                  href="/tattoo-gallery"
                  className="artist_corner is-link u-text-style-label2 w-inline-block"
                >
                  <div>
                    <span data-style-count="">{style.miniWall.length}</span> pieces in the gallery
                  </div>
                  <div aria-hidden="true">↗</div>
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
                  <Eyebrow text={style.aboutEyebrow} asHeading />
                  <div
                    data-number="42"
                    data-wf--typography-paragraph--variant="h3"
                    className="u-text w-variant-ad482112-9d0e-852c-0f6e-ba1e5a3aee59 u-rich-text w-richtext u-weight-regular"
                  >
                    {style.aboutParagraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {style.quote && (
        <section
          data-highlight-split="words"
          data-highlight-ease="osmo"
          data-highlight-fade="0.12"
          data-highlight-duration="0.7"
          data-highlight-scrub="0.8"
          data-highlight-blur="7"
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
                <p>{style.quote}</p>
              </div>
              <div className="artist_quote_by u-text-style-label2">
                <div className="artist_quote_line" />
                <div>{style.name}</div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="u-section style_works u-padding-bottom-0">
        <MarqueeBanner text="Latest Works" />
        <div className="u-background-slot" />
      </section>

      <ArtistMiniWall
        items={style.miniWall}
        preposition="pieces in"
        subjectName={style.name}
      />

      {matchingArtists.length > 0 && (
        <>
          <section className="u-section style_artists">
            <div className="u-background-slot" />
            <MarqueeBanner text="Artists" />
          </section>
          <div className="style_frames">
            <ArtistFramesGrid artists={matchingArtists} />
          </div>
        </>
      )}

      <ArtOfLoveSection reviews={style.loveReviews} />
      <WorkShowcase items={style.selectedWork} />
      {nextStyle && <NextItemBanner kind="style" nextStyle={nextStyle} />}
    </div>
  );
};
