import React, { useEffect, useRef } from 'react';

function shuffled<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loadTiles(img: HTMLImageElement, paper: string): Promise<HTMLCanvasElement[]> {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      const cols = Number(img.getAttribute('data-cols')) || 9;
      const n = Number(img.getAttribute('data-count')) || 54;
      const cell = im.width / cols;
      const out: HTMLCanvasElement[] = [];
      for (let i = 0; i < n; i++) {
        const T = 160;
        const pad = 14;
        const c = document.createElement('canvas');
        const g = c.getContext('2d')!;
        c.width = c.height = T + pad * 2;
        const rr = (x: number, y: number, w: number, h: number, r: number) => {
          g.beginPath();
          if (g.roundRect) g.roundRect(x, y, w, h, r);
          else g.rect(x, y, w, h);
        };
        g.save();
        g.shadowColor = 'rgba(20,32,26,.28)';
        g.shadowBlur = 10;
        g.shadowOffsetY = 4;
        g.fillStyle = paper;
        rr(pad, pad, T, T, 10);
        g.fill();
        g.restore();

        g.save();
        rr(pad + 5, pad + 5, T - 10, T - 10, 6);
        g.clip();
        g.drawImage(
          im,
          (i % cols) * cell,
          Math.floor(i / cols) * cell,
          cell,
          cell,
          pad + 5,
          pad + 5,
          T - 10,
          T - 10
        );
        g.restore();
        out.push(c);
      }
      res(shuffled(out));
    };
    im.onerror = () => res([]);
    im.src = img.getAttribute('src') || '';
  });
}

export const NotFoundPage: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.title = 'Page Not Found — Sonder Tattoo London';
    const root = rootRef.current;
    if (!root) return;

    const H = document.documentElement;
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const css = getComputedStyle(H);
    const tok = (n: string, f: string) => (css.getPropertyValue(n) || '').trim() || f;

    const cv = root.querySelector<HTMLCanvasElement>('.e404_canvas');
    const stage = root.querySelector<HTMLElement>('[data-e404-stage]');
    const btn = root.querySelector<HTMLElement>('[data-e404-toggle]');
    const sprite = root.querySelector<HTMLImageElement>('[data-e404-sprite]');
    if (!cv || !stage || !btn || !sprite) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const act = btn.querySelector<HTMLElement>('.clickable_btn, .clickable_link');
    const face = btn.querySelector<HTMLElement>('.button_main_text, .button_small_text');
    if (!act || !face) return;

    const REST = face.textContent || 'Shake it loose';
    const LOOSE = btn.getAttribute('data-swap') || REST;
    const says = (t: string) => {
      face.textContent = t;
      act.setAttribute('aria-label', t);
    };

    interface Piece {
      hx: number;
      hy: number;
      x: number;
      y: number;
      vx: number;
      vy: number;
      a: number;
      va: number;
      ha: number;
      s: number;
      r: number;
      im: HTMLCanvasElement;
      k: number;
    }

    let W = 0;
    let Hh = 0;
    let DPR = 1;
    let art: HTMLCanvasElement[] = [];
    let P: Piece[] = [];
    let glyph: { size: number; x: number; y: number } | null = null;
    let floorY = 0;
    const mouse = { x: -1e4, y: -1e4, vx: 0, vy: 0, t: 0 };
    let state: 'home' | 'loose' | 'return' = 'home';
    let raf = 0;
    let visible = true;
    let still = 0;
    let t0 = 0;
    let cancelled = false;

    const PINK = tok('--_swatch---secondary--secondary-200', '#f2d8dd');
    const PAPER = tok('--_swatch---secondary--secondary-100', '#f7e4e8');

    const draw = () => {
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, Hh);
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        const im = p.im;
        const sc = (p.s / Math.max(im.width, im.height)) * Math.max(0, p.k);
        if (sc <= 0) continue;
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.scale(sc, sc);
        ctx.drawImage(im, -im.width / 2, -im.height / 2);
      }
    };

    const collide = () => {
      for (let i = 0; i < P.length; i++) {
        for (let j = i + 1; j < P.length; j++) {
          const a = P[i];
          const b = P[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const md = a.r + b.r;
          const d2 = dx * dx + dy * dy;
          if (d2 < md * md && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const o = ((md - d) / 2) * 0.5;
            const nx = dx / d;
            const ny = dy / d;
            a.x -= nx * o;
            a.y -= ny * o;
            b.x += nx * o;
            b.y += ny * o;
            const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rv < 0) {
              a.vx += nx * rv * 0.5;
              a.vy += ny * rv * 0.5;
              b.vx -= nx * rv * 0.5;
              b.vy -= ny * rv * 0.5;
            }
          }
        }
      }
    };

    const step = (dt: number) => {
      if (!glyph) return 0;
      let moving = 0;
      const R = Math.max(110, glyph.size * 0.16);
      const mv = Math.min(60, Math.hypot(mouse.vx, mouse.vy));
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        if (state !== 'loose') {
          const sk = state === 'return' ? 0.045 : 0.08;
          p.vx += (p.hx - p.x) * sk * dt;
          p.vy += (p.hy - p.y) * sk * dt;
          p.va += (p.ha - p.a) * 0.06 * dt;
          const damp = Math.pow(0.8, dt);
          p.vx *= damp;
          p.vy *= damp;
          p.va *= damp;
        } else {
          p.vy += 1.1 * dt;
          p.vx *= Math.pow(0.995, dt);
          p.va *= Math.pow(0.985, dt);
        }
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < R && d > 0.01) {
          const f = (1 - d / R) * (1.4 + mv * 0.09) * dt;
          p.vx += (dx / d) * f + mouse.vx * 0.05 * (1 - d / R);
          p.vy += (dy / d) * f + mouse.vy * 0.05 * (1 - d / R);
          p.va += ((mouse.vx * dy - mouse.vy * dx) / (d * R)) * 0.02;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.a += p.va * dt;
        if (p.k < 1) {
          p.k = Math.min(1, p.k + 0.035 * dt);
          moving += 1;
        }
        if (state === 'loose') {
          if (p.y > floorY - p.r) {
            p.y = floorY - p.r;
            p.vy *= -0.28;
            p.vx *= 0.8;
            p.va *= 0.7;
          }
          if (p.x < p.r) {
            p.x = p.r;
            p.vx *= -0.4;
          }
          if (p.x > W - p.r) {
            p.x = W - p.r;
            p.vx *= -0.4;
          }
        }
        moving += Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(p.va) * 30;
      }
      if (state === 'loose') collide();
      return moving / Math.max(P.length, 1);
    };

    const loop = (t: number) => {
      raf = 0;
      if (!visible) {
        t0 = 0;
        return;
      }
      const dt = t0 ? Math.min(2, (t - t0) / 16.67) : 1;
      t0 = t;
      mouse.vx *= 0.8;
      mouse.vy *= 0.8;
      const m = step(dt);
      draw();
      if (state === 'return' && m < 0.3) state = 'home';
      still = m < 0.02 && mouse.x < -1e3 ? still + 1 : 0;
      if (still < 30) raf = requestAnimationFrame(loop);
      else t0 = 0;
    };

    const kick = () => {
      if (!raf && !RM && glyph) raf = requestAnimationFrame(loop);
    };

    const layout = () => {
      const r = cv.getBoundingClientRect();
      DPR = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      Hh = r.height;
      if (!W || !Hh) return;
      cv.width = Math.round(W * DPR);
      cv.height = Math.round(Hh * DPR);

      const s = stage.getBoundingClientRect();
      const ox = s.left - r.left;
      const oy = s.top - r.top;
      const m = document.createElement('canvas').getContext('2d')!;
      m.font = '700 1000px Menobanner';
      const mt = m.measureText('404');
      const gw = mt.actualBoundingBoxLeft + mt.actualBoundingBoxRight;
      const gh = mt.actualBoundingBoxAscent + mt.actualBoundingBoxDescent;
      const size = Math.min(s.width / gw, s.height / gh) * 1000;
      const gx = ox + (s.width - (gw * size) / 1000) / 2 + (mt.actualBoundingBoxLeft * size) / 1000;
      const gy = oy + s.height - (mt.actualBoundingBoxDescent * size) / 1000;
      glyph = { size, x: gx, y: gy };
      floorY = oy + s.height;

      const ghost = document.createElement('canvas');
      ghost.width = cv.width;
      ghost.height = cv.height;
      const g = ghost.getContext('2d', { willReadFrequently: true })!;
      g.scale(DPR, DPR);
      g.font = `700 ${size}px Menobanner`;
      g.fillStyle = PINK;
      g.fillText('404', gx, gy);
      const data = g.getImageData(0, 0, ghost.width, ghost.height).data;
      const inside = (x: number, y: number) => {
        const ix = Math.round(x * DPR);
        const iy = Math.round(y * DPR);
        if (ix < 0 || ix >= ghost.width || iy < 0 || iy >= ghost.height) return false;
        const i = (iy * ghost.width + ix) * 4 + 3;
        return data[i] > 160;
      };

      const stem = size * 0.085;
      const gap = stem * 0.2;
      const pts: number[][] = [];
      const room = (x: number, y: number) => {
        for (let rad = stem * 0.12; rad < stem * 0.9; rad += stem * 0.06) {
          for (let ang = 0; ang < 6.283; ang += 0.785) {
            if (!inside(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad)) return rad;
          }
        }
        return stem * 0.9;
      };

      for (let y = oy; y < floorY; y += gap) {
        for (let x = ox; x < ox + s.width; x += gap) {
          const jx = x + (Math.random() - 0.5) * gap * 0.7;
          const jy = y + (Math.random() - 0.5) * gap * 0.7;
          if (inside(jx, jy)) pts.push([jx, jy, room(jx, jy), 0]);
        }
      }

      const cap = W < 768 ? 150 : 300;
      const keep: number[][] = [];
      const cell = stem * 0.5;
      const grid: Record<string, number[][]> = {};
      shuffled(pts)
        .sort((a, b) => b[2] - a[2])
        .forEach((p) => {
          if (keep.length >= cap) return;
          p[3] = Math.max(stem * 0.5, Math.min(stem * 1.55, p[2] * 2.9)) * (0.92 + Math.random() * 0.16);
          const cx = Math.floor(p[0] / cell);
          const cy = Math.floor(p[1] / cell);
          for (let gx2 = cx - 3; gx2 <= cx + 3; gx2++) {
            for (let gy2 = cy - 3; gy2 <= cy + 3; gy2++) {
              const l = grid[`${gx2},${gy2}`];
              if (!l) continue;
              for (let q = 0; q < l.length; q++) {
                if (Math.hypot(l[q][0] - p[0], l[q][1] - p[1]) < (l[q][3] + p[3]) * 0.28) return;
              }
            }
          }
          (grid[`${cx},${cy}`] = grid[`${cx},${cy}`] || []).push(p);
          keep.push(p);
        });

      const old = P;
      P = keep.map((p, i) => {
        const o = old[i];
        const sz = p[3];
        return {
          hx: p[0],
          hy: p[1],
          x: o ? o.x : p[0],
          y: o ? o.y : p[1],
          vx: 0,
          vy: 0,
          a: o ? o.a : 0,
          va: 0,
          ha: (Math.random() - 0.5) * 0.5,
          s: sz,
          r: sz * 0.4,
          im: art[i % art.length],
          k: o ? o.k : 1,
        };
      });
      P.sort((a, b) => b.s - a.s);
    };

    const assemble = (first: boolean) => {
      if (!glyph) return;
      if (RM) {
        P.forEach((p) => {
          p.x = p.hx;
          p.y = p.hy;
          p.a = p.ha;
          p.k = 1;
        });
        draw();
        return;
      }
      if (first) {
        const gx = glyph.x;
        P.forEach((p) => {
          p.x = p.hx + (Math.random() - 0.5) * 60;
          p.y = p.hy - 40 - Math.random() * 80;
          p.k = -((p.hx - gx) / W) * 2.2 - Math.random() * 0.35;
          p.a = p.ha + (Math.random() - 0.5);
        });
      }
      state = 'home';
      kick();
    };

    const shake = () => {
      state = 'loose';
      P.forEach((p) => {
        p.vx += (Math.random() - 0.5) * 9;
        p.vy += -4 - Math.random() * 9;
        p.va += (Math.random() - 0.5) * 0.25;
      });
      says(LOOSE);
      kick();
    };

    const restore = () => {
      state = 'return';
      P.forEach((p) => {
        p.vy -= 6 + Math.random() * 6;
      });
      says(REST);
      kick();
    };

    const toggle = (e?: Event) => {
      e?.preventDefault();
      if (!RM) state === 'loose' ? restore() : shake();
    };

    let io: IntersectionObserver | null = null;
    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        layout();
        assemble(false);
      }, 200);
    };

    Promise.all([loadTiles(sprite, PAPER), document.fonts.load('700 100px Menobanner')]).then(([tiles]) => {
      if (cancelled || !tiles.length) return;
      art = tiles;
      layout();
      assemble(true);
      window.addEventListener('resize', onResize);
      io = new IntersectionObserver((e) => {
        visible = Boolean(e[0]?.isIntersecting);
        if (visible) kick();
      });
      io.observe(cv);
    });

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const now = performance.now();
      if (mouse.x > -1e3 && now - mouse.t < 80) {
        mouse.vx = (x - mouse.x) * 0.6;
        mouse.vy = (y - mouse.y) * 0.6;
      }
      mouse.x = x;
      mouse.y = y;
      mouse.t = now;
      still = 0;
      kick();
    };
    const onLeave = () => {
      mouse.x = -1e4;
      mouse.y = -1e4;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        window.setTimeout(() => {
          mouse.x = -1e4;
          mouse.y = -1e4;
        }, 60);
      }
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerup', onUp);
    stage.addEventListener('click', toggle);
    act.addEventListener('click', toggle);
    if (RM) btn.style.display = 'none';

    return () => {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      io?.disconnect();
      window.removeEventListener('resize', onResize);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerup', onUp);
      stage.removeEventListener('click', toggle);
      act.removeEventListener('click', toggle);
    };
  }, []);

  return (
    <section ref={rootRef} data-e404="" className="e404_wrap">
      <canvas aria-hidden="true" className="e404_canvas" />
      <div className="e404_contain u-container">
        <h1 className="u-sr-only">Page not found</h1>
        <div
          data-e404-stage=""
          aria-label="The number 404, made of Sonder tattoos"
          role="img"
          className="e404_stage"
        />
        <div className="e404_foot">
          <p className="e404_title u-text-style-h2">This page wandered off.</p>
          <div className="e404_actions">
            <div
              data-wf--button-main--variant="primary"
              data-button=" "
              data-trigger="hover focus"
              className="button_main_wrap"
            >
              <div data-wf--clickable--variant="focus-ring-outside" className="clickable_wrap u-cover-absolute">
                <a aria-label="Back to home" href="/" className="clickable_link w-inline-block" />
              </div>
              <div className="button_main_inner">
                <div className="button_main_line" />
                <div className="button_main_element">
                  <div aria-hidden="true" className="button_main_text u-text-style-h5">
                    Back to home
                  </div>
                </div>
              </div>
            </div>

            <div data-swap="Put it back" data-e404-toggle="">
              <div
                data-wf--button-main--variant="ghost"
                data-button=" "
                data-trigger="hover focus"
                className="button_main_wrap"
              >
                <div data-wf--clickable--variant="focus-ring-outside" className="clickable_wrap u-cover-absolute">
                  <button type="button" aria-label="Shake it loose" className="clickable_btn" />
                </div>
                <div className="button_main_inner w-variant-e85564cd-af30-a478-692b-71732aefb3ab">
                  <div className="button_main_line" />
                  <div className="button_main_element w-variant-e85564cd-af30-a478-692b-71732aefb3ab">
                    <div aria-hidden="true" className="button_main_text u-text-style-h5">
                      Shake it loose
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <img
          className="e404_sprite"
          src="/assets/images/6aea1d93c3bd0b29eaa60819_sonder-404-tattoos.webp"
          alt=""
          data-count="54"
          data-cols="9"
          loading="eager"
          data-e404-sprite=""
        />
      </div>
    </section>
  );
};
