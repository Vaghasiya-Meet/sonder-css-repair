import React, { useEffect, useRef } from 'react';
import type { Artist } from '../../types/cms';
import { ARTIST_FRAME_STROKE_PATH } from '../../data/svgs';

export const ArtistFramesGrid: React.FC<{ artists: Artist[] }> = ({ artists }) => {
  const secRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;

    const cards = Array.from(sec.querySelectorAll<HTMLElement>('.artist_card'));
    if (!cards.length) return;

    cards.forEach((c) => {
      const v = c.style.borderColor || c.style.borderTopColor;
      if (v) c.style.setProperty('--c', v);
    });

    const names = Array.from(sec.querySelectorAll<HTMLElement>('.artist_frame_name'));
    const fit = () => {
      names.forEach((n) => {
        n.style.fontSize = '';
      });
      let k = 1;
      names.forEach((n) => {
        const max = n.clientWidth;
        if (!max) return;
        Array.from(n.children).forEach((s) => {
          const el = s as HTMLElement;
          if (el.offsetWidth > max) k = Math.min(k, max / el.offsetWidth);
        });
      });
      if (k < 1) {
        names.forEach((n) => {
          n.style.fontSize = `${parseFloat(getComputedStyle(n).fontSize) * k * 0.98}px`;
        });
      }
    };

    document.fonts?.ready.then(fit);
    fit();

    let rt: number;
    const onResizeFit = () => {
      window.clearTimeout(rt);
      rt = window.setTimeout(fit, 120);
    };
    window.addEventListener('resize', onResizeFit);

    // Touch screen scroll-scrubbed stroke flood
    if (window.matchMedia('(hover: hover)').matches) {
      return () => {
        window.clearTimeout(rt);
        window.removeEventListener('resize', onResizeFit);
      };
    }

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const items = cards
      .map((c) => ({
        el: c,
        frame: c.querySelector<HTMLElement>('.artist_frame'),
        stroke: c.querySelector<SVGSVGElement>('.artist_frame_stroke'),
      }))
      .filter((i): i is { el: HTMLElement; frame: HTMLElement; stroke: SVGSVGElement } =>
        Boolean(i.frame && i.stroke)
      );

    items.forEach((i) => {
      i.stroke.style.transition = 'none';
    });

    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      items.forEach((i) => {
        const r = i.frame.getBoundingClientRect();
        let p = Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.8)));
        if (rm) p = p > 0.5 ? 1 : 0;
        i.stroke.style.setProperty('--ai-len', (100 * Math.min(1, p / 0.7)).toFixed(2));
        i.stroke.style.setProperty('--ai-w', `${(120 * Math.pow(p, 3)).toFixed(2)}cqmax`);
        i.el.classList.toggle('is-flooded', p > 0.7);
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    update();

    return () => {
      window.clearTimeout(rt);
      window.removeEventListener('resize', onResizeFit);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
    };
  }, [artists]);

  return (
    <section ref={secRef} className="artist_frames">
      <div className="artist_frames_contain">
        <div>
          <div className="w-dyn-list">
            <div role="list" className="artist_frames_list w-dyn-items">
              {artists.map((artist) => (
                <div key={artist.slug} role="listitem" className="artist_frames_item w-dyn-item">
                  <div
                    style={
                      {
                        borderColor: artist.accentColor,
                        '--c': artist.accentColor,
                      } as React.CSSProperties
                    }
                    className="artist_card"
                  >
                    <div className="artist_frame">
                      <div className="w-embed">
                        <svg
                          className="artist_frame_stroke"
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
                      </div>
                      <p className="artist_frame_role u-text-style-label2">Artist</p>
                      <h2 className="u-sr-only">{artist.name}</h2>
                      <div aria-hidden="true" className="artist_frame_name">
                        <div className="artist_frame_first">{artist.firstName}</div>
                        <div className="artist_frame_last">{artist.lastName}</div>
                      </div>
                      <div className="artist_frame_note u-text-style-label2">Photo coming soon</div>
                      {artist.portrait && (
                        <img
                          src={artist.portrait}
                          loading="eager"
                          alt={artist.name}
                          className="artist_frame_img"
                        />
                      )}
                    </div>

                    <div className="artist_frame_text">
                      <div className="artist_frame_styles">
                        <div className="artist_frame_dot" />
                        <p className="artist_frame_styles_text u-text-style-main">{artist.shortStyles}</p>
                      </div>
                      <div>
                        <div data-trigger="hover focus" data-state="external" className="button_link_wrap">
                          <div
                            data-wf--clickable--variant="focus-ring-outside"
                            className="clickable_wrap u-cover-absolute"
                          >
                            <a
                              aria-label="View portfolio"
                              href={`/tattoo-artists/${artist.slug}`}
                              className="clickable_link w-inline-block"
                            />
                          </div>
                          <div aria-hidden="true" className="button_link_label">
                            <div className="button_link_swap">
                              <div className="button_link_stack">
                                <div className="button_link_face">View portfolio</div>
                                <div className="button_link_face">View portfolio</div>
                              </div>
                            </div>
                            <div className="button_link_rest" />
                            <div className="button_link_line" />
                          </div>
                          <div className="button_link_icon">
                            <div className="w-embed">
                              <svg className="button_icon_svg is-right is-a" viewBox="0 0 12 12" aria-hidden="true">
                                <path d="M1 6h10M6.5 1.5 11 6l-4.5 4.5" />
                              </svg>
                              <svg className="button_icon_svg is-right is-b" viewBox="0 0 12 12" aria-hidden="true">
                                <path d="M1 6h10M6.5 1.5 11 6l-4.5 4.5" />
                              </svg>
                              <svg className="button_icon_svg is-out is-a" viewBox="0 0 12 12" aria-hidden="true">
                                <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" />
                              </svg>
                              <svg className="button_icon_svg is-out is-b" viewBox="0 0 12 12" aria-hidden="true">
                                <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
