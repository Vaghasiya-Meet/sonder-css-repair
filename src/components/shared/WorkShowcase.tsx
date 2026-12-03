import React, { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsapSetup';
import { HOME_SELECTED_WORK } from '../../data/studio';
import type { SelectedWorkItem } from '../../types/cms';

interface WorkShowcaseProps {
  items?: SelectedWorkItem[];
}

export const WorkShowcase: React.FC<WorkShowcaseProps> = ({ items = HOME_SELECTED_WORK }) => {
  const workRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLAnchorElement>(null);

  // 1. Selected work flex-grow accordion + image parallax (Inline Script #23)
  useEffect(() => {
    const component = workRef.current;
    if (!component) return;
    const list = component.querySelector<HTMLElement>('.work_list');
    const cards = list ? Array.from(list.querySelectorAll<HTMLElement>('.work_item')) : [];
    if (!list || !cards.length) return;

    const grow = 1 / 0.375;
    const touch = window.matchMedia('(hover: none), (max-width: 61.9375em)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = 0;
    let mobile = touch.matches;

    const ctx = gsap.context(() => {
      if (!reduce.matches) {
        cards.forEach((card) => {
          const img = card.querySelector('.work_card_visual_img');
          if (img) {
            gsap.to(img, {
              yPercent: 10,
              ease: 'none',
              scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true },
            });
          }
        });
      }
    }, component);

    const fit = () => {
      const rows = cards
        .map((c) => c.querySelector<HTMLElement>('.work_card_meta_wrap'))
        .filter((r): r is HTMLElement => r !== null);
      rows.forEach((r) => r.classList.remove('is-compact'));
      const tight = rows.some((r) => r.scrollWidth > r.clientWidth + 1);
      rows.forEach((r) => r.classList.toggle('is-compact', tight));
    };

    const geometry = () => {
      if (mobile) {
        cards.forEach((card) => {
          card.style.removeProperty('flex-grow');
          card.style.removeProperty('--capw');
          const img = card.querySelector<HTMLElement>('.work_card_visual_img');
          if (img) img.style.width = '';
        });
        fit();
        return 0;
      }
      const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
      const content = list.clientWidth - gap * (cards.length - 1);
      const target = (content * grow) / (grow + cards.length - 1);
      cards.forEach((card) => card.style.setProperty('--capw', `${Math.round(target)}px`));
      fit();
      return target;
    };

    const paint = (animate: boolean) => {
      const target = geometry();
      if (!animate) list.classList.add('is-instant');
      cards.forEach((card, i) => {
        card.classList.toggle('is-active', mobile || i === active);
        if (mobile) return;
        const open = i === active;
        const width = open ? `${target}px` : '100%';
        const img = card.querySelector<HTMLElement>('.work_card_visual_img');
        if (animate && !reduce.matches) {
          gsap.to(card, { flexGrow: open ? grow : 1, duration: 1.2, ease: 'ink', overwrite: true });
          if (img) gsap.to(img, { width, duration: 1.2, ease: 'ink', overwrite: 'auto' });
        } else {
          card.style.flexGrow = String(open ? grow : 1);
          if (img) img.style.width = width;
        }
      });
      if (!animate) {
        void list.offsetWidth;
        list.classList.remove('is-instant');
      }
    };

    const setActive = (i: number) => {
      if (i < 0 || i === active || mobile) return;
      active = i;
      paint(true);
    };

    const onPointerOver = (e: PointerEvent) => {
      if (mobile) return;
      const t = e.target as HTMLElement | null;
      const card = t?.closest?.('.work_item') as HTMLElement | null;
      if (card) setActive(cards.indexOf(card));
    };

    const onFocusIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement | null;
      const card = t?.closest?.('.work_item') as HTMLElement | null;
      if (card) setActive(cards.indexOf(card));
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const t = e.target as HTMLElement | null;
      const card = t?.closest?.('.work_item') as HTMLElement | null;
      if (!card) return;
      e.preventDefault();
      const step = e.key === 'ArrowRight' ? 1 : -1;
      const next = cards[(cards.indexOf(card) + step + cards.length) % cards.length];
      const focusable = next.querySelector<HTMLElement>('a[href], button');
      focusable?.focus();
    };

    let resizeTimer: number;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        mobile = touch.matches;
        paint(false);
      }, 150);
    };

    list.addEventListener('pointerover', onPointerOver);
    list.addEventListener('focusin', onFocusIn);
    list.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(fit);
    paint(false);

    return () => {
      window.clearTimeout(resizeTimer);
      list.removeEventListener('pointerover', onPointerOver);
      list.removeEventListener('focusin', onFocusIn);
      list.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, [items]);

  // 2. Book the Experience 12-piece masked flash CTA banner (Inline Script #22)
  useEffect(() => {
    const banner = bannerRef.current;
    if (!banner) return;
    const layers = banner.querySelectorAll<HTMLElement>('.cta_flash_layer');
    if (!layers.length) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = window.matchMedia('(hover: none)').matches;
    const lag = 9;
    let tx = 50,
      ty = 50,
      cx = 50,
      cy = 50,
      lx = -1,
      ly = -1,
      t = 0,
      last = 0;
    let hasPointer = false,
      visible = false,
      running = false,
      raf = 0;
    let scrolledAt = 0,
      odd = false;

    const setVar = (name: string, value: string) =>
      layers.forEach((layer) => layer.style.setProperty(name, value));

    const onScroll = () => {
      scrolledAt = performance.now();
    };
    if (touch) window.addEventListener('scroll', onScroll, { passive: true });

    const tick = (now: number) => {
      if (!visible) {
        running = false;
        return;
      }
      if (touch && !hasPointer) {
        if (now - scrolledAt < 180) {
          last = now;
          raf = requestAnimationFrame(tick);
          return;
        }
        odd = !odd;
        if (odd) {
          raf = requestAnimationFrame(tick);
          return;
        }
      }
      const step = Math.min(now - (last || now), 64) / 16.667;
      last = now;
      if (!hasPointer && !reduced) {
        t += 0.0042 * step;
        tx = 50 + Math.sin(t) * 34 + Math.sin(t * 0.53) * 8;
        ty = 50 + Math.sin(t * 1.7) * 22;
      }
      const k = 1 - Math.pow(1 - 1 / lag, step);
      cx += (tx - cx) * k;
      cy += (ty - cy) * k;
      if (Math.abs(cx - lx) > 0.01 || Math.abs(cy - ly) > 0.01) {
        lx = cx;
        ly = cy;
        setVar('--mx', `${cx.toFixed(2)}%`);
        setVar('--my', `${cy.toFixed(2)}%`);
        setVar('--px', `${((cx - 50) * -0.42).toFixed(2)}px`);
        setVar('--py', `${((cy - 50) * -0.3).toFixed(2)}px`);
      } else if (reduced && !hasPointer) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || !visible) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(tick);
    };

    const onEnter = () => {
      hasPointer = true;
      start();
    };
    const onLeave = () => {
      hasPointer = false;
    };
    const onMove = (e: PointerEvent) => {
      const r = banner.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 100;
      ty = ((e.clientY - r.top) / r.height) * 100;
    };

    banner.addEventListener('pointerenter', onEnter);
    banner.addEventListener('pointerleave', onLeave);
    banner.addEventListener('pointermove', onMove);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (!visible) return;
        banner.classList.add('is-active');
        start();
      },
      { rootMargin: '200px' }
    );
    io.observe(banner);

    return () => {
      visible = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      if (touch) window.removeEventListener('scroll', onScroll);
      banner.removeEventListener('pointerenter', onEnter);
      banner.removeEventListener('pointerleave', onLeave);
      banner.removeEventListener('pointermove', onMove);
    };
  }, []);

  const pad3 = (n: number) => String(n).padStart(3, '0');

  return (
    <section className="u-section u-padding-top-large u-padding-bottom-sitemarginsmall">
      <div className="u-container">
        <div ref={workRef} className="work_wrap">
          <div className="work_header_wrap">
            <p className="work_eyebrow">Selected work</p>
            <h2 className="work_title">
              <span className="work_title_lead">
                A tattoo is carried long before it is explained. It is{' '}
              </span>
              <span className="work_title_accent">We make the ones worth carrying.</span>
            </h2>
          </div>

          {items.length > 0 && (
            <div>
              <div className="work_list_wrap w-dyn-list">
                <div role="list" className="work_list w-dyn-items">
                  {items.map((item, idx) => (
                    <div key={`${item.title}-${idx}`} data-state="" role="listitem" className="work_item w-dyn-item">
                      <div className="work_card_wrap">
                        <div className="work_card_visual_wrap">
                          <div className="work_card_visual_veil" />
                          <img
                            src={item.image}
                            loading="lazy"
                            draggable={false}
                            alt={item.alt}
                            className="work_card_visual_img"
                          />
                        </div>
                        <div aria-hidden="true" className="work_card_num">
                          <p
                            data-wf--typography-plain--variant="label-small"
                            data-number="-1"
                            data-cascading-el="hide"
                            data-cascading-number=""
                            className="u-text w-variant-e3ac300d-1112-a16c-6dbc-ddc94a79322a u-alignment-center u-margin-bottom-0"
                          >
                            <span>{pad3(idx + 1)}</span>
                          </p>
                        </div>
                        <div className="work_card_content_wrap">
                          <div className="work_card_title_wrap u-text-trim-off">
                            <h3 className="work_card_title">{item.title}</h3>
                          </div>
                          <div className="work_card_meta_wrap">
                            <div
                              data-trigger="hover-if-clickable focus"
                              data-wf--pill-artist--variant="overlay"
                              className="pill_artist_wrap w-variant-46867ffb-be1a-cf01-7625-494b1c35c3c8"
                            >
                              <div
                                data-wf--clickable--variant="focus-ring-outside"
                                className="clickable_wrap u-cover-absolute"
                              >
                                <a
                                  aria-label={item.artistName}
                                  href={item.artistHref}
                                  className="clickable_link w-inline-block"
                                />
                              </div>
                              <div className="pill_artist_avatar w-variant-46867ffb-be1a-cf01-7625-494b1c35c3c8">
                                <div
                                  data-wf--visual-image--variant="cover"
                                  style={{ '--y': 0 } as React.CSSProperties}
                                  className="u-image-wrapper w-variant-4972adff-107c-1f37-d19c-526a2bf55c28 pill_artist_img"
                                >
                                  <img
                                    src={item.artistAvatar}
                                    loading="lazy"
                                    alt={item.artistName}
                                    className="u-image"
                                  />
                                </div>
                              </div>
                              <p
                                data-wf--typography-plain--variant="h6"
                                data-number="-1"
                                className="u-text w-variant-47e40b0d-02af-2673-f429-546cac42dc5a u-margin-bottom-0 pill_artist_name"
                              >
                                <span>{item.artistName}</span>
                              </p>
                            </div>
                            <div className="w-dyn-list">
                              <div role="list" className="w-dyn-items">
                                <div role="listitem" className="w-dyn-item">
                                  <div
                                    data-trigger="hover-if-clickable focus"
                                    data-wf--tag--variant="overlay"
                                    className="info_tag_wrap w-variant-0316e8d2-cf51-a4b1-245e-9dca75e7b3a9"
                                  >
                                    <p
                                      data-wf--typography-plain--variant="label-small"
                                      data-number="-1"
                                      className="u-text w-variant-e3ac300d-1112-a16c-6dbc-ddc94a79322a u-margin-bottom-0 u-min-width-auto info_tag_text"
                                    >
                                      <span>{item.style}</span>
                                    </p>
                                  </div>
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
          )}

          <a
            ref={bannerRef}
            data-trigger="hover focus"
            href="/tattoo-booking-form"
            className="cta_wrap w-inline-block"
          >
            <div className="cta_flash_layer is-far">
              <div className="cta_flash_piece is-1" />
              <div className="cta_flash_piece is-3" />
              <div className="cta_flash_piece is-5" />
              <div className="cta_flash_piece is-7" />
              <div className="cta_flash_piece is-9" />
              <div className="cta_flash_piece is-11" />
            </div>
            <div className="cta_flash_layer is-near">
              <div className="cta_flash_piece is-2" />
              <div className="cta_flash_piece is-4" />
              <div className="cta_flash_piece is-6" />
              <div className="cta_flash_piece is-8" />
              <div className="cta_flash_piece is-10" />
              <div className="cta_flash_piece is-12" />
            </div>
            <div className="cta_inner">
              <p
                data-wf--typography-plain--variant="display2"
                data-number="-1"
                className="u-text w-variant-b490510c-f26f-494b-01a1-c6ba055c8279 u-text-transform-italic u-margin-bottom-0"
              >
                <span>Book the Experience</span>
              </p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
};
