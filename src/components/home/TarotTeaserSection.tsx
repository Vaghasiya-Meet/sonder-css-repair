import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsapSetup';
import { TAROT_TEASER_CARDS } from '../../data/studio';

export const TarotTeaserSection: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const pin = root.querySelector<HTMLElement>('[data-tarot-pin]');
    const hand = root.querySelector<HTMLElement>('[data-tarot-hand]');
    const lines = Array.from(root.querySelectorAll<HTMLElement>('[data-tarot-line] > span'));
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-tarot-card]'));
    const turns = cards.map((c) => c.querySelector<HTMLElement>('[data-tarot-turn]'));
    const flips = cards.map((c) => c.querySelector<HTMLElement>('[data-tarot-flip]'));
    const names = cards.map((c) => (c.querySelector('.testimonial_title')?.textContent || '').trim());
    const N = cards.length;
    if (!N || !pin || !hand || turns.some((t) => !t) || flips.some((f) => !f)) return;

    const validTurns = turns as HTMLElement[];
    const validFlips = flips as HTMLElement[];
    const mid = (N - 1) / 2;
    const order = cards
      .map((_, i) => i)
      .sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);

    let revealed = false;
    let still = false;
    const taps: Array<gsap.core.Tween | undefined> = [];
    const face = cards.map(() => true);
    const cleanups: Array<() => void> = [];

    const tap = (i: number) => {
      if (!revealed) return;
      face[i] = !face[i];
      taps[i]?.kill();
      taps[i] = gsap.to(validFlips[i], {
        rotationY: face[i] ? 180 : 0,
        duration: still ? 0 : 0.8,
        ease: 'ink',
      });
    };

    validTurns.forEach((t, i) => {
      const onClick = () => tap(i);
      const onKeyDown = (e: KeyboardEvent) => {
        if (revealed && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          tap(i);
        }
      };
      t.addEventListener('click', onClick);
      t.addEventListener('keydown', onKeyDown);
      cleanups.push(() => {
        t.removeEventListener('click', onClick);
        t.removeEventListener('keydown', onKeyDown);
      });
    });

    const reveal = (on: boolean) => {
      revealed = on;
      validTurns.forEach((t, i) => {
        t.classList.toggle('is-live', on);
        if (on) {
          face[i] = true;
          t.setAttribute('role', 'button');
          t.tabIndex = 0;
          t.setAttribute('aria-label', `Turn over ${names[i]}`);
        } else {
          taps[i]?.kill();
          t.removeAttribute('role');
          t.removeAttribute('tabindex');
          t.removeAttribute('aria-label');
        }
      });
    };

    let snap = false;
    let mm = gsap.matchMedia();
    let cancelled = false;

    const build = () => {
      mm.add(
        {
          any: 'all',
          wide: '(min-width: 992px), (orientation: landscape) and (max-height: 500px)',
          reduce: '(prefers-reduced-motion: reduce)',
        },
        (ctx) => {
          const row = Boolean(ctx.conditions?.wide);
          still = Boolean(ctx.conditions?.reduce);
          pin.classList.remove('is-fit');
          hand.style.height = '';
          cards.forEach((c) => {
            c.style.width = '';
          });

          const gap = Math.min(36, Math.max(16, window.innerHeight * 0.03));
          const H = hand.clientHeight - 2 * gap;
          const R = 316 / 205;
          const gw = row
            ? Math.min(256, (window.innerWidth - 32) / (N * 1.14 + 0.3), (H * 0.8) / R)
            : Math.min(window.innerWidth * 0.42, 280, H / ((3 * 0.96 + 0.12) * R));
          cards.forEach((c) => {
            c.style.width = `${gw}px`;
          });

          const GRID = [
            [-0.55, -1],
            [0.55, -1],
            [0, 0],
            [-0.55, 1],
            [0.55, 1],
          ];
          const w = cards[0].offsetWidth;
          const h = cards[0].offsetHeight;

          const raw = (i: number) => {
            const d = i - mid;
            if (row || !GRID[i]) {
              return { x: d * w * 1.14, y: d * d * w * 0.04, rotation: d * 3 };
            }
            return {
              x: GRID[i][0] * w * 1.08,
              y: GRID[i][1] * h * 0.96,
              rotation: (i % 2 ? 1 : -1) * 1.5,
            };
          };

          let lo = Infinity;
          let hi = -Infinity;
          cards.forEach((_, i) => {
            const r = raw(i);
            const a = (Math.abs(r.rotation) * Math.PI) / 180;
            const e = (h / 2) * Math.cos(a) + (w / 2) * Math.sin(a);
            lo = Math.min(lo, r.y - e);
            hi = Math.max(hi, r.y + e);
          });
          const shift = (lo + hi) / 2;
          hand.style.height = `${hi - lo}px`;
          pin.classList.add('is-fit');

          const slot = (i: number) => {
            const r = raw(i);
            r.y -= shift;
            return r;
          };

          if (still) {
            root.classList.add('is-static');
            pin.classList.add('is-static');
            cards.forEach((c, i) => gsap.set(c, { zIndex: 10 + i, ...slot(i) }));
            gsap.set(validFlips, { rotationY: 180 });
            reveal(true);
            return () => {
              root.classList.remove('is-static');
              pin.classList.remove('is-static');
              reveal(false);
            };
          }

          const side = (i: number) => ((N - 1 - i) % 2 ? 1 : -1);
          cards.forEach((c, i) => {
            gsap.set(c, {
              zIndex: 10 + i,
              autoAlpha: 0,
              scale: 1,
              yPercent: 0,
              x: side(i) * (window.innerWidth / 2 + w),
              y: h * 0.35,
              rotation: side(i) * 22,
            });
          });
          gsap.set(validFlips, { rotationY: 0 });
          gsap.set(lines, { yPercent: 110 });

          const master = gsap.timeline({ paused: true, defaults: { ease: 'sonder' } });
          master.addLabel('start', 0);
          master.to(lines, { yPercent: 0, duration: 1.2, stagger: 0.1 }, 0);

          let t = 0.05;
          let last = t;
          const GAPS = [0.15, 0.12, 0.1, 0.08];
          cards.forEach((c, i) => {
            last = t;
            const sd = side(i);
            const rev = N - 1 - i;
            master.to(c, { autoAlpha: 1, duration: 0.2, ease: 'linear' }, t);
            master.to(c, { x: -sd * w * (0.04 + (i % 2) * 0.02), duration: 0.8 }, t);
            master.to(c, { y: rev * -3, duration: 0.8, ease: 'ink' }, t);
            master.to(c, { rotation: -sd * (3 + (i % 3) * 1.2), duration: 0.8 }, t);
            t += GAPS[i] || 0.1;
          });
          master.to(cards, { x: 0, rotation: 0.001, duration: 0.45, ease: 'ink' }, last + 0.75);
          master.addLabel('ready');

          cards
            .slice()
            .reverse()
            .forEach((c, k) => {
              const i = cards.indexOf(c);
              master.to(c, { scale: 1, yPercent: 0, duration: 1.2, ...slot(i) }, `ready+=${0.1 + k * 0.08}`);
            });
          master.addLabel('dealt');

          order.forEach((i, k) => {
            const d = k * 0.16;
            master.to(validFlips[i], { rotationY: 180, duration: 1.2 }, `dealt+=${d}`);
            master.to(cards[i], { yPercent: -6, scale: 1.05, duration: 0.45, ease: 'ink' }, `dealt+=${d}`);
            master.to(cards[i], { yPercent: 0, scale: 1, duration: 0.85 }, `dealt+=${d + 0.45}`);
          });
          master.addLabel('turned');

          master.eventCallback('onUpdate', () => {
            const on = master.time() >= master.labels.turned - 0.001;
            if (on !== revealed) reveal(on);
          });

          let head: gsap.core.Tween | undefined;
          const go = (name: string) => {
            const to = master.labels[name];
            const back = to < master.time();
            head?.kill();
            if (snap) {
              master.time(to);
              return;
            }
            head = gsap.to(master, {
              time: to,
              duration: Math.abs(to - master.time()) * (back ? 0.6 : 1),
              ease: 'none',
              overwrite: true,
            });
          };

          const st = ScrollTrigger.create({
            trigger: root,
            start: 'top 25%',
            onEnter: () => go('turned'),
            onLeaveBack: () => go('start'),
          });

          return () => {
            st.kill();
            head?.kill();
            master.kill();
            reveal(false);
          };
        }
      );
    };

    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
      if (cancelled) return;
      build();
      ScrollTrigger.refresh();
    });

    let lastW = window.innerWidth;
    let timer: number;
    const onResize = () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      snap = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        mm.revert();
        mm = gsap.matchMedia();
        build();
        ScrollTrigger.refresh();
        requestAnimationFrame(() => {
          snap = false;
        });
      }, 200);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      mm.revert();
      taps.forEach((t) => t?.kill());
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return (
    <div>
      <section ref={rootRef} data-tarot-teaser="" className="teaser-tarot_wrap">
        <div data-tarot-pin="" className="teaser-tarot_pin">
          <h2 className="u-sr-only">Your Stories, Our Tradition</h2>
          <p data-tarot-line="top" className="teaser-tarot_line">
            <span className="teaser-tarot_line-text">Your Stories,</span>
          </p>

          <div data-tarot-hand="" className="teaser-tarot_hand">
            {TAROT_TEASER_CARDS.map((card) => (
              <div key={card.index} data-tarot-card={card.index} className="teaser-tarot_card">
                <div data-tarot-turn="" className="teaser-tarot_turn">
                  <div data-tarot-flip="" className="teaser-tarot_flip">
                    <div aria-hidden="true" data-tarot-side="back" className="teaser-tarot_side">
                      <div>
                        <div aria-hidden="true" className="tarot-back_wrap">
                          <div className="tarot-back_inner">
                            <span className="tarot-back_mark">Sonder</span>
                            <span className="tarot-back_seal">S</span>
                            <span className="tarot-back_mark is-bottom">Fulham</span>
                          </div>
                          <div className="card_overlay_wrap is-back" />
                        </div>
                      </div>
                    </div>

                    <div data-tarot-side="front" className="teaser-tarot_side is-front">
                      <div className="tarot_card">
                        <div className="tarot_card_inner">
                          <div className="tarot_card_img">
                            <div
                              data-wf--visual-image--variant="square-1-1"
                              className="u-image-wrapper w-variant-a5f35569-5171-ee3d-f7bb-c5b2372249ac u-background-transparent u-object-fit-contain"
                            >
                              <img
                                src={card.src}
                                loading="lazy"
                                alt={card.alt}
                                sizes="256px"
                                className="u-image"
                              />
                            </div>
                          </div>
                          <div className="testimonial_title">
                            <p
                              data-wf--typography-plain--variant="h5"
                              data-number="-1"
                              className="u-text w-variant-12e93187-f8ac-b1a1-2e50-59d85a6bf516 u-margin-bottom-0"
                            >
                              <span>{card.title}</span>
                            </p>
                            <p className="tarot_card_meta">{card.meta}</p>
                          </div>
                        </div>
                        <div className="card_overlay_wrap" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <p data-tarot-line="bottom" className="teaser-tarot_line">
            <span className="teaser-tarot_line-text">Our Tradition</span>
          </p>
        </div>
      </section>
    </div>
  );
};
