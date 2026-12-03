import React, { useEffect, useRef } from 'react';
import { gsap } from '../../lib/gsapSetup';
import { usePageTransition } from '../../providers/PageTransitionProvider';
import type { MiniWallItem } from '../../types/cms';

interface ArtistMiniWallProps {
  items: MiniWallItem[];
  preposition: 'pieces by' | 'pieces in';
  subjectName: string;
}

const SPEED = [1, 0.9, 1.08, 0.95, 1.04, 0.92, 1.1, 0.97, 1.06];

export const ArtistMiniWall: React.FC<ArtistMiniWallProps> = ({
  items,
  preposition,
  subjectName,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const { navigateWithTransition } = usePageTransition();

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !items.length) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const hint = panel.querySelector<HTMLElement>('[data-artist-mini-hint]');
    if (hint && !hover) {
      const touchHint = hint.getAttribute('data-artist-mini-hint');
      if (touchHint) hint.textContent = touchHint;
    }

    const field = panel.querySelector<HTMLElement>('.artist_mini_field');
    const cur = panel.querySelector<HTMLElement>('.artist_mini_cursor');
    const curT = panel.querySelector<HTMLElement>('[data-artist-mini-title]');
    if (!field) return;

    const W = items.map((it) => ({ src: it.src, title: it.title, r: 1.25 }));

    interface ColState {
      x: number;
      s: number;
      h: number;
      maxH: number;
    }
    interface TileState {
      el: HTMLAnchorElement;
      y: number;
      col: ColState;
    }

    let tiles: TileState[] = [];
    let colW = 0;
    let gap = 12;
    let fieldW = 0;
    const o = { x: 0, y: 0 };
    const tgt = { x: 0, y: 0 };
    let built = false;

    const mod = (a: number, b: number) => ((a % b) + b) % b;

    const render = () => {
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        const c = t.col;
        t.el.style.transform = `translate3d(${mod(c.x + o.x, fieldW) - (colW + gap)}px,${
          mod(t.y + o.y * c.s, c.h) - c.maxH - gap
        }px,0)`;
      }
    };

    const build = () => {
      const pw = panel.clientWidth;
      const ph = panel.clientHeight;
      if (!pw || !ph) return;
      gap = pw < 600 ? 8 : 12;
      colW = Math.round(Math.min(Math.max(pw * 0.17, 132), 250));
      const nC = Math.ceil((pw + colW) / (colW + gap)) + 1;
      fieldW = nC * (colW + gap);
      field.textContent = '';
      tiles = [];
      for (let c = 0; c < nC; c++) {
        const col: ColState = { x: c * (colW + gap), s: SPEED[c % SPEED.length], h: 0, maxH: 0 };
        let k = (c * 7) % W.length;
        let cnt = 0;
        while (col.h < ph + col.maxH + 2 * gap || cnt < 3) {
          const w = W[k % W.length];
          const hh = Math.round(colW * w.r);
          const a = document.createElement('a');
          a.className = 'artist_mini_tile';
          a.href = '/tattoo-gallery';
          a.tabIndex = -1;
          a.draggable = false;
          a.style.width = `${colW}px`;
          a.style.height = `${hh}px`;
          a.dataset.title = w.title;
          const im = document.createElement('img');
          im.src = w.src;
          im.alt = '';
          im.loading = 'lazy';
          im.draggable = false;
          a.appendChild(im);
          field.appendChild(a);
          tiles.push({ el: a, y: col.h, col });
          col.h += hh + gap;
          col.maxH = Math.max(col.maxH, hh);
          k++;
          cnt++;
        }
      }
      built = true;
      render();
    };

    let drag: { x: number; y: number; sx: number; sy: number; moved: boolean } | null = null;
    let active = false;

    const tick = (_time: number, dt: number) => {
      if (!drag && !reduce) {
        tgt.x -= (0.22 * dt) / 16.7;
        tgt.y -= (0.32 * dt) / 16.7;
      }
      const k = reduce ? 1 : 1 - Math.pow(0.9, dt / 16.7);
      o.x += (tgt.x - o.x) * k;
      o.y += (tgt.y - o.y) * k;
      render();
    };

    let started = false;
    let cancelled = false;
    const start = () => {
      if (started) return;
      started = true;
      Promise.all(
        W.map(
          (w) =>
            new Promise<void>((res) => {
              const im = new Image();
              im.onload = () => {
                if (im.naturalWidth) w.r = im.naturalHeight / im.naturalWidth;
                res();
              };
              im.onerror = () => res();
              im.src = w.src;
              window.setTimeout(res, 3500);
            })
        )
      ).then(() => {
        if (!cancelled) build();
      });
    };

    const nearIo = new IntersectionObserver(
      (es) => {
        if (es[0]?.isIntersecting) start();
      },
      { rootMargin: '800px 0px' }
    );
    nearIo.observe(panel);

    const visIo = new IntersectionObserver((es) => {
      const v = es[0]?.isIntersecting ?? false;
      if (v && !active) gsap.ticker.add(tick);
      if (!v && active) gsap.ticker.remove(tick);
      active = v;
    });
    visIo.observe(panel);

    const onPointerDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.button || t?.closest?.('.artist_mini_bar a')) return;
      drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false };
      panel.setPointerCapture(e.pointerId);
      panel.classList.add('is-drag');
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      tgt.x += dx * 1.4;
      tgt.y += e.pointerType === 'touch' ? 0 : dy * 1.4;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) drag.moved = true;
    };

    const endDrag = () => {
      panel.classList.remove('is-drag');
      window.setTimeout(() => {
        drag = null;
      }, 0);
    };

    const onPointerUp = (e: PointerEvent) => {
      const was = drag;
      endDrag();
      if (was && !was.moved) {
        try {
          panel.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        const hit = document
          .elementsFromPoint(e.clientX, e.clientY)
          .find((n) => n.classList?.contains('artist_mini_tile'));
        if (hit) navigateWithTransition('/tattoo-gallery');
      }
    };

    const onFieldClick = (e: MouseEvent) => e.preventDefault();

    panel.addEventListener('pointerdown', onPointerDown);
    panel.addEventListener('pointermove', onPointerMove);
    panel.addEventListener('pointerup', onPointerUp);
    panel.addEventListener('pointercancel', endDrag);
    field.addEventListener('click', onFieldClick);

    let onCursorMove: ((e: PointerEvent) => void) | null = null;
    let clearCursor: (() => void) | null = null;
    if (hover && cur && curT) {
      const cx = gsap.quickTo(cur, 'x', { duration: 0.45, ease: 'ink' });
      const cy = gsap.quickTo(cur, 'y', { duration: 0.45, ease: 'ink' });
      clearCursor = () => {
        panel.classList.remove('is-over');
        field.querySelectorAll('.is-hot').forEach((x) => x.classList.remove('is-hot'));
      };
      onCursorMove = (e: PointerEvent) => {
        const r = panel.getBoundingClientRect();
        cx(e.clientX - r.left + 18);
        cy(e.clientY - r.top + 18);
        const t = (e.target as HTMLElement | null)?.closest?.('.artist_mini_tile') as HTMLElement | null;
        if (t && !drag) {
          curT.textContent = t.dataset.title || '';
          clearCursor?.();
          panel.classList.add('is-over');
          t.classList.add('is-hot');
        } else {
          clearCursor?.();
        }
      };
      panel.addEventListener('pointermove', onCursorMove);
      panel.addEventListener('pointerleave', clearCursor);
    }

    let rw = window.innerWidth;
    let bt: number;
    const onResize = () => {
      if (!built || Math.abs(window.innerWidth - rw) < 2) return;
      rw = window.innerWidth;
      window.clearTimeout(bt);
      bt = window.setTimeout(build, 200);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelled = true;
      window.clearTimeout(bt);
      nearIo.disconnect();
      visIo.disconnect();
      if (active) gsap.ticker.remove(tick);
      panel.removeEventListener('pointerdown', onPointerDown);
      panel.removeEventListener('pointermove', onPointerMove);
      panel.removeEventListener('pointerup', onPointerUp);
      panel.removeEventListener('pointercancel', endDrag);
      field.removeEventListener('click', onFieldClick);
      if (onCursorMove) panel.removeEventListener('pointermove', onCursorMove);
      if (clearCursor) panel.removeEventListener('pointerleave', clearCursor);
      window.removeEventListener('resize', onResize);
    };
  }, [items, navigateWithTransition]);

  if (!items.length) return null;

  return (
    <section className="u-section u-padding-0">
      <div className="u-background-slot" />
      <div className="u-container u-container-full">
        <div
          ref={panelRef}
          data-artist-mini=""
          aria-label="Latest works"
          role="region"
          className="artist_mini_panel"
        >
          <div aria-hidden="true" className="artist_mini_field" />
          <div aria-hidden="true" className="artist_mini_fade" />
          <div className="artist_mini_bar">
            <div className="artist_mini_count">
              <div data-artist-mini-count="" className="artist_mini_n">
                {items.length}
              </div>
              <div>{preposition}</div>
              <div>{subjectName}</div>
              <div data-artist-mini-hint="Swipe to explore" className="artist_mini_hint">
                Drag to explore
              </div>
            </div>

            <div data-wf--button-small--variant="solid">
              <div data-trigger="hover focus" data-state="external" className="button_small_wrap">
                <div data-wf--clickable--variant="focus-ring-inside" className="clickable_wrap u-cover-absolute">
                  <a
                    aria-label="Open the tattoo gallery"
                    href="/tattoo-gallery"
                    className="clickable_link w-variant-b793638f-e9bb-2cea-c2d9-27bf5a1f754a w-inline-block"
                  />
                </div>
                <div className="button_small_line" />
                <div className="button_small_text u-text-style-label2">Open the gallery</div>
                <div className="button_small_icon">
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

          <div aria-hidden="true" className="artist_mini_cursor">
            <div data-artist-mini-title="" className="artist_mini_cursor_t">
              Title
            </div>
            <div className="artist_mini_cursor_v">View</div>
          </div>
        </div>
      </div>
    </section>
  );
};
