import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsapSetup';
import { TATTOO_STYLES } from '../../data/styles';
import type { TattooStyle } from '../../types/cms';

interface StylesHoverListProps {
  mode: 'home' | 'hub';
  styles?: TattooStyle[];
}

export const StylesHoverList: React.FC<StylesHoverListProps> = ({
  mode,
  styles = TATTOO_STYLES,
}) => {
  const secRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sec = secRef.current;
    if (!sec) return;

    const cleanups: Array<() => void> = [];
    const loop = mode === 'hub';

    // 1. If hub mode (/tattoo-styles), setup infinite scroll clones on desktop & active item tracking (Slater 62359)
    if (loop) {
      const isMobile = window.innerWidth <= 767;
      const list = sec.querySelector<HTMLElement>('[data-typo-scroll-list]');
      // Clean previous clones if re-running
      sec.querySelectorAll('[data-typo-clone="true"]').forEach((c) => c.remove());

      if (!isMobile && list && sec.getAttribute('data-typo-scroll-infinite') === 'true') {
        Array.from(list.querySelectorAll('[data-typo-scroll-item]')).forEach((item) => {
          const clone = item.cloneNode(true) as HTMLElement;
          clone.setAttribute('aria-hidden', 'true');
          clone.setAttribute('data-typo-clone', 'true');
          list.appendChild(clone);
        });

        const listClone = list.cloneNode(true) as HTMLElement;
        listClone.style.overflow = 'hidden';
        listClone.style.height = '100dvh';
        listClone.setAttribute('aria-hidden', 'true');
        listClone.setAttribute('data-typo-clone', 'true');
        listClone.querySelectorAll('a, button, [tabindex]').forEach((el) => {
          el.setAttribute('tabindex', '-1');
        });
        sec.appendChild(listClone);

        ScrollTrigger.refresh();
      }

      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const items = Array.from(sec.querySelectorAll<HTMLElement>('[data-typo-scroll-item]'));
      if (isTouch && items.length) {
        const inBand = new Set<Element>();
        let active: Element | null = null;
        const setActive = (el: Element | null) => {
          if (el === active) return;
          active = el;
          items.forEach((i) => i.setAttribute('data-typo-scroll-item', i === el ? 'active' : ''));
        };
        const pick = () => {
          const midline = window.innerHeight / 2;
          let closest: Element | null = null;
          let best = Infinity;
          inBand.forEach((item) => {
            const r = item.getBoundingClientRect();
            const d = Math.abs(midline - (r.top + r.height / 2));
            if (d < best) {
              best = d;
              closest = item;
            }
          });
          return closest;
        };
        const band = { rootMargin: '-49% 0px -49% 0px' };
        const io = new IntersectionObserver((entries) => {
          entries.forEach((e) => (e.isIntersecting ? inBand.add(e.target) : inBand.delete(e.target)));
          if (inBand.size) setActive(pick());
        }, band);
        items.forEach((it) => io.observe(it));
        const rootIo = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) setActive(null);
        }, band);
        rootIo.observe(sec);
        cleanups.push(() => {
          io.disconnect();
          rootIo.disconnect();
        });
      } else if (items.length) {
        items.forEach((item) => {
          const onEnter = () => {
            items.forEach((i) => i.setAttribute('data-typo-scroll-item', i === item ? 'active' : ''));
          };
          item.addEventListener('mouseenter', onEnter);
          cleanups.push(() => item.removeEventListener('mouseenter', onEnter));
        });
        const onLeaveRoot = () => {
          items.forEach((i) => i.setAttribute('data-typo-scroll-item', ''));
        };
        sec.addEventListener('mouseleave', onLeaveRoot);
        cleanups.push(() => sec.removeEventListener('mouseleave', onLeaveRoot));
      }
    }

    // 2. Desktop mask band + parallax + elastic preview photo drop (Inline Script #19)
    const area = loop ? sec : sec.querySelector<HTMLElement>('.styles_list');
    if (!area) return () => cleanups.forEach((fn) => fn());

    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1001px)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    type ItemWithTweens = HTMLElement & { _dt?: gsap.core.Tween[] | null };
    let items: ItemWithTweens[] = [];
    let wraps: HTMLElement[] = [];
    const M = {
      live: false,
      vis: false,
      x: -1,
      y: -1,
      focus: null as ItemWithTweens | null,
      target: -1,
      t: 0,
      b: 0,
      clip: [] as string[],
      raf: 0,
      prev: 0,
    };
    const P = { item: null as ItemWithTweens | null, tx: 0, ty: 0, cx: 0, cy: 0, amount: 26 };
    const D = { current: null as ItemWithTweens | null, pop: 1.15, fall: 0.75, drift: 70, tilt: 16 };

    const collect = () => {
      items = Array.from(area.querySelectorAll<ItemWithTweens>('.styles_item')).filter((it) =>
        Boolean(it.querySelector('.styles_item_image_wrap'))
      );
      wraps = items.map((it) => it.querySelector<HTMLElement>('.styles_item_image_wrap')!);
      M.clip = items.map(() => '');
      M.target = -1;
    };
    collect();

    const geo = () => {
      const lr = area.getBoundingClientRect();
      return {
        lr,
        rs: items.map((it) => {
          const r = it.getBoundingClientRect();
          return {
            top: r.top - lr.top,
            bottom: r.bottom - lr.top,
            vt: r.top,
            vb: r.bottom,
            h: r.height,
            l: r.left,
            r: r.right,
          };
        }),
      };
    };

    const setClip = (j: number, mt: string, mb: string) => {
      const s = `${mt}|${mb}`;
      if (M.clip[j] === s) return;
      M.clip[j] = s;
      wraps[j].style.setProperty('--mt', mt);
      wraps[j].style.setProperty('--mb', mb);
    };

    const setPar = (it: HTMLElement, x: number, y: number) => {
      it.style.setProperty('--px', `${x.toFixed(2)}px`);
      it.style.setProperty('--py', `${y.toFixed(2)}px`);
    };

    const pick = (g: ReturnType<typeof geo>) => {
      if (M.focus) return items.indexOf(M.focus);
      if (loop) {
        for (let i = 0; i < g.rs.length; i++) {
          const q = g.rs[i];
          if (M.y >= q.vt && M.y < q.vb && M.x >= q.l && M.x <= q.r) return i;
        }
        return -1;
      }
      if (M.x < g.lr.left || M.x > g.lr.right || M.y < g.lr.top || M.y >= g.lr.bottom) return -1;
      const y = M.y - g.lr.top;
      for (let i = 0; i < g.rs.length; i++) {
        if (y >= g.rs[i].top && y < g.rs[i].bottom) return i;
      }
      return -1;
    };

    const cardsOf = (it: HTMLElement) =>
      Array.from(it.querySelectorAll<HTMLElement>('.styles_item_media .styles_item_img_inner'));
    const off = (i: number) => (i ? 12 : -12);
    const stopItem = (it: ItemWithTweens) => {
      if (it._dt) {
        it._dt.forEach((t) => t.kill());
        it._dt = null;
      }
    };
    const showItem = (it: ItemWithTweens) => {
      const c = cardsOf(it);
      if (!c.length) return;
      stopItem(it);
      gsap.killTweensOf(c);
      it.style.zIndex = '';
      gsap.set(c, { autoAlpha: 1 });
      if (reduce) {
        gsap.set(c, { scale: 1, rotate: 0, x: 0, y: off });
        return;
      }
      it._dt = [
        gsap.fromTo(
          c,
          { scale: 0.5, rotate: (i) => (i ? 7 : -7), x: 0, y: off },
          { scale: 1, rotate: 0, x: 0, y: off, duration: D.pop, ease: 'elastic.out(1,0.7)', stagger: 0.05 }
        ),
      ];
    };
    const hideItem = (it: ItemWithTweens) => {
      const c = cardsOf(it);
      if (!c.length) return;
      stopItem(it);
      gsap.killTweensOf(c);
      if (reduce) {
        gsap.set(c, { autoAlpha: 0 });
        return;
      }
      it.style.zIndex = '7';
      it._dt = [
        gsap.to(c, {
          x: (i) => (i ? D.drift : -D.drift),
          y: (i, el: HTMLElement) => off(i) + el.offsetHeight * 1.15,
          rotate: (i) => (i ? D.tilt : -D.tilt),
          duration: D.fall,
          ease: 'exit',
          stagger: 0.04,
          onComplete: () => {
            if (D.current !== it) it.style.zIndex = '';
          },
        }),
        gsap.to(c, { autoAlpha: 0, duration: 0.2, ease: 'none', delay: D.fall * 0.7, stagger: 0.04 }),
      ];
    };

    const select = (it: ItemWithTweens | null) => {
      if (it === D.current) return;
      if (D.current) hideItem(D.current);
      if (it) showItem(it);
      D.current = it;
    };

    const allCards = () => items.flatMap(cardsOf);

    const frame = (now: number) => {
      M.raf = 0;
      const dt = M.prev ? Math.min(64, now - M.prev) : 16.67;
      M.prev = now;
      const g = geo();
      const rs = g.rs;
      const n = rs.length;
      if (!n) return;
      const target = pick(g);
      let tt: number;
      let tb: number;
      let busy = false;

      if (target >= 0) {
        const r = rs[target];
        if ((M.target < 0 && M.b - M.t < 1) || (loop && Math.abs(r.top - M.t) > r.h * 3)) {
          M.t = M.b = M.focus
            ? (r.top + r.bottom) / 2
            : M.y - g.lr.top < (r.top + r.bottom) / 2
            ? r.top
            : r.bottom;
        }
        tt = r.top;
        tb = r.bottom;
      } else {
        const edge = loop
          ? (M.t + M.b) / 2
          : M.y < g.lr.top
          ? rs[0].top
          : M.y > g.lr.bottom
          ? rs[n - 1].bottom
          : (M.t + M.b) / 2;
        tt = tb = edge;
      }
      M.target = target;
      select(target >= 0 ? items[target] : null);
      const a = reduce ? 1 : 1 - Math.pow(0.84, dt / 16.667);
      M.t += (tt - M.t) * a;
      M.b += (tb - M.b) * a;
      if (Math.abs(tt - M.t) < 0.2) M.t = tt;
      else busy = true;
      if (Math.abs(tb - M.b) < 0.2) M.b = tb;
      else busy = true;

      for (let j = 0; j < n; j++) {
        const q = rs[j];
        const top = Math.max(M.t, q.top);
        const bot = Math.min(M.b, q.bottom);
        if (bot - top <= 0.5) setClip(j, '50%', '50%');
        else setClip(j, `${(top - q.top).toFixed(1)}px`, `${(bot - q.top).toFixed(1)}px`);
      }

      if (!reduce) {
        if (target >= 0 && !M.focus) {
          const it = items[target];
          if (P.item && P.item !== it) setPar(P.item, 0, 0);
          P.item = it;
          P.tx = ((M.x - g.lr.left) / (g.lr.width || 1) - 0.5) * 2 * P.amount;
          P.ty = ((M.y - rs[target].vt) / (rs[target].h || 1) - 0.5) * 2 * P.amount;
        } else {
          P.tx = 0;
          P.ty = 0;
        }
        const k = 1 - Math.pow(0.88, dt / 16.667);
        P.cx += (P.tx - P.cx) * k;
        P.cy += (P.ty - P.cy) * k;
        if (Math.abs(P.tx - P.cx) > 0.05 || Math.abs(P.ty - P.cy) > 0.05) busy = true;
        else {
          P.cx = P.tx;
          P.cy = P.ty;
        }
        if (P.item) {
          setPar(P.item, P.cx, P.cy);
          if (!busy && P.tx === 0 && P.ty === 0) P.item = null;
        }
      }
      if (busy) kick();
    };

    const kick = () => {
      if (M.live && M.vis && !M.raf) {
        M.prev = 0;
        M.raf = requestAnimationFrame(frame);
      }
    };

    const measure = () => {
      if (!M.live) return;
      let m = 0;
      items.forEach((it) => {
        const p = it.querySelector<HTMLElement>('.styles_item_image_wrap .styles_item_img_caption .u-text');
        if (p) m = Math.max(m, p.getBoundingClientRect().width);
      });
      if (m) area.style.setProperty('--capmax', `${Math.ceil(m)}px`);
    };

    const onMove = (e: PointerEvent) => {
      M.x = e.clientX;
      M.y = e.clientY;
      kick();
    };
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) {
        M.x = -1;
        M.y = -1;
        kick();
      }
    };
    const onFocusIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement | null;
      const it = t?.closest?.('.styles_item') as ItemWithTweens | null;
      M.focus = it || null;
      kick();
    };
    const onFocusOut = () => {
      M.focus = null;
      kick();
    };
    const onResize = () => {
      measure();
      kick();
    };

    let seenIo: IntersectionObserver | null = null;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;

    const sync = () => {
      const on = mq.matches;
      if (on === M.live) return;
      M.live = on;
      collect();
      sec.classList.toggle('is-mask', on);
      sec.classList.toggle('is-parallax', on && !reduce);
      sec.classList.toggle('is-drop', on);
      items.forEach(stopItem);
      gsap.killTweensOf(allCards());
      D.current = null;

      if (on) {
        gsap.set(allCards(), { autoAlpha: 0 });
        M.t = 0;
        M.b = 0;
        M.target = -1;
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('scroll', kick, { passive: true });
        window.addEventListener('resize', onResize);
        document.addEventListener('pointerout', onOut);
        area.addEventListener('focusin', onFocusIn);
        area.addEventListener('focusout', onFocusOut);
        measure();
        ro?.observe(area);
        document.fonts?.ready.then(measure);
        seenIo = new IntersectionObserver(
          (es) => {
            M.vis = es[es.length - 1]?.isIntersecting ?? false;
            if (M.vis) kick();
            else {
              M.x = -1;
              M.y = -1;
              M.focus = null;
              select(null);
            }
          },
          { rootMargin: '200px 0px' }
        );
        seenIo.observe(sec);
        kick();
      } else {
        gsap.set(allCards(), { clearProps: 'transform,opacity,visibility' });
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('scroll', kick);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('pointerout', onOut);
        area.removeEventListener('focusin', onFocusIn);
        area.removeEventListener('focusout', onFocusOut);
        ro?.disconnect();
        seenIo?.disconnect();
        seenIo = null;
        M.vis = false;
        area.style.removeProperty('--capmax');
        if (M.raf) {
          cancelAnimationFrame(M.raf);
          M.raf = 0;
        }
        items.forEach((it, j) => {
          wraps[j]?.style.removeProperty('--mt');
          wraps[j]?.style.removeProperty('--mb');
          it.style.removeProperty('--px');
          it.style.removeProperty('--py');
          it.style.zIndex = '';
          M.clip[j] = '';
        });
      }
    };

    mq.addEventListener('change', sync);
    sync();

    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerout', onOut);
      area.removeEventListener('focusin', onFocusIn);
      area.removeEventListener('focusout', onFocusOut);
      ro?.disconnect();
      seenIo?.disconnect();
      if (M.raf) cancelAnimationFrame(M.raf);
      items.forEach(stopItem);
      cleanups.forEach((fn) => fn());
    };
  }, [mode, styles]);

  const renderRows = () =>
    styles.map((style) => (
      <div
        key={style.slug}
        role="listitem"
        data-typo-scroll-item={mode === 'hub' ? '' : undefined}
        className="styles_item w-dyn-item"
      >
        <div className="styles_item_inner_wrap">
          <div className="styles_item_content_row">
            <div className="styles_item_traits_wrap">
              <div className="w-dyn-list">
                <div role="list" className="styles_item_traits_list w-dyn-items">
                  {style.traits.map((trait) => (
                    <div key={trait} role="listitem" className="w-dyn-item">
                      <div
                        data-trigger="hover-if-clickable focus"
                        data-wf--tag--variant="base"
                        className="info_tag_wrap"
                      >
                        <p
                          data-wf--typography-plain--variant="label-small"
                          data-number="-1"
                          className="u-text w-variant-e3ac300d-1112-a16c-6dbc-ddc94a79322a u-margin-bottom-0 u-min-width-auto info_tag_text"
                        >
                          <span>{trait}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="styles_item_name_wrap">
              <p
                data-wf--typography-plain--variant="display2"
                data-number="-1"
                className="u-text w-variant-b490510c-f26f-494b-01a1-c6ba055c8279 u-margin-bottom-0"
              >
                <span>{style.name}</span>
              </p>
            </div>

            <div className="styles_item_artists_wrap">
              <div className="w-dyn-list">
                <div role="list" className="styles_item_artists_list w-dyn-items">
                  {style.artistAvatars.map((av, idx) => (
                    <div key={`${av.alt}-${idx}`} role="listitem" className="w-dyn-item">
                      <div
                        data-trigger="hover-if-clickable focus"
                        data-wf--pill-artist--variant="head"
                        className="pill_artist_wrap w-variant-a47eb706-503c-e251-ec19-ff7aaabc5e31"
                      >
                        <div className="pill_artist_avatar">
                          <div
                            data-wf--visual-image--variant="cover"
                            style={{ '--y': 0 } as React.CSSProperties}
                            className="u-image-wrapper w-variant-4972adff-107c-1f37-d19c-526a2bf55c28 pill_artist_img"
                          >
                            <img src={av.src} loading="lazy" alt={av.alt} className="u-image" />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="styles_item_image_wrap">
            <div className="styles_item_img_row">
              <div className="styles_item_img_caption">
                <h3
                  data-wf--typography-plain--variant="h1"
                  data-number="-1"
                  className="u-text w-variant-83c598b0-8cc2-f955-1996-fcb8fb10bf70 u-margin-bottom-0 u-text-transform-uppercase u-text-transform-italic"
                >
                  <span>{style.name}</span>
                </h3>
                <div aria-hidden="true" className="styles_item_cue">
                  View style
                  <div className="styles_item_cue_arrow">→</div>
                </div>
              </div>
            </div>
          </div>

          <div className="styles_item_media">
            <div className="styles_item_img_row">
              {style.previewImages[0] && (
                <div className="styles_item_img_col">
                  <div className="styles_item_img_inner">
                    <div
                      data-wf--visual-image--variant="cover"
                      className="u-image-wrapper w-variant-4972adff-107c-1f37-d19c-526a2bf55c28 u-radius-main"
                    >
                      <img
                        src={style.previewImages[0].src}
                        loading="lazy"
                        alt={style.previewImages[0].alt}
                        className="u-image"
                      />
                    </div>
                  </div>
                </div>
              )}
              <div aria-hidden="true" className="styles_item_img_caption">
                <p
                  data-wf--typography-plain--variant="h1"
                  data-number="-1"
                  className="u-text w-variant-83c598b0-8cc2-f955-1996-fcb8fb10bf70 u-margin-bottom-0 u-text-transform-uppercase u-text-transform-italic"
                >
                  <span>{style.name}</span>
                </p>
              </div>
              {style.previewImages[1] && (
                <div className="styles_item_img_col">
                  <div className="styles_item_img_inner">
                    <div
                      data-wf--visual-image--variant="cover"
                      className="u-image-wrapper w-variant-4972adff-107c-1f37-d19c-526a2bf55c28 u-radius-main"
                    >
                      <img
                        src={style.previewImages[1].src}
                        loading="lazy"
                        alt={style.previewImages[1].alt}
                        className="u-image"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div data-wf--clickable--variant="focus-ring-inside" className="clickable_wrap u-cover-absolute">
          <a
            aria-label={style.name}
            href={`/tattoo-styles/${style.slug}`}
            className="clickable_link w-variant-b793638f-e9bb-2cea-c2d9-27bf5a1f754a w-inline-block"
          />
        </div>
      </div>
    ));

  if (mode === 'hub') {
    return (
      <div
        ref={secRef}
        data-typo-scroll-infinite="true"
        data-typo-scroll-init=""
        className="typo-scroll"
      >
        <h1 className="u-sr-only">Tattoo styles at Sonder</h1>
        <div className="styles_collection_wrap w-dyn-list">
          <div data-typo-scroll-list="" role="list" className="styles_list w-dyn-items">
            {renderRows()}
          </div>
        </div>
      </div>
    );
  }

  return (
    <section ref={secRef} className="styles_wrap section_wrap u-section">
      <div className="u-container-full u-width-full u-gap-0">
        <div className="styles_header_wrap">
          <div data-wf--grid--settings-variant="default" data-number="12" className="u-grid-wrapper">
            <div
              data-large-columns="4"
              data-medium-columns="4"
              data-small-columns="4"
              data-xsmall-columns="4"
              className="u-grid"
            >
              <p
                data-wf--typography-plain--variant="label-small"
                data-number="-1"
                className="u-text w-variant-e3ac300d-1112-a16c-6dbc-ddc94a79322a u-margin-bottom-0 u-align-self-end"
              >
                <span>Vibe</span>
              </p>
              <p
                data-wf--typography-plain--variant="label-large"
                data-number="-1"
                className="u-text w-variant-b5326958-adb2-5b17-a2cc-4fa0a2cec038 u-margin-bottom-0 u-alignment-center u-column-span-2"
              >
                <span>What we do, all under one roof</span>
              </p>
              <p
                data-wf--typography-plain--variant="label-small"
                data-number="-1"
                className="u-text w-variant-e3ac300d-1112-a16c-6dbc-ddc94a79322a u-alignment-end u-margin-bottom-0"
              >
                <span>Artist</span>
              </p>
            </div>
          </div>
        </div>

        <div className="styles_collection_wrap w-dyn-list">
          <div role="list" className="styles_list w-dyn-items">
            {renderRows()}
          </div>
        </div>
      </div>
    </section>
  );
};
