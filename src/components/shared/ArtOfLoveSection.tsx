import React, { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsapSetup';
import type { LoveReviewItem } from '../../types/cms';
import { HOME_LOVE_REVIEWS } from '../../data/studio';

const CARDS_CONFIG = [
  { y: [35, -20], rot: [-2, -1], scrub: 1.2 },
  { y: [55, -30], rot: [2, 1], scrub: 1.6 },
  { y: [25, -15], rot: [-1.5, -0.5], scrub: 1 },
  { y: [45, -25], rot: [1.5, 0.5], scrub: 1.4 },
  { y: [55, -30], rot: [-2, -1], scrub: 1.6 },
  { y: [40, -20], rot: [2, 1], scrub: 1.3 },
];

function stripWrappingQuotes(q: string) {
  return q.trim().replace(/^\s*[“"]\s*/, '').replace(/\s*[”"]\s*$/, '');
}

export const ArtOfLoveSection: React.FC<{ reviews?: LoveReviewItem[] }> = ({
  reviews = HOME_LOVE_REVIEWS,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const text = titleWrapRef.current;
    if (!section || !text) return;

    const cards = Array.from(section.querySelectorAll<HTMLElement>('[data-love-card]'));
    if (!cards.length) return;

    const homeParent = text.parentNode;
    const nextSibling = text.nextSibling;

    const mm = gsap.matchMedia();
    mm.add(
      {
        desk: '(min-width: 992px)',
        tab: '(min-width: 768px) and (max-width: 991px)',
        phone: '(max-width: 767px)',
        reduce: '(prefers-reduced-motion: reduce)',
      },
      (ctx) => {
        const c = ctx.conditions || {};
        if (c.phone) {
          if (cards[2]) {
            cards[2].after(text);
            text.setAttribute('role', 'listitem');
          }
          cards.forEach((card, i) => {
            const t = i % 2 ? 1 : -1;
            if (c.reduce) {
              gsap.set(card, { rotation: 0.5 * t });
              return;
            }
            gsap.fromTo(
              card,
              { y: 24, rotation: 1.25 * t },
              {
                y: -24,
                rotation: 0.5 * t,
                ease: 'none',
                scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
              }
            );
          });
          return () => {
            text.removeAttribute('role');
            homeParent?.insertBefore(text, nextSibling);
          };
        }

        if (c.desk) {
          cards.forEach((card, i) => {
            const cfg = CARDS_CONFIG[i % CARDS_CONFIG.length];
            if (!cfg) return;
            if (c.reduce) {
              gsap.set(card, { rotation: cfg.rot[1] });
              return;
            }
            gsap.fromTo(
              card,
              { yPercent: cfg.y[0], rotation: cfg.rot[0] },
              {
                yPercent: cfg.y[1],
                rotation: cfg.rot[1],
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: cfg.scrub,
                },
              }
            );
          });
          if (!c.reduce) {
            gsap.fromTo(
              text,
              { y: '8%' },
              {
                y: '-8%',
                ease: 'none',
                scrollTrigger: { trigger: section, start: 'top bottom', end: 'bottom top', scrub: 6 },
              }
            );
          }
        }

        if (c.tab && !c.reduce) {
          cards.forEach((card, i) => {
            gsap.fromTo(
              card,
              { y: i % 2 ? 60 : 30, rotation: i % 2 ? 1.5 : -1.5 },
              {
                y: i % 2 ? -60 : -30,
                rotation: 0,
                ease: 'none',
                scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
              }
            );
          });
        }
      }
    );

    return () => mm.revert();
  }, [reviews]);

  if (!reviews.length) return null;

  return (
    <section ref={sectionRef} data-love-wrap="" className="love_wrap">
      <div className="love_cards_wrap">
        <div className="love_wrap w-dyn-list">
          <div data-love-list="" role="list" className="love_list w-dyn-items">
            {reviews.map((rev, i) => {
              const nameId = `love-name-${i + 1}`;
              return (
                <div key={`${rev.reviewer}-${i}`} data-love-card="" role="listitem" className="love_card w-dyn-item">
                  <figure
                    aria-labelledby={nameId}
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
                        <blockquote
                          data-number="-1"
                          data-wf--typography-paragraph--variant="h6"
                          className="u-text w-variant-b8555f10-fa7d-e9ba-e262-f9aa44c27c1c u-rich-text w-richtext u-weight-regular u-alignment-start u-align-self-start u-margin-bottom-0"
                        >
                          <p>{stripWrappingQuotes(rev.quote)}</p>
                        </blockquote>
                        {rev.ornamentSrc && (
                          <img src={rev.ornamentSrc} loading="lazy" alt="" className="testimonial_img" />
                        )}
                      </div>
                      <div id={nameId} className="testimonial_title">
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
                  </figure>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="love_lines" aria-hidden="true">
        <div className="love_line" />
        <div className="love_line" />
        <div className="love_line" />
        <div className="love_line u-hide-mobile" />
      </div>

      <div ref={titleWrapRef} data-love-text="" className="love_title_wrap">
        <div className="love_title_inner">
          <h2 id="art-of-love" data-fit-width="" aria-label="Art of Love" className="love_title">
            Art
            <br />
            of
            <br />
            Love
          </h2>
        </div>
      </div>
    </section>
  );
};
