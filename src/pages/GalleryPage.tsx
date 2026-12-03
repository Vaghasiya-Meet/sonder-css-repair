import React, { useEffect, useRef } from 'react';
import { gsap, Observer } from '../lib/gsapSetup';
import { GALLERY_ARTWORKS } from '../data/artworks';
import type { GalleryArtwork } from '../types/cms';

export const GalleryPage: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = 'Tattoo Gallery — Sonder Tattoo London';
    const root = rootRef.current;
    if (!root) return;

    const html = document.documentElement;
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FINE = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

    const ALL = GALLERY_ARTWORKS.map((it) => ({
      t: it.title,
      a: it.artist,
      slug: it.artistSlug,
      av: it.artistAvatar,
      s: it.style,
      b: it.bodyPart,
      f: it.image,
      r: it.ratio || 0.8,
      alt: it.alt || it.title,
    }));
    const AV: Record<string, string> = {};
    ALL.forEach((d) => {
      if (d.a && d.av && !AV[d.a]) AV[d.a] = d.av;
    });

    type ArtItem = (typeof ALL)[number];
    interface TileObj {
      el: HTMLElement;
      b: HTMLButtonElement & { _t?: TileObj };
      frame: HTMLElement;
      img: HTMLImageElement;
      d: ArtItem;
      i: number;
      rep: boolean;
      w: number;
      h: number;
      x: number;
      y: number;
      col: number;
      x0: number;
      y0: number;
    }

    const q = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s);
    const tplTile = q('[data-gx-tpl="tile"]');
    const tplOpt = q<HTMLButtonElement>('[data-gx-tpl="opt"]');
    const field = q('[data-gx-field]');
    const bar = q('[data-gx-bar]');
    const fades = Array.from(root.querySelectorAll<HTMLElement>('.gx_fade'));
    const nEl = q('[data-gx-n]');
    const totalEl = q('[data-gx-total]');
    const live = q('[data-gx-live]');
    const cursor = q('[data-gx-cursor]');
    const curTitle = q('[data-gx-cursor-title]');
    const curVerb = q('[data-gx-cursor-verb]');
    const dEl = q('[data-gx-detail]');
    const veil = q('[data-gx-veil]');
    const dimg = q('[data-gx-dimg]');
    const panel = q('[data-gx-panel]');
    const dIndex = q('[data-gx-dindex]');
    const dTitle = q('[data-gx-dtitle]');
    const dArtist = q('[data-gx-dartist]');
    const dAvatar = q<HTMLImageElement>('[data-gx-davatar]');
    const dStyle = q('[data-gx-dstyle]');
    const dBody = q('[data-gx-dbody]');
    const bookW = q('[data-gx-dbook]');
    const moreW = q('[data-gx-dmore]');
    const closeWrap = q('[data-gx-close]');

    if (
      !tplTile ||
      !tplOpt ||
      !field ||
      !bar ||
      !nEl ||
      !totalEl ||
      !live ||
      !cursor ||
      !curTitle ||
      !curVerb ||
      !dEl ||
      !veil ||
      !dimg ||
      !panel ||
      !dIndex ||
      !dTitle ||
      !dArtist ||
      !dAvatar ||
      !dStyle ||
      !dBody ||
      !closeWrap
    ) {
      return;
    }

    // Initialize hidden state on popovers, clear buttons, and "of N"
    root.querySelectorAll<HTMLElement>('[data-pop],[data-gx-clear],[data-gx-total]').forEach((el) => {
      el.hidden = true;
    });

    const LABEL = {
      s: (q('[data-gx-label="s"]')?.textContent || 'every style').trim(),
      a: (q('[data-gx-label="a"]')?.textContent || 'every artist').trim(),
    };
    const VIEW = (curVerb.textContent || 'View').trim();
    const DRAG = curVerb.getAttribute('data-gx-cursor-verb') || 'Drag';
    const tLive = live.getAttribute('data-gx-live') || '';
    const tLiveD = live.getAttribute('data-gx-live-detail') || '';
    const tBook = bookW?.getAttribute('data-gx-dbook') || 'Book with {first}';
    const tBookL = bookW?.getAttribute('data-gx-dbook-label') || 'Book a session with {name}';
    const tMore = moreW?.getAttribute('data-gx-dmore') || 'More by {first}';
    const tMoreL = moreW?.getAttribute('data-gx-dmore-label') || 'More tattoos by {name}';
    const dBook = q<HTMLAnchorElement>('[data-gx-dbook] a');
    const dBookText = q('[data-gx-dbook] .button_small_text');
    const dMore = q<HTMLAnchorElement>('[data-gx-dmore] a');
    const dMoreFaces = root.querySelectorAll('[data-gx-dmore] .button_link_face');
    const closeBtn = closeWrap.querySelector<HTMLElement>('button, a');

    (dEl as HTMLElement & { inert?: boolean }).inert = true;

    const fillT = (t: string, v: Record<string, string | number>) =>
      t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
    const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
    const cl = (a: number, b: number, v: number) => (v === v ? Math.min(b, Math.max(a, v)) : a);
    const pad2 = (n: number) => String(n).padStart(2, '0');
    const lerpK = (a: number, n: number) => 1 - Math.pow(1 - a, n);
    const first = (name: string) => name.split(' ')[0];

    // Filter state
    const filt: { s: string | null; a: string | null } = { s: null, a: null };
    const matches = (d: ArtItem, f: typeof filt) => (!f.s || d.s === f.s) && (!f.a || d.a === f.a);
    const countBy = (key: 's' | 'a') => {
      const m: Record<string, number> = {};
      ALL.forEach((d) => {
        m[d[key]] = (m[d[key]] || 0) + 1;
      });
      return Object.keys(m).sort((x, y) => m[y] - m[x]);
    };
    const OPTS = { s: countBy('s'), a: countBy('a') };
    let list = ALL.slice();

    // Geometry
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let phone = vw < 768;
    let land = vh < 500 && vw > vh;
    let margin = 32;
    let probe: HTMLDivElement | null = null;

    const cssPx = (name: string) => {
      if (!probe) {
        probe = document.createElement('div');
        probe.setAttribute('aria-hidden', 'true');
        probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;height:0';
        root.appendChild(probe);
      }
      probe.style.width = `var(${name})`;
      return probe.getBoundingClientRect().width;
    };

    const viewport = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      phone = vw < 768;
      land = vh < 500 && vw > vh;
      margin = phone || land ? 16 : Math.max(16, cssPx('--gx-margin') || 32);
      if (!(margin > 0) || margin > 80) margin = phone ? 16 : 32;
    };

    let tiles: TileObj[] = [];
    let L = {
      N: 1,
      W: 280,
      gap: 14,
      Rx: 0,
      Ry: 0,
      speeds: [0],
      ox: 0,
      oy: 0,
      wall: false,
    };

    const S = { x: 0, y: 0 };
    const C = { x: 0, y: 0 };
    const P = { x: 0, y: 0 };
    const V = { x: 0, y: 0 };
    let T = 1;
    let Tset = 1;
    const GLIDE = 0.06;
    const WHEEL = 2;
    const THROW = 0.3;
    const PX = 4.5;
    let dragging = false;
    let dragDist = 0;
    let busy = false;
    let detail: TileObj | null = null;
    const drift = { v: 0 };
    let driftTimer = 0;
    const DRIFT = RM ? 0 : 0.32;
    let homeNext = false;
    const DD = { x: 1, y: 1 };
    let popOpen: 's' | 'a' | null = null;

    const makeTile = (d: ArtItem, i: number, rep: boolean, w: number, h: number) => {
      const el = tplTile.cloneNode(true) as HTMLElement;
      el.removeAttribute('data-gx-tpl');
      const b = el.querySelector('.gx_tile_btn') as HTMLButtonElement & { _t?: TileObj };
      const fr = el.querySelector('.gx_tile_frame') as HTMLElement;
      const im = el.querySelector('.gx_tile_img') as HTMLImageElement;
      if (tiles.length < 10) im.fetchPriority = 'high';
      im.src = d.f;
      if (rep) {
        el.setAttribute('aria-hidden', 'true');
        b.tabIndex = -1;
      } else {
        el.setAttribute('role', 'listitem');
        b.setAttribute('aria-label', `${d.t} by ${d.a}, ${d.s}, ${d.b}`);
      }
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      const t: TileObj = {
        el,
        b,
        frame: fr,
        img: im,
        d,
        i,
        rep,
        w,
        h,
        x: NaN,
        y: NaN,
        col: 0,
        x0: 0,
        y0: 0,
      };
      b._t = t;
      tiles.push(t);
      return t;
    };

    const buildWall = (W: number, gap: number, top: number, viewH: number) => {
      const n = list.length;
      if (!n) return true;
      const availW = vw - 2 * margin;
      const maxH = Math.round(W / 0.75);
      const minH = maxH * 0.55;
      const R = list.map((d) => cl(0.66, 1.5, d.r));
      const sumR = R.reduce((a, b) => a + b, 0);
      let best = 0;
      let K = 0;
      for (let k = 1; k <= Math.min(4, n); k++) {
        const Hk = Math.min(maxH, (viewH - (k - 1) * gap) / k, (k * availW - (n - k) * gap) / sumR);
        if (Hk > best + 1) {
          best = Hk;
          K = k;
        }
      }
      if (!K || best < minH) return false;
      const per = (sumR * best + (n - K) * gap) / K;
      const rows: number[][] = [[]];
      let rw = 0;
      for (let j = 0; j < n; j++) {
        let row = rows[rows.length - 1];
        const wj = R[j] * best;
        if (
          row.length &&
          rows.length < K &&
          (rw + gap + wj / 2 > per || n - j <= K - rows.length)
        ) {
          rows.push([]);
          rw = 0;
          row = rows[rows.length - 1];
        }
        rw += (row.length ? gap : 0) + wj;
        row.push(j);
      }
      const H = Math.floor(
        rows.reduce(
          (h, row) =>
            Math.min(
              h,
              (availW - (row.length - 1) * gap) / row.reduce((a, i) => a + R[i], 0)
            ),
          best
        )
      );
      if (H < minH) return false;
      const blockH = rows.length * H + (rows.length - 1) * gap;
      let y = Math.round(top + (viewH - blockH) / 2);
      rows.forEach((row) => {
        const w = row.map((i) => Math.round(R[i] * H));
        let x = Math.round((vw - w.reduce((a, b) => a + b + gap, -gap)) / 2);
        row.forEach((i, c) => {
          const t = makeTile(list[i], i, false, w[c], H);
          t.col = 0;
          t.x0 = x;
          t.y0 = y;
          x += w[c] + gap;
        });
        y += H + gap;
      });
      L = { N: 1, W, gap, Rx: 0, Ry: 0, speeds: [0], ox: 0, oy: 0, wall: true };
      homeNext = false;
      S.x = C.x = P.x = 0;
      S.y = C.y = P.y = 0;
      return true;
    };

    const buildField = () => {
      const n = list.length;
      const gap = phone ? 8 : 14;
      let W = Math.round((land ? vh * 0.52 : phone ? vw * 0.5 : cl(250, 360, vw * 0.215)) * 1.15);
      let avgH = 0;
      list.forEach((d) => {
        avgH += W / cl(0.66, 1.5, d.r);
      });
      avgH = n ? avgH / n : W;
      const top = phone && !land ? 84 : land ? 56 : 74 + (cssPx('--gx-gutter') || 16);
      const bottom = land ? 64 : phone ? 150 : 140;
      const viewH = vh - top - bottom;
      const aspect = Math.min(1, (vw - 2 * margin) / viewH);
      if (buildWall(W, gap, top, viewH)) return;
      let N = Math.min(
        n,
        Math.max(phone ? 2 : 3, Math.round(Math.sqrt((n * aspect * (avgH + gap)) / (W + gap))))
      );
      if (phone && !land && n <= 12) {
        N = 2;
        W = Math.floor((vw - 2 * margin - gap) / 2);
      }
      const over = N * (W + gap) - gap - (vw - 2 * margin);
      if (over > 0 && over < W) {
        W = Math.floor((vw - 2 * margin - (N - 1) * gap) / N);
      }
      const colH: number[] = [];
      const offs: number[] = [];
      for (let c = 0; c < N; c++) {
        colH.push(0);
        offs.push(Math.round((((c * 7) % 5) / 5) * W * 0.35));
      }
      for (let k = 0; k < n; k++) {
        let c2 = 0;
        for (let j = 1; j < N; j++) {
          if (colH[j] + offs[j] < colH[c2] + offs[c2]) c2 = j;
        }
        const d = list[k];
        const h = Math.round(W / cl(0.66, 1.5, d.r));
        const t = makeTile(d, k, false, W, h);
        t.col = c2;
        t.y0 = offs[c2] + colH[c2];
        t.x0 = c2 * (W + gap);
        colH[c2] += h + gap;
      }
      const ext = colH.map((h, c) => (h ? offs[c] + h - gap : 0));
      const maxE = Math.max(...ext, 0);
      const Ry = Math.max(0, maxE - viewH);
      const fieldW = N * (W + gap) - gap;
      const Rx = Math.max(0, fieldW - (vw - 2 * margin));
      L = {
        N,
        W,
        gap,
        Rx,
        Ry,
        speeds: ext.map((e) => (Ry ? Math.max(0, e - viewH) / Ry : 0)),
        ox: Rx ? margin : (vw - fieldW) / 2,
        oy: top + (Ry ? 0 : (viewH - maxE) / 2),
        wall: false,
      };
      if (homeNext) {
        homeNext = false;
        S.x = C.x = P.x = Math.round(Rx / 2);
        S.y = C.y = P.y = 0;
      }
      S.x = cl(0, Rx, S.x);
      S.y = cl(0, Ry, S.y);
    };

    const render = () => {
      if (!vw) return;
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        let x = L.ox + t.x0 - C.x;
        let y = L.oy + t.y0 - C.y * (L.speeds[t.col] || 0);
        x = Math.round(x * 2) / 2;
        y = Math.round(y * 2) / 2;
        if (x !== t.x || y !== t.y) {
          t.el.style.transform = `translate3d(${x}px,${y}px,0)`;
          t.x = x;
          t.y = y;
          if (!RM && x < vw && x + t.w > 0 && y < vh && y + t.h > 0) {
            const ox = cl(-1, 1, (x + t.w / 2 - vw / 2) / vw) * -PX;
            const oy = cl(-1, 1, (y + t.h / 2 - vh / 2) / vh) * -PX;
            t.img.style.translate = `${ox.toFixed(2)}% ${oy.toFixed(2)}%`;
          }
        }
      }
    };

    const build = () => {
      viewport();
      tiles.forEach((t) => t.el.remove());
      tiles = [];
      buildField();
      const frag = document.createDocumentFragment();
      tiles.forEach((t) => frag.appendChild(t.el));
      field.appendChild(frag);
      render();
    };

    const onScreen = (t: TileObj) => t.x < vw && t.x + t.w > 0 && t.y < vh && t.y + t.h > 0;
    const visibleTiles = () => {
      const cx = vw / 2;
      const cy = vh / 2;
      return tiles
        .filter(onScreen)
        .sort(
          (a, b) =>
            Math.hypot(a.x + a.w / 2 - cx, a.y + a.h / 2 - cy) -
            Math.hypot(b.x + b.w / 2 - cx, b.y + b.h / 2 - cy)
        );
    };

    const home = () => {
      homeNext = true;
    };

    const touched = () => {
      gsap.killTweensOf(drift);
      drift.v = 0;
      window.clearTimeout(driftTimer);
      if (DRIFT) {
        driftTimer = window.setTimeout(() => {
          const a = document.activeElement;
          const kb = a && a.matches?.(':focus-visible') && root.contains(a);
          if (!detail && !kb && !popOpen) gsap.to(drift, { v: 1, duration: 1.8, ease: 'ink' });
        }, 2400);
      }
    };

    const pull = (v: number, max: number, d: number) =>
      (v <= 0 && d < 0) || (v >= max && d > 0) ? 0.35 : 1;

    // Hover & cursor pill
    let px = -1;
    let py = -1;
    let hasPin = false;
    let hoverTile: TileObj | null = null;
    let frameN = 0;
    const qx = FINE ? gsap.quickTo(cursor, 'x', { duration: 0.45, ease: 'ink' }) : null;
    const qy = FINE ? gsap.quickTo(cursor, 'y', { duration: 0.45, ease: 'ink' }) : null;

    const setCursorVerb = (v?: string) => {
      if (!FINE) return;
      const verb = v || (hoverTile ? VIEW : '');
      if (v && v === DRAG) curTitle.textContent = '';
      if (verb) curVerb.textContent = verb;
      cursor.classList.toggle('is-on', Boolean(verb) && !detail);
    };

    const setHover = (t: TileObj | null) => {
      if (t === hoverTile) return;
      if (hoverTile) hoverTile.el.classList.remove('is-hover');
      hoverTile = t;
      if (t) {
        t.el.classList.add('is-hover');
        curTitle.textContent = t.d.t;
      }
      root.classList.toggle('is-hovering', Boolean(t));
      setCursorVerb();
    };

    const pickHover = () => {
      if (!FINE || !hasPin || detail || busy || dragging || popOpen) return;
      if (Math.abs(V.x) + Math.abs(V.y) > 14) {
        setHover(null);
        return;
      }
      const el = document.elementFromPoint(px, py);
      const b = el?.closest?.('.gx_tile_btn') as (HTMLButtonElement & { _t?: TileObj }) | null;
      setHover(b && field.contains(b) ? b._t || null : null);
    };

    const onRootPointerMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      hasPin = true;
      qx?.(px);
      qy?.(py);
      cursor.classList.toggle('is-flip', px > vw - 280);
    };
    const onRootPointerLeave = () => {
      hasPin = false;
      setHover(null);
    };
    if (FINE) {
      root.addEventListener('pointermove', onRootPointerMove);
      root.addEventListener('pointerleave', onRootPointerLeave);
    }

    // Popover close forward declaration
    let closePopFn: (refocus?: boolean) => void = () => {};

    const wheelObs = Observer.create({
      target: root,
      type: 'wheel',
      preventDefault: true,
      ignore: '.gx_pop, .gx_detail_panel',
      onWheel: (s) => {
        if (detail || busy || popOpen) return;
        S.x += s.deltaX * WHEEL * 0.75;
        S.y += s.deltaY * WHEEL * 0.75;
        touched();
      },
    });

    let lastDrag = 0;
    const dragObs = Observer.create({
      target: field,
      type: 'touch,pointer',
      dragMinimum: 3,
      preventDefault: true,
      onPress: () => {
        dragDist = 0;
        dragging = true;
        if (popOpen) closePopFn();
      },
      onRelease: () => {
        dragging = false;
        setCursorVerb();
      },
      onDrag: (s) => {
        if (detail || busy) return;
        let dx = s.deltaX;
        let dy = s.deltaY;
        dragDist += Math.abs(dx) + Math.abs(dy);
        dx *= pull(S.x, L.Rx, -dx);
        dy *= pull(S.y, L.Ry, -dy);
        S.x -= dx;
        S.y -= dy;
        C.x -= dx;
        C.y -= dy;
        if (dragDist > 8) {
          lastDrag = Date.now();
          setHover(null);
          setCursorVerb(DRAG);
        }
        touched();
      },
      onDragEnd: (s) => {
        dragging = false;
        if (detail || busy) return;
        S.x -= s.velocityX * THROW;
        S.y -= s.velocityY * THROW;
        touched();
      },
    });

    const onDragStart = (e: DragEvent) => e.preventDefault();
    root.addEventListener('dragstart', onDragStart);

    // Ticker
    const tickerFn = () => {
      const n = Math.min(gsap.ticker.deltaRatio(60), 4);
      if (!n || !vw) return;
      if (!dragging && !detail && !busy && drift.v && !hoverTile) {
        S.x += DRIFT * 0.8 * drift.v * n * DD.x;
        S.y += DRIFT * 0.55 * drift.v * n * DD.y;
        if ((S.x >= L.Rx && DD.x > 0) || (S.x <= 0 && DD.x < 0)) DD.x *= -1;
        if ((S.y >= L.Ry && DD.y > 0) || (S.y <= 0 && DD.y < 0)) DD.y *= -1;
      }
      if (!dragging) {
        S.x = cl(0, L.Rx, S.x);
        S.y = cl(0, L.Ry, S.y);
      }
      const k = RM ? 1 : lerpK(GLIDE, n);
      (['x', 'y'] as const).forEach((a) => {
        const r = S[a] - C[a];
        C[a] = Math.abs(r) <= 0.01 ? S[a] : C[a] + r * k;
        V[a] = (C[a] - P[a]) / n;
        P[a] = C[a];
      });
      if (!RM && !detail) {
        const sp = Math.min(110, Math.hypot(V.x, V.y));
        const tt = 1 - sp * 0.0016;
        T += (tt - T) * lerpK(0.08, n);
        if (Math.abs(T - 1) < 1e-4) T = 1;
        if (T !== Tset) {
          Tset = T;
          field.style.setProperty('--gx-s', T.toFixed(4));
        }
      }
      render();
      if (++frameN % 2 === 0) pickHover();
    };
    gsap.ticker.add(tickerFn);

    // Keyboard & Focus
    let kbOpen = false;
    const onWinKeyFlag = () => {
      kbOpen = true;
    };
    const onWinPtrFlag = () => {
      kbOpen = false;
    };
    window.addEventListener('keydown', onWinKeyFlag, true);
    window.addEventListener('pointerdown', onWinPtrFlag, true);

    const onFieldFocusIn = (e: FocusEvent) => {
      const b = (e.target as HTMLElement | null)?.closest?.('.gx_tile_btn') as
        | (HTMLButtonElement & { _t?: TileObj })
        | null;
      if (!b || !b._t || detail) return;
      const t = b._t;
      const cx = t.x + t.w / 2 - vw / 2;
      const cy = t.y + t.h / 2 - vh / 2;
      S.x += cx;
      S.y += cy / (L.speeds[t.col] || 1);
      touched();
    };
    field.addEventListener('focusin', onFieldFocusIn);

    // Sentence filter
    const GL = 0.6;
    const glide = (el: HTMLElement | null, text: string) => {
      if (!el || el.textContent === text) return;
      gsap.killTweensOf(el);
      const w0 = el.getBoundingClientRect().width;
      el.style.width = '';
      el.textContent = text;
      if (RM) return;
      const w1 = el.getBoundingClientRect().width;
      el.style.width = `${w0}px`;
      gsap.to(el, { width: w1, duration: GL, ease: 'ink', autoRound: false, clearProps: 'width' });
    };

    totalEl.textContent = `\u00A0of ${ALL.length}`;
    const showTotal = (on: boolean) => {
      if (on === !totalEl.hidden && !gsap.isTweening(totalEl)) return;
      gsap.killTweensOf(totalEl);
      if (RM) {
        totalEl.hidden = !on;
        gsap.set(totalEl, { clearProps: 'width,opacity' });
        return;
      }
      if (on) {
        totalEl.hidden = false;
        gsap.set(totalEl, { clearProps: 'width' });
        const w = totalEl.getBoundingClientRect().width;
        gsap.fromTo(
          totalEl,
          { width: 0, opacity: 0 },
          { width: w, opacity: 1, duration: GL, ease: 'ink', autoRound: false, clearProps: 'width,opacity' }
        );
      } else {
        gsap.to(totalEl, {
          width: 0,
          opacity: 0,
          duration: GL,
          ease: 'ink',
          autoRound: false,
          onComplete: () => {
            totalEl.hidden = true;
            gsap.set(totalEl, { clearProps: 'width,opacity' });
          },
        });
      }
    };

    const nWrap = nEl.parentElement!;
    let nNext: HTMLElement | null = null;
    let nTarget = ALL.length;
    nEl.textContent = String(ALL.length);

    const rollCount = (n: number) => {
      if (n === nTarget) return;
      const up = n > nTarget;
      nTarget = n;
      gsap.killTweensOf([nWrap, nEl]);
      if (nNext) {
        nNext.remove();
        nNext = null;
      }
      const w0 = nWrap.getBoundingClientRect().width;
      if (RM) {
        nEl.textContent = String(n);
        gsap.set([nWrap, nEl], { clearProps: 'width,yPercent' });
        return;
      }
      nNext = nEl.cloneNode(false) as HTMLElement;
      nNext.removeAttribute('data-gx-n');
      nNext.setAttribute('aria-hidden', 'true');
      nNext.className = `${nEl.className} gx_n_next`;
      nNext.textContent = String(n);
      nWrap.appendChild(nNext);
      const w1 = nNext.getBoundingClientRect().width;
      const inc = nNext;
      nWrap.style.width = `${w0}px`;
      gsap.to(nWrap, { width: w1, duration: GL, ease: 'ink', autoRound: false });
      gsap.fromTo(nEl, { yPercent: 0 }, { yPercent: up ? -100 : 100, duration: GL, ease: 'ink' });
      gsap.fromTo(
        inc,
        { yPercent: up ? 100 : -100 },
        {
          yPercent: 0,
          duration: GL,
          ease: 'ink',
          onComplete: () => {
            nEl.textContent = String(n);
            gsap.set([nWrap, nEl], { clearProps: 'width,yPercent' });
            inc.remove();
            if (nNext === inc) nNext = null;
          },
        }
      );
    };

    const enterTiles = (delay: number, done?: (() => void) | null, set?: TileObj[]) => {
      const vis = set || visibleTiles();
      const frames = vis.map((t) => t.frame);
      gsap.fromTo(
        frames,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.1,
          ease: 'sonder',
          delay: delay || 0,
          stagger: 0.05,
          clearProps: 'clipPath',
          onComplete: () => done?.(),
        }
      );
      if (!frames.length && done) done();
    };

    const setFilter = () => {
      const next = ALL.filter((d) => matches(d, filt));
      (['s', 'a'] as const).forEach((k) => {
        glide(q(`[data-gx-label="${k}"]`), filt[k] || LABEL[k]);
        q(`[data-gx-pick="${k}"]`)?.toggleAttribute('data-active', Boolean(filt[k]));
        const clr = q(`[data-gx-clear="${k}"]`);
        if (clr) clr.hidden = !filt[k];
      });
      showTotal(Boolean(filt.s || filt.a));
      if (tLive) {
        live.textContent = fillT(tLive, {
          n: next.length,
          style: filt.s || LABEL.s,
          artist: filt.a || LABEL.a,
        });
      }
      rollCount(next.length);
      if (RM) {
        list = next;
        home();
        build();
        return;
      }
      busy = true;
      setHover(null);
      const out = visibleTiles();
      gsap.to(
        out.map((t) => t.frame),
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.5,
          ease: 'exit',
          stagger: { each: 0.012, from: 'end' },
          onComplete: () => {
            list = next;
            home();
            build();
            enterTiles(0.05, () => {
              busy = false;
              touched();
            });
          },
        }
      );
    };

    const choose = (key: 's' | 'a', v: string | null) => {
      closePopFn(true);
      if (filt[key] === v) return;
      filt[key] = v;
      setFilter();
    };

    const buildPop = (key: 's' | 'a') => {
      const pop = q(`[data-pop="${key}"]`)!;
      pop.textContent = '';
      ([null] as Array<string | null>).concat(OPTS[key]).forEach((v) => {
        const f = { s: filt.s, a: filt.a, [key]: v };
        const count = ALL.filter((d) => matches(d, f)).length;
        const b = tplOpt.cloneNode(true) as HTMLButtonElement;
        b.removeAttribute('data-gx-tpl');
        b.setAttribute('aria-pressed', String(filt[key] === v));
        if (!count) b.disabled = true;
        const av = b.querySelector<HTMLImageElement>('[data-gx-opt-avatar]');
        if (av) {
          if (key === 'a' && v && AV[v]) {
            av.src = AV[v];
          } else if (key === 'a') {
            const st = document.createElement('span');
            st.className = 'gx_opt_stack';
            OPTS.a.forEach((n) => {
              if (!AV[n]) return;
              const im = av.cloneNode(false) as HTMLImageElement;
              im.removeAttribute('data-gx-opt-avatar');
              im.src = AV[n];
              st.appendChild(im);
            });
            av.replaceWith(st);
          } else {
            av.remove();
          }
        }
        const lbl = b.querySelector('[data-gx-opt-label]');
        const cnt = b.querySelector('[data-gx-opt-count]');
        if (lbl) lbl.textContent = v || cap(LABEL[key]);
        if (cnt) cnt.textContent = pad2(count);
        b.addEventListener('click', () => choose(key, v));
        pop.appendChild(b);
      });
      return pop;
    };

    closePopFn = (refocus?: boolean) => {
      if (!popOpen) return;
      const pop = q(`[data-pop="${popOpen}"]`);
      const btn = q(`[data-pick="${popOpen}"]`);
      btn?.setAttribute('aria-expanded', 'false');
      if (pop) {
        gsap.killTweensOf(pop);
        pop.hidden = true;
        gsap.set(pop, { clearProps: 'all' });
      }
      if (refocus) btn?.focus({ preventScroll: true });
      popOpen = null;
      touched();
    };

    const openPop = (key: 's' | 'a') => {
      if (popOpen === key) return closePopFn(true);
      closePopFn();
      const pop = buildPop(key);
      const btn = q(`[data-pick="${key}"]`);
      pop.hidden = false;
      btn?.setAttribute('aria-expanded', 'true');
      popOpen = key;
      setHover(null);
      gsap.killTweensOf(drift);
      drift.v = 0;
      const opts = pop.querySelectorAll<HTMLElement>('.gx_opt');
      if (!RM) {
        gsap.fromTo(pop, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, ease: 'ink' });
        gsap.fromTo(opts, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: 'ink', stagger: 0.025 });
      }
      const on = pop.querySelector<HTMLElement>('[aria-pressed=true]') || opts[0];
      opts.forEach((o) => {
        o.tabIndex = o === on ? 0 : -1;
      });
      if (kbOpen && on) on.focus({ preventScroll: true });
    };

    const cleanups: Array<() => void> = [];
    root.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((b) => {
      const fn = () => openPop(b.dataset.pick as 's' | 'a');
      b.addEventListener('click', fn);
      cleanups.push(() => b.removeEventListener('click', fn));
    });

    root.querySelectorAll<HTMLButtonElement>('[data-gx-clear]').forEach((b) => {
      const fn = () => {
        const k = b.dataset.gxClear as 's' | 'a';
        closePopFn();
        filt[k] = null;
        setFilter();
        q(`[data-pick="${k}"]`)?.focus({ preventScroll: true });
      };
      b.addEventListener('click', fn);
      cleanups.push(() => b.removeEventListener('click', fn));
    });

    const onDocPointerDown = (e: PointerEvent) => {
      if (popOpen && !(e.target as HTMLElement | null)?.closest?.('.gx_pick')) closePopFn();
    };
    document.addEventListener('pointerdown', onDocPointerDown);

    // Detail View (12-column pair FLIP modal)
    let idx = 0;
    let dBusy = false;
    let panelX: number | null = null;

    const grid = () => {
      const G = cssPx('--gx-gutter') || 16;
      const span = vw >= 1280 ? 4 : 5;
      const col = (vw - 2 * margin - 11 * G) / 12;
      return { G, col, span, imgW: (11 - span) * col + (10 - span) * G };
    };

    const fitBox = (r: number) => {
      let top: number;
      let bottom: number;
      let left: number;
      let maxW: number;
      if (land) {
        const pw = vw * 0.44;
        top = 12;
        bottom = 12;
        left = margin;
        maxW = vw - pw - margin * 3;
      } else if (phone) {
        top = 84;
        bottom = Math.min(vh * 0.46, panel.offsetHeight || vh * 0.42) + 14;
        left = margin;
        maxW = vw - margin * 2;
      } else {
        const g = grid();
        top = 74 + g.G;
        bottom = margin;
        left = margin;
        maxW = g.imgW;
      }
      const maxH = vh - top - bottom;
      let h = maxH;
      let w = h * r;
      if (w > maxW) {
        w = maxW;
        h = w / r;
      }
      let x = left + (maxW - w) / 2;
      panelX = null;
      if (!land && !phone) {
        const g = grid();
        const pw = g.span * g.col + (g.span - 1) * g.G;
        x = (vw - (w + g.col + 2 * g.G + pw)) / 2;
        panelX = x + w + g.col + 2 * g.G;
      }
      return { left: x, top: top + (maxH - h) / 2, width: w, height: h };
    };

    const placePanel = (anim: boolean) => {
      if (panelX === null) {
        gsap.set(panel, { clearProps: 'left,right' });
        return;
      }
      gsap.to(panel, { left: panelX, right: 'auto', duration: anim ? 0.8 : 0, ease: 'sonder' });
    };

    const fillDetail = (i: number) => {
      const d = list[i];
      if (!d) return;
      dTitle.textContent = d.t;
      dArtist.textContent = d.a;
      dAvatar.src = AV[d.a] || '';
      dAvatar.alt = '';
      dStyle.textContent = d.s;
      dBody.textContent = d.b;
      const v = { name: d.a, first: first(d.a), title: d.t, style: d.s, body: d.b };
      if (dBookText && tBook) dBookText.textContent = fillT(tBook, v);
      if (dBook && tBookL) dBook.setAttribute('aria-label', fillT(tBookL, v));
      if (tMore) dMoreFaces.forEach((f) => (f.textContent = fillT(tMore, v)));
      if (dMore) {
        dMore.href = `/tattoo-artists/${d.slug}`;
        if (tMoreL) dMore.setAttribute('aria-label', fillT(tMoreL, v));
      }
      dIndex.textContent = `${pad2(i + 1)} / ${pad2(list.length)}`;
      if (tLiveD) live.textContent = fillT(tLiveD, v);
    };

    const chrome = () => [bar, ...fades];
    const panelKids = () => Array.from(panel.children);

    const openDetail = (t: TileObj) => {
      if (detail || busy) return;
      idx = t.i;
      detail = t;
      S.x = C.x;
      S.y = C.y;
      gsap.killTweensOf(drift);
      drift.v = 0;
      window.clearTimeout(driftTimer);
      setHover(null);
      cursor.classList.remove('is-on');
      fillDetail(idx);
      dEl.setAttribute('aria-hidden', 'false');
      (dEl as HTMLElement & { inert?: boolean }).inert = false;
      root.classList.add('is-detail');
      gsap.set(panel, { visibility: 'visible' });

      const r = t.frame.getBoundingClientRect();
      const box = fitBox(t.d.r);
      placePanel(false);
      const im = t.img.cloneNode(false) as HTMLImageElement;
      im.removeAttribute('style');
      im.alt = t.d.alt;
      dimg.textContent = '';
      dimg.appendChild(im);
      gsap.set(dimg, { left: r.left, top: r.top, width: r.width, height: r.height, opacity: 1, x: 0, y: 0 });
      t.frame.style.visibility = 'hidden';

      if (RM) {
        gsap.set(dimg, box);
        gsap.set(veil, { opacity: 0.97 });
        gsap.set(chrome(), { autoAlpha: 0 });
        gsap.set(panelKids(), { autoAlpha: 1, y: 0 });
        closeBtn?.focus({ preventScroll: true });
        return;
      }
      dBusy = true;
      gsap.to(veil, { opacity: 0.97, duration: 0.7, ease: 'linear' });
      gsap.to(field, { scale: 0.94, duration: 1.1, ease: 'sonder', transformOrigin: '50% 50%' });
      gsap.to(chrome(), { autoAlpha: 0, duration: 0.35, ease: 'exit' });
      gsap.to(dimg, {
        ...box,
        duration: 1.1,
        ease: 'sonder',
        onComplete: () => {
          dBusy = false;
        },
      });
      gsap.fromTo(
        panelKids(),
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: 0.9, ease: 'sonder', stagger: 0.07, delay: 0.4 }
      );
      window.setTimeout(() => closeBtn?.focus({ preventScroll: true }), 650);
    };

    const stepDetail = (dir: number) => {
      if (!detail || dBusy) return;
      dBusy = true;
      idx = (idx + dir + list.length) % list.length;
      const d = list[idx];
      const old = dimg.querySelector('img');
      const im = new Image();
      im.src = d.f;
      im.alt = d.alt;
      im.style.opacity = '0';

      const go = () => {
        fillDetail(idx);
        dimg.appendChild(im);
        const box = fitBox(d.r);
        placePanel(!RM);
        if (RM) {
          old?.remove();
          gsap.set(dimg, box);
          im.style.opacity = '1';
          dBusy = false;
          return;
        }
        if (old) {
          gsap.to(old, {
            xPercent: -10 * dir,
            opacity: 0,
            duration: 0.4,
            ease: 'exit',
            onComplete: () => old.remove(),
          });
        }
        gsap.to(dimg, { ...box, duration: 0.8, ease: 'sonder' });
        gsap.fromTo(
          im,
          { xPercent: 10 * dir, opacity: 0 },
          {
            xPercent: 0,
            opacity: 1,
            duration: 0.8,
            ease: 'sonder',
            delay: 0.12,
            onComplete: () => {
              dBusy = false;
            },
          }
        );
        gsap.fromTo(
          [dTitle, panel.querySelector('.gx_detail_meta')],
          { y: 18, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, ease: 'sonder', stagger: 0.06 }
        );
      };
      if (im.complete && im.naturalWidth) go();
      else {
        im.onload = go;
        im.onerror = go;
      }
    };

    const closeDetail = () => {
      if (!detail || dBusy) return;
      const t = detail;
      detail = null;
      dBusy = true;
      let target: TileObj | null = null;
      let best = Infinity;
      tiles.forEach((u) => {
        if (u.i !== idx || !onScreen(u)) return;
        const dd = Math.hypot(u.x + u.w / 2 - vw / 2, u.y + u.h / 2 - vh / 2);
        if (dd < best) {
          best = dd;
          target = u;
        }
      });

      const finish = () => {
        tiles.forEach((u) => {
          u.frame.style.visibility = '';
        });
        dimg.textContent = '';
        gsap.set(dimg, { opacity: 0 });
        dEl.setAttribute('aria-hidden', 'true');
        (dEl as HTMLElement & { inert?: boolean }).inert = true;
        root.classList.remove('is-detail');
        gsap.set(panel, { visibility: 'hidden' });
        dBusy = false;
        touched();
      };

      if (RM) {
        gsap.set(chrome(), { autoAlpha: 1 });
        gsap.set(veil, { opacity: 0 });
        finish();
        return;
      }
      gsap.to(panelKids(), { autoAlpha: 0, y: 12, duration: 0.35, ease: 'exit' });
      gsap.to(veil, { opacity: 0, duration: 0.8, ease: 'linear' });
      gsap.to(field, { scale: 1, duration: 1, ease: 'sonder' });
      gsap.to(chrome(), { autoAlpha: 1, duration: 0.6, ease: 'linear', delay: 0.5 });

      if (target) {
        const tgt = target as TileObj;
        t.frame.style.visibility = '';
        tgt.frame.style.visibility = 'hidden';
        const r = tgt.frame.getBoundingClientRect();
        const s = Number(gsap.getProperty(field, 'scale')) || 1;
        const cx = vw / 2;
        const cy = vh / 2;
        gsap.to(dimg, {
          left: cx + (r.left - cx) / s,
          top: cy + (r.top - cy) / s,
          width: r.width / s,
          height: r.height / s,
          duration: 1,
          ease: 'sonder',
          onComplete: finish,
        });
      } else {
        gsap.to(dimg, { opacity: 0, y: 20, duration: 0.45, ease: 'exit', onComplete: finish });
      }
    };

    // Tap to open tile
    let downX = 0;
    let downY = 0;
    const onFieldDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onFieldClick = (e: MouseEvent) => {
      if (Math.abs(e.clientX - downX) + Math.abs(e.clientY - downY) > 10) return;
      if (dragDist > 8 || Date.now() - lastDrag < 450 || busy || detail) return;
      const b = (e.target as HTMLElement | null)?.closest?.('.gx_tile_btn') as
        | (HTMLButtonElement & { _t?: TileObj })
        | null;
      if (b?._t) openDetail(b._t);
    };
    field.addEventListener('pointerdown', onFieldDown, true);
    field.addEventListener('click', onFieldClick);

    const onCloseClick = (e: MouseEvent) => {
      e.preventDefault();
      closeDetail();
    };
    closeWrap.addEventListener('click', onCloseClick);
    veil.addEventListener('click', closeDetail);
    dimg.addEventListener('click', closeDetail);

    root.querySelectorAll<HTMLElement>('[data-gx-step]').forEach((b) => {
      const fn = (e: MouseEvent) => {
        e.preventDefault();
        stepDetail(Number(b.dataset.gxStep));
      };
      b.addEventListener('click', fn);
      cleanups.push(() => b.removeEventListener('click', fn));
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (popOpen && e.key === 'Escape') {
        closePopFn(true);
        return;
      }
      if (!detail) return;
      if (e.key === 'Escape') closeDetail();
      else if (e.key === 'ArrowRight') stepDetail(1);
      else if (e.key === 'ArrowLeft') stepDetail(-1);
    };
    window.addEventListener('keydown', onKeyDown);

    let rz = 0;
    const onResize = () => {
      window.clearTimeout(rz);
      rz = window.setTimeout(() => {
        if (!detail) build();
      }, 160);
    };
    window.addEventListener('resize', onResize);

    // Detroit Intro (logo holds centre while first photos decode, then flies home)
    let introOverlay: HTMLDivElement | null = null;
    let introGhost: HTMLElement | null = null;
    let navLogoEl: HTMLElement | null = null;
    let introTl: gsap.core.Timeline | null = null;

    const findNavLogo = () => {
      const c = document.querySelectorAll<HTMLElement>('.nav_desktop_logo, .nav_mobile_logo');
      for (let i = 0; i < c.length; i++) {
        const r = c[i].getBoundingClientRect();
        if (r.width > 0 && r.height > 0) return c[i];
      }
      return null;
    };

    viewport();
    home();
    build();

    navLogoEl = findNavLogo();
    if (!RM && navLogoEl) {
      const logo = navLogoEl;
      const lr = logo.getBoundingClientRect();
      introOverlay = document.createElement('div');
      introOverlay.className = 'gx_loader';
      introOverlay.setAttribute('aria-hidden', 'true');
      introGhost = logo.cloneNode(true) as HTMLElement;
      introGhost.removeAttribute('href');
      introGhost.setAttribute('aria-hidden', 'true');
      introGhost.setAttribute('tabindex', '-1');
      introGhost.classList.add('gx_loader_logo');
      gsap.set(introGhost, {
        left: lr.left,
        top: lr.top,
        width: lr.width,
        height: lr.height,
        x: vw / 2 - (lr.left + lr.width / 2),
        y: vh / 2 - (lr.top + lr.height / 2),
        scale: phone ? 1.8 : 2.4,
      });
      document.body.appendChild(introOverlay);
      document.body.appendChild(introGhost);
      logo.style.visibility = 'hidden';

      const vis = visibleTiles();
      gsap.set(
        vis.map((t) => t.frame),
        { clipPath: 'inset(100% 0% 0% 0%)' }
      );
      gsap.set(bar, { autoAlpha: 0, y: 24 });

      const goIntro = () => {
        if (!introOverlay || !introGhost) return;
        const ov = introOverlay;
        const gh = introGhost;
        introTl = gsap.timeline({
          onComplete: () => {
            ov.remove();
            gh.remove();
            logo.style.visibility = '';
            touched();
          },
        });
        introTl
          .to(gh, { x: 0, y: 0, scale: 1, duration: 1, ease: 'sonder' }, 0)
          .to(ov, { autoAlpha: 0, duration: 0.5, ease: 'linear' }, 0.3)
          .add(() => {
            logo.style.visibility = '';
            gh.style.visibility = 'hidden';
          }, 1)
          .add(() => {
            enterTiles(0, null, vis);
          }, 0.15)
          .to(bar, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'sonder', clearProps: 'transform' }, 0.6);

        C.x = S.x + vw * 0.18;
        C.y = S.y + vh * 0.22;
        P.x = C.x;
        P.y = C.y;
      };

      window.setTimeout(goIntro, 380);
    } else {
      html.classList.remove('gx-pre');
      touched();
    }

    return () => {
      window.clearTimeout(rz);
      window.clearTimeout(driftTimer);
      introTl?.kill();
      introOverlay?.remove();
      introGhost?.remove();
      if (navLogoEl) navLogoEl.style.visibility = '';
      html.classList.remove('gx-pre');
      wheelObs.kill();
      dragObs.kill();
      gsap.ticker.remove(tickerFn);
      if (FINE) {
        root.removeEventListener('pointermove', onRootPointerMove);
        root.removeEventListener('pointerleave', onRootPointerLeave);
      }
      root.removeEventListener('dragstart', onDragStart);
      window.removeEventListener('keydown', onWinKeyFlag, true);
      window.removeEventListener('pointerdown', onWinPtrFlag, true);
      field.removeEventListener('focusin', onFieldFocusIn);
      field.removeEventListener('pointerdown', onFieldDown, true);
      field.removeEventListener('click', onFieldClick);
      document.removeEventListener('pointerdown', onDocPointerDown);
      closeWrap.removeEventListener('click', onCloseClick);
      veil.removeEventListener('click', closeDetail);
      dimg.removeEventListener('click', closeDetail);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      cleanups.forEach((fn) => fn());
      probe?.remove();
    };
  }, []);

  const arrowIcons = (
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
  );

  return (
    <section data-wall="true" className="u-section u-min-height-screen page-gallery">
      <div ref={rootRef} data-gx="" aria-labelledby="gx-title" className="gx">
        <div data-gx-field="" aria-label="Tattoos" role="list" className="gx_field" />
        <div aria-hidden="true" className="gx_fade is-top" />
        <div aria-hidden="true" className="gx_fade is-bottom" />
        <h1 id="gx-title" className="u-sr-only">
          Our Gallery
        </h1>

        <div data-gx-bar="" className="gx_bar">
          <div data-gx-filter="" className="gx_filter">
            <div className="gx_sentence">
              <span className="gx_count">
                <span className="gx_n_wrap">
                  <span data-gx-n="" className="gx_n">
                    {GALLERY_ARTWORKS.length}
                  </span>
                </span>
                <span data-gx-total="" className="gx_total">
                  of {GALLERY_ARTWORKS.length}
                </span>
              </span>
              <span className="gx_word">pieces in</span>
              <span data-gx-pick="s" className="gx_pick">
                <button
                  type="button"
                  data-pick="s"
                  aria-expanded="false"
                  aria-controls="gx-pop-s"
                  className="gx_pick_btn"
                >
                  <span data-gx-label="s" className="gx_pick_label">
                    every style
                  </span>
                  <span aria-hidden="true" className="gx_pick_icon" />
                </button>
                <button
                  type="button"
                  data-gx-clear="s"
                  aria-label="Show every style"
                  className="gx_pick_clear"
                >
                  <span aria-hidden="true" className="gx_pick_x">
                    <span className="gx_pick_x_line" />
                    <span className="gx_pick_x_line is-2" />
                  </span>
                </button>
                <span id="gx-pop-s" aria-label="Style" role="group" data-pop="s" className="gx_pop" />
              </span>
              <span className="gx_by">
                <span className="gx_word">by</span>
                <span data-gx-pick="a" className="gx_pick">
                  <button
                    type="button"
                    data-pick="a"
                    aria-expanded="false"
                    aria-controls="gx-pop-a"
                    className="gx_pick_btn"
                  >
                    <span data-gx-label="a" className="gx_pick_label">
                      every artist
                    </span>
                    <span aria-hidden="true" className="gx_pick_icon" />
                  </button>
                  <button
                    type="button"
                    data-gx-clear="a"
                    aria-label="Show every artist"
                    className="gx_pick_clear"
                  >
                    <span aria-hidden="true" className="gx_pick_x">
                      <span className="gx_pick_x_line" />
                      <span className="gx_pick_x_line is-2" />
                    </span>
                  </button>
                  <span id="gx-pop-a" aria-label="Artist" role="group" data-pop="a" className="gx_pop" />
                </span>
              </span>
            </div>
          </div>

          <div className="gx_cta">
            <div
              data-wf--button-main--variant="primary"
              data-button=" "
              data-trigger="hover focus"
              className="button_main_wrap"
            >
              <div
                data-wf--clickable--variant="focus-ring-outside"
                className="clickable_wrap u-cover-absolute"
              >
                <a
                  aria-label="Book a Session"
                  href="/tattoo-booking-form"
                  className="clickable_link w-inline-block"
                />
              </div>
              <div className="button_main_inner">
                <div className="button_main_line" />
                <div className="button_main_element">
                  <div className="button_main_icon">
                    <div
                      data-wf--svg-icon-custom-color--variant="small"
                      className="u-icon-custom-colour w-variant-3973ef79-be25-c130-bbb6-ee07ae93cc81 w-embed"
                    >
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="5" cy="5" r="4.5" stroke="#FDEDF0" />
                      </svg>
                    </div>
                  </div>
                  <div aria-hidden="true" className="button_main_text u-text-style-h5">
                    Book a Session
                  </div>
                  <div className="button_main_icon">
                    <div
                      data-wf--svg-icon-custom-color--variant="small"
                      className="u-icon-custom-colour w-variant-3973ef79-be25-c130-bbb6-ee07ae93cc81 w-embed"
                    >
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="5" cy="5" r="4.5" stroke="#FDEDF0" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div data-gx-cursor="" aria-hidden="true" className="gx_cursor">
          <span className="gx_cursor_pill">
            <span data-gx-cursor-title="" className="gx_cursor_title" />
            <span data-gx-cursor-verb="Drag" className="gx_cursor_verb">
              View
            </span>
          </span>
        </div>

        <div
          data-gx-detail=""
          aria-hidden="true"
          aria-labelledby="gx-d-title"
          aria-modal="true"
          role="dialog"
          className="gx_detail"
        >
          <div data-gx-veil="" className="gx_detail_veil" />
          <div data-gx-dimg="" className="gx_detail_img" />
          <div data-gx-panel="" className="gx_detail_panel">
            <div className="gx_detail_top">
              <span data-gx-dindex="" className="gx_detail_index" />
              <div data-gx-close="" className="gx_detail_close">
                <div data-wf--button-small--variant="outline">
                  <div
                    data-trigger="hover focus"
                    data-state="external"
                    className="button_small_wrap w-variant-522ff0c9-995b-a785-9dc8-5aa3b9ca42fc"
                  >
                    <div
                      data-wf--clickable--variant="focus-ring-inside"
                      className="clickable_wrap u-cover-absolute"
                    >
                      <button
                        type="button"
                        aria-label="Close"
                        className="clickable_btn w-variant-b793638f-e9bb-2cea-c2d9-27bf5a1f754a"
                      />
                    </div>
                    <div className="button_small_line w-variant-522ff0c9-995b-a785-9dc8-5aa3b9ca42fc" />
                    <div className="button_small_text u-text-style-label2">Close</div>
                  </div>
                </div>
              </div>
            </div>

            <h2 id="gx-d-title" data-gx-dtitle="" className="gx_detail_title" />

            <dl className="gx_detail_meta">
              <div className="gx_detail_row">
                <dt className="gx_detail_label">Artist</dt>
                <dd className="gx_detail_value">
                  <span className="gx_detail_artist">
                    <img src="" alt="" data-gx-davatar="1" className="gx_detail_avatar" />
                    <span data-gx-dartist="" />
                  </span>
                </dd>
              </div>
              <div className="gx_detail_row">
                <dt className="gx_detail_label">Style</dt>
                <dd data-gx-dstyle="" className="gx_detail_value" />
              </div>
              <div className="gx_detail_row">
                <dt className="gx_detail_label">Placement</dt>
                <dd data-gx-dbody="" className="gx_detail_value" />
              </div>
            </dl>

            <div className="gx_detail_actions">
              <div
                data-gx-dbook-label="Book a session with {name}"
                data-gx-dbook="Book with {first}"
                className="gx_detail_book"
              >
                <div data-wf--button-small--variant="solid">
                  <div data-trigger="hover focus" data-state="external" className="button_small_wrap">
                    <div
                      data-wf--clickable--variant="focus-ring-inside"
                      className="clickable_wrap u-cover-absolute"
                    >
                      <a
                        aria-label="Book a session"
                        href="/tattoo-booking-form"
                        className="clickable_link w-variant-b793638f-e9bb-2cea-c2d9-27bf5a1f754a w-inline-block"
                      />
                    </div>
                    <div className="button_small_line" />
                    <div className="button_small_text u-text-style-label2">Book with Nick</div>
                    <div className="button_small_icon">{arrowIcons}</div>
                  </div>
                </div>
              </div>

              <div
                data-gx-dmore-label="More tattoos by {name}"
                data-gx-dmore="More by {first}"
                className="gx_detail_more"
              >
                <div>
                  <div data-trigger="hover focus" data-state="external" className="button_link_wrap">
                    <div
                      data-wf--clickable--variant="focus-ring-outside"
                      className="clickable_wrap u-cover-absolute"
                    >
                      <a
                        aria-label="More tattoos by this artist"
                        href="/tattoo-artists"
                        className="clickable_link w-inline-block"
                      />
                    </div>
                    <div aria-hidden="true" className="button_link_label">
                      <div className="button_link_swap">
                        <div className="button_link_stack">
                          <div className="button_link_face">More by Nick</div>
                          <div className="button_link_face">More by Nick</div>
                        </div>
                      </div>
                      <div className="button_link_rest" />
                      <div className="button_link_line" />
                    </div>
                    <div className="button_link_icon">{arrowIcons}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="gx_detail_nav">
              <div data-gx-step="-1" className="gx_detail_step">
                <div>
                  <div data-trigger="hover focus" data-state="external" className="button_link_wrap">
                    <div
                      data-wf--clickable--variant="focus-ring-outside"
                      className="clickable_wrap u-cover-absolute"
                    >
                      <button type="button" aria-label="Previous tattoo" className="clickable_btn" />
                    </div>
                    <div aria-hidden="true" className="button_link_label">
                      <div className="button_link_swap">
                        <div className="button_link_stack">
                          <div className="button_link_face">Previous</div>
                          <div className="button_link_face">Previous</div>
                        </div>
                      </div>
                      <div className="button_link_rest" />
                      <div className="button_link_line" />
                    </div>
                    <div className="button_link_icon">{arrowIcons}</div>
                  </div>
                </div>
              </div>

              <div data-gx-step="1" className="gx_detail_step">
                <div>
                  <div data-trigger="hover focus" data-state="external" className="button_link_wrap">
                    <div
                      data-wf--clickable--variant="focus-ring-outside"
                      className="clickable_wrap u-cover-absolute"
                    >
                      <button type="button" aria-label="Next tattoo" className="clickable_btn" />
                    </div>
                    <div aria-hidden="true" className="button_link_label">
                      <div className="button_link_swap">
                        <div className="button_link_stack">
                          <div className="button_link_face">Next</div>
                          <div className="button_link_face">Next</div>
                        </div>
                      </div>
                      <div className="button_link_rest" />
                      <div className="button_link_line" />
                    </div>
                    <div className="button_link_icon">{arrowIcons}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div
          data-gx-live-detail="{title}, by {name}, {style}, {body}"
          data-gx-live="{n} pieces in {style} by {artist}"
          aria-live="polite"
          className="u-sr-only"
        />

        <div aria-hidden="true" data-gx-templates="" className="gx_templates">
          <div data-gx-tpl="tile" className="gx_tile">
            <button type="button" className="gx_tile_btn">
              <span className="gx_tile_frame">
                <img alt="" decoding="async" draggable={false} className="gx_tile_img" />
              </span>
            </button>
          </div>
          <button type="button" data-gx-tpl="opt" className="gx_opt">
            <span className="gx_opt_name">
              <img alt="" data-gx-opt-avatar="" className="gx_opt_avatar" />
              <span data-gx-opt-label="" />
            </span>
            <span data-gx-opt-count="" className="gx_opt_count" />
          </button>
        </div>
      </div>
    </section>
  );
};
