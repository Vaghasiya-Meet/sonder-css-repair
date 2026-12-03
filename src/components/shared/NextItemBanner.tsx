import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsapSetup';
import type { Artist, TattooStyle } from '../../types/cms';

type NextBannerProps =
  | { kind: 'artist'; nextArtist: Artist }
  | { kind: 'style'; nextStyle: TattooStyle };

export const NextItemBanner: React.FC<NextBannerProps> = (props) => {
  const secRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      const card = sec.querySelector('.artist_next_card');
      const img = sec.querySelector('.artist_next_img');
      const track = sec.querySelector('[data-artist-next-track]');

      if (img && card) {
        gsap.from(img, {
          yPercent: 10,
          duration: 1.1,
          ease: 'sonder',
          scrollTrigger: { trigger: card, start: 'top 75%', once: true },
        });
      }

      if (track) {
        const loop = gsap.to(track, {
          xPercent: -50,
          duration: 28,
          ease: 'none',
          repeat: -1,
          paused: true,
        });
        ScrollTrigger.create({
          trigger: sec,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (s) => (s.isActive ? loop.play() : loop.pause()),
        });
      }
    }, sec);

    return () => ctx.revert();
  }, [props]);

  const wordEm = props.kind === 'artist' ? 'artist' : 'style';

  return (
    <section
      ref={secRef}
      data-artist-next=""
      className={`u-section artist_next${props.kind === 'style' ? ' style_next' : ''}`}
    >
      <div className="artist_next_marquee" aria-hidden="true">
        <div data-artist-next-track="" className="artist_next_track">
          {Array.from({ length: 8 }).map((_, idx) => (
            <React.Fragment key={idx}>
              <div className="artist_next_word">
                Next <span className="artist_next_em">{wordEm}</span>
              </div>
              <div className="artist_next_dot" />
            </React.Fragment>
          ))}
        </div>
      </div>

      <h2 className="u-sr-only">Next {wordEm}</h2>

      <div className="artist_next_layout">
        <div className="w-dyn-list">
          <div role="list" className="w-dyn-items">
            {props.kind === 'artist' ? (
              <div data-artist-next-item="" role="listitem" className="w-dyn-item">
                <a
                  aria-label={`Next artist: ${props.nextArtist.name}`}
                  data-artist-next-label="Next artist: {name}"
                  data-cta-card={`View ${props.nextArtist.firstName}'s Portfolio`}
                  data-cta-href={`/tattoo-artists/${props.nextArtist.slug}`}
                  style={{ backgroundColor: props.nextArtist.accentColor }}
                  href={`/tattoo-artists/${props.nextArtist.slug}`}
                  className="artist_next_card w-inline-block"
                >
                  <div className="artist_next_top">
                    <div className="artist_next_styles u-text-style-label2">
                      {props.nextArtist.shortStyles}
                    </div>
                    <div className="artist_next_name">
                      <div className="artist_next_first">{props.nextArtist.firstName}</div>
                      <div>{props.nextArtist.lastName}</div>
                    </div>
                  </div>
                  {props.nextArtist.portrait && (
                    <img
                      src={props.nextArtist.portrait}
                      loading="lazy"
                      alt=""
                      className="artist_next_img"
                    />
                  )}
                  <div className="cta_source">
                    <div className="cta_source_name">{props.nextArtist.firstName}</div>
                    <div className="cta_source_slug">{props.nextArtist.slug}</div>
                  </div>
                </a>
              </div>
            ) : (
              <div data-artist-next-item="" role="listitem" className="w-dyn-item">
                {/* Fixes the live Webflow site's broken relative href="tattoo-styles" bug */}
                <a
                  aria-label={`Next style: ${props.nextStyle.name}`}
                  data-artist-next-label="Next style: {name}"
                  data-cta-card={`Explore ${props.nextStyle.name}`}
                  data-cta-href={`/tattoo-styles/${props.nextStyle.slug}`}
                  href={`/tattoo-styles/${props.nextStyle.slug}`}
                  className="artist_next_card w-inline-block"
                >
                  <div className="artist_next_top">
                    <div className="artist_next_styles u-text-style-label2">Tattoo Style</div>
                    <div className="artist_next_name">
                      <div>{props.nextStyle.name}</div>
                    </div>
                  </div>
                  <div aria-hidden="true" className="artist_next_img style_fan">
                    {props.nextStyle.fanImages.slice(0, 2).map((src, idx) => (
                      <div key={idx} className="style_fan_card">
                        <img src={src} loading="lazy" alt="" className="style_orbit_img" />
                      </div>
                    ))}
                  </div>
                  <div className="cta_source">
                    <div className="cta_source_name">{props.nextStyle.name}</div>
                    <div className="cta_source_slug">{props.nextStyle.slug}</div>
                  </div>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
