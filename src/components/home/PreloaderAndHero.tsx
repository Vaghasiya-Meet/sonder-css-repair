import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap, ScrollTrigger } from '../../lib/gsapSetup';
import { LOADER_CARDS, HERO_TRAIL_ITEMS } from '../../data/studio';
import { SONDER_WORDMARK_SVG } from '../../data/svgs';
import { Eyebrow } from '../shared/Eyebrow';

let hasPlayedSessionLoader = false;

export const PreloaderAndHero: React.FC = () => {
  const loaderRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [showLoader] = useState(() => {
    if (hasPlayedSessionLoader) return false;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });

  // 1. Dropping Cards Loading Animation (Slater 62411)
  useEffect(() => {
    const container = loaderRef.current;
    if (!showLoader || !container) return;
    hasPlayedSessionLoader = true;

    const cardsList = gsap.utils.toArray<HTMLElement>(
      container.querySelectorAll('[data-loading-cards-list]')
    );
    const cards = gsap.utils.toArray<HTMLElement>(container.querySelectorAll('[data-loading-card]'));
    const background = container.querySelectorAll('[data-loading-background]');
    const logo = container.querySelectorAll('[data-loading-logo]');
    const header = document.querySelectorAll('[data-loading-header]');

    const scaleDecrease = 0.1;
    const yOffset = -7.5;
    const totalFallStagger = 0.75;
    const deckMoveDuration = 1;
    const fanRotationSpread = 30;
    const fanRotationKicker = 8;
    const fanXSpread = 0.85;
    const fanYAmount = 1.15;

    const getStack = (index: number, total: number) => {
      const reverseIndex = total - 1 - index;
      return {
        scale: 1 - reverseIndex * scaleDecrease,
        yPercent: reverseIndex * yOffset,
      };
    };

    const stackProp = (prop: 'scale' | 'yPercent', total: number) => (index: number) =>
      getStack(index, total)[prop];

    const getFanExit = (card: HTMLElement, index: number, total: number) => {
      const containerRect = container.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const exitDown = containerRect.bottom - cardRect.top + cardRect.height;
      const exitRight = containerRect.right - cardRect.left + cardRect.width;
      const center = (total - 1) / 2;
      const bias = center === 0 ? 0 : (index - center) / center;
      return {
        x: bias * exitRight * fanXSpread,
        y: exitDown * fanYAmount,
        rotate: bias * fanRotationSpread + (bias >= 0 ? fanRotationKicker : -fanRotationKicker),
      };
    };

    const tl = gsap.timeline();

    if (cardsList.length) {
      tl.fromTo(cardsList, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'none' }, 0.5);
    }

    if (cards.length) {
      tl.fromTo(
        cards,
        { rotate: 0.001, scale: 0.5, yPercent: 0 },
        {
          rotate: 0.001,
          scale: stackProp('scale', cards.length),
          yPercent: stackProp('yPercent', cards.length),
          stagger: -0.05,
          duration: 1.5,
          ease: 'sonder',
        },
        '<'
      );

      const fallCards = cards.slice().reverse();
      const fallStagger = totalFallStagger / Math.max(cards.length - 1, 1);
      const fallStart = tl.duration();

      fallCards.forEach((card, fallIndex) => {
        const originalIndex = cards.indexOf(card);
        const remainingCards = cards.slice(0, originalIndex);
        const fallTime = fallStart + fallIndex * fallStagger;

        if (remainingCards.length) {
          tl.to(
            remainingCards,
            {
              scale: stackProp('scale', remainingCards.length),
              yPercent: stackProp('yPercent', remainingCards.length),
              duration: deckMoveDuration,
              ease: 'sonder',
            },
            fallTime
          );
        }

        const exit = getFanExit(card, originalIndex, cards.length);
        tl.to(
          card,
          { x: exit.x, y: exit.y, rotate: exit.rotate, duration: 0.8, ease: 'exit' },
          fallTime
        );
      });
    }

    if (background.length) {
      tl.to(background, { rotate: 0.001, yPercent: 100, duration: 1.5, ease: 'sonder' }, '-=0.6');
    }
    if (header.length) {
      tl.from(
        header,
        { rotate: 0.001, yPercent: -25, scale: 1.1, duration: 1.5, ease: 'sonder' },
        '<'
      );
    }
    if (logo.length) {
      tl.to(logo, { rotate: 0.001, yPercent: 100, opacity: 0, duration: 0.8, ease: 'exit' }, '<-=1.5');
    }

    tl.set(container, { autoAlpha: 0, display: 'none' });

    return () => {
      tl.kill();
    };
  }, [showLoader]);

  // 2. Hero Ink-Bloom Cursor Trail + Scripted Intro Sweep (Slater 62157)
  useEffect(() => {
    const wrapper = heroRef.current;
    if (!wrapper) return;

    type TrailPiece = HTMLElement & {
      _clip?: gsap.core.Tween | null;
      _base?: number;
      _ux?: number;
      _uy?: number;
      _tx?: number;
      _ty?: number;
    };

    const pieces = Array.from(wrapper.querySelectorAll<TrailPiece>('[data-trail="item"]'));
    if (!pieces.length) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pieces.forEach((el) => {
        el.style.display = 'none';
      });
      return;
    }

    const cfg = {
      minWidth: 992,
      spacing: 150,
      trailLength: 5,
      drift: 46,
      rotation: 7,
      idleFade: 640,
      soak: true,
      intro: true,
      introDuration: 2.2,
      introOverlap: 0.7,
      introBase: 0.54,
      introRise: 0.26,
      introHold: 900,
      introMaxWait: 6000,
      mobileIntro: true,
      mobileSlots: [4, 5, 10, 12, 13, 14],
      mobileGap: 0.85,
      mobileTrail: 5,
      mobileDuration: 1.9,
      mobileWander: 0.24,
      mobileWaves: 2.5,
      mobileTop: 0.2,
      mobileBottom: 0.7,
      opacityTop: 0.94,
      opacityDrop: 0.52,
    };

    let pool = pieces;
    let trailCap = cfg.trailLength;
    let order: number[] = [];
    let deal = 0;

    const shuffle = () => {
      const prev = order.length ? order[order.length - 1] : -1;
      order = pool.map((_, i) => i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      if (order[0] === prev && order.length > 1) {
        order[0] = order[1];
        order[1] = prev;
      }
      deal = 0;
    };
    shuffle();

    const nextPiece = () => {
      if (deal >= order.length) shuffle();
      return pool[order[deal++]];
    };

    let idx = 0;
    const live: TrailPiece[] = [];
    let last: { x: number; y: number; t: number } | null = null;
    let lastMove = 0;
    let active = false;
    let sweeper: number | null = null;
    let queued: { x: number; y: number; t: number } | null = null;
    let rafId = 0;
    let introTween: gsap.core.Tween | null = null;
    let introRan = false;
    let introPending = true;

    pieces.forEach((el) => {
      gsap.set(el, {
        xPercent: -50,
        yPercent: -50,
        transformOrigin: '50% 50%',
        opacity: 0,
        visibility: 'hidden',
      });
      el.style.left = '0px';
      el.style.top = '0px';
    });

    let mobileApplied = false;
    let unhidden: Array<[HTMLElement, string]> = [];

    const revealChain = (el: HTMLElement | undefined) => {
      let node = el?.parentElement || null;
      while (node && node !== wrapper && node !== document.body) {
        if (getComputedStyle(node).display === 'none') {
          unhidden.push([node, node.style.display]);
          node.style.display = 'block';
        }
        node = node.parentElement;
      }
    };

    const restoreChain = () => {
      unhidden.forEach(([node, disp]) => {
        node.style.display = disp;
      });
      unhidden = [];
    };

    const applyMobilePool = () => {
      if (mobileApplied) return;
      const chosen: TrailPiece[] = [];
      cfg.mobileSlots.forEach((n) => {
        const el = pieces[n - 1];
        if (el && !chosen.includes(el)) chosen.push(el);
      });
      const finalChosen = chosen.length ? chosen : pieces.slice(0, 6);
      mobileApplied = true;
      pieces.forEach((el) => {
        if (!finalChosen.includes(el)) el.style.display = 'none';
      });
      pool = finalChosen;
      trailCap = cfg.mobileTrail;
      revealChain(pool[0]);
      shuffle();
    };

    const releaseMobilePool = () => {
      if (!mobileApplied) return;
      mobileApplied = false;
      pieces.forEach((el) => {
        el.style.display = '';
      });
      restoreChain();
      pool = pieces;
      trailCap = cfg.trailLength;
      shuffle();
    };

    const localCoords = (clientX: number, clientY: number) => {
      const r = wrapper.getBoundingClientRect();
      const sx = wrapper.offsetWidth ? r.width / wrapper.offsetWidth : 1;
      const sy = wrapper.offsetHeight ? r.height / wrapper.offsetHeight : 1;
      return {
        x: (clientX - r.left) / (sx || 1),
        y: (clientY - r.top) / (sy || 1),
      };
    };

    const clipFor = (t: number) => `circle(${(t * 82).toFixed(2)}% at 50% 50%)`;

    const rank = () => {
      const n = live.length;
      for (let i = 0; i < n; i++) {
        const age = n < 2 ? 0 : (n - 1 - i) / (n - 1);
        gsap.to(live[i], {
          opacity: cfg.opacityTop - age * cfg.opacityDrop,
          duration: i === n - 1 ? 0.5 : 0.35,
          ease: 'none',
          overwrite: 'auto',
        });
      }
    };

    const retire = (el: TrailPiece | undefined) => {
      if (!el) return;
      const at = live.indexOf(el);
      if (at > -1) live.splice(at, 1);
      if (el._clip) {
        el._clip.kill();
        el._clip = null;
        el.style.clipPath = 'none';
      }
      gsap.to(el, {
        opacity: 0,
        scale: (el._base || 1) * 1.06,
        x: (el._tx || 0) - (el._ux || 0) * 18,
        y: (el._ty || 0) - (el._uy || 0) * 18,
        duration: 0.9,
        ease: 'exit',
        overwrite: 'auto',
        onComplete: () => {
          gsap.set(el, { opacity: 0, visibility: 'hidden' });
          el.style.filter = 'none';
        },
      });
      if (cfg.soak) {
        const b = { v: 0 };
        gsap.to(b, {
          v: 2.4,
          duration: 0.9,
          ease: 'exit',
          onUpdate: () => {
            el.style.filter = `blur(${b.v.toFixed(2)}px)`;
          },
        });
      }
    };

    const retireAll = () => {
      while (live.length) retire(live[0]);
    };

    const spawn = (x: number, y: number, dx: number, dy: number) => {
      const el = nextPiece();
      if (!el) return;
      idx++;
      gsap.killTweensOf(el);
      if (el._clip) {
        el._clip.kill();
        el._clip = null;
      }
      const at = live.indexOf(el);
      if (at > -1) live.splice(at, 1);
      live.push(el);

      const mag = Math.hypot(dx, dy) || 1;
      const ux = dx / mag;
      const uy = dy / mag;
      const base = 0.86 + (idx % 5) * 0.055;
      const rot = (idx % 2 ? 1 : -1) * (cfg.rotation * (0.55 + (idx % 3) * 0.225));
      const dist = cfg.drift * (0.8 + (idx % 4) * 0.1);

      el._base = base;
      el._ux = ux;
      el._uy = uy;
      el._tx = x - ux * dist;
      el._ty = y - uy * dist;
      el.style.filter = 'none';

      gsap.set(el, {
        x,
        y,
        rotation: rot,
        scale: base * 0.94,
        opacity: 0,
        visibility: 'visible',
        zIndex: idx,
      });
      el.style.clipPath = clipFor(0);
      gsap.to(el, { scale: base, duration: 0.62, ease: 'sonder', overwrite: 'auto' });

      const prox = { t: 0 };
      el._clip = gsap.to(prox, {
        t: 1,
        duration: 0.66,
        ease: 'sonder',
        onUpdate: () => {
          el.style.clipPath = clipFor(prox.t);
        },
        onComplete: () => {
          el.style.clipPath = 'none';
          el._clip = null;
        },
      });

      gsap.to(el, { x: el._tx, y: el._ty, duration: 1.9, ease: 'ink' });
      while (live.length > trailCap) retire(live.shift());
      rank();
    };

    const introStroke = () => {
      const w = wrapper.offsetWidth;
      const h = wrapper.offsetHeight;
      if (!w || !h) return;
      const narrow = window.innerWidth < cfg.minWidth;
      const gap = narrow ? Math.round(((pool[0]?.offsetWidth || 180) * cfg.mobileGap)) : cfg.spacing;
      const prog = { t: 0 };
      let prev: { x: number; y: number } | null = null;
      introTween = gsap.to(prog, {
        t: 1,
        duration: narrow ? cfg.mobileDuration : cfg.introDuration,
        ease: 'sonder',
        onUpdate: () => {
          const t = prog.t;
          let x: number;
          let y: number;
          if (narrow) {
            x = w * (0.5 + cfg.mobileWander * Math.sin(t * Math.PI * cfg.mobileWaves - Math.PI / 2));
            y = h * (cfg.mobileTop + (cfg.mobileBottom - cfg.mobileTop) * t);
          } else {
            x = -0.1 * w + 1.2 * w * t;
            y = h * (cfg.introBase - cfg.introRise * Math.sin(t * Math.PI));
          }
          if (prev) {
            const dx = x - prev.x;
            const dy = y - prev.y;
            if (Math.hypot(dx, dy) > gap) {
              spawn(x, y, dx, dy);
              prev = { x, y };
            }
          } else {
            prev = { x, y };
          }
          lastMove = performance.now();
        },
        onComplete: () => {
          introTween = null;
          lastMove = performance.now() + cfg.introHold;
        },
      });
    };

    const afterLoader = (cb: () => void) => {
      const loader = document.querySelector<HTMLElement>('[data-loading-container]');
      if (!loader) {
        cb();
        return () => {};
      }
      const header = document.querySelector<HTMLElement>('[data-loading-header]');
      let fired = false;
      let raf = 0;
      const trigger = 1 + 0.1 * (1 - cfg.introOverlap);
      let armed = false;

      const fire = () => {
        if (fired) return;
        fired = true;
        cancelAnimationFrame(raf);
        window.clearTimeout(timer);
        cb();
      };

      const scaleOf = (el: HTMLElement) => {
        const t = getComputedStyle(el).transform;
        if (!t || t === 'none') return 1;
        const m = t.match(/matrix\(([^)]+)\)/);
        if (!m) return 1;
        const p = m[1].split(',');
        return Math.hypot(parseFloat(p[0]), parseFloat(p[1])) || 1;
      };

      const tick = () => {
        if (getComputedStyle(loader).display === 'none') return fire();
        if (header) {
          const sc = scaleOf(header);
          if (sc > trigger) armed = true;
          else if (armed) return fire();
        }
        raf = requestAnimationFrame(tick);
      };
      tick();
      const timer = window.setTimeout(fire, cfg.introMaxWait);
      return () => {
        cancelAnimationFrame(raf);
        window.clearTimeout(timer);
      };
    };

    const flush = () => {
      rafId = 0;
      if (!queued || !active) return;
      if (introPending) {
        queued = null;
        last = null;
        return;
      }
      if (introTween) {
        introTween.kill();
        introTween = null;
        last = null;
      }
      const q = queued;
      queued = null;
      const p = localCoords(q.x, q.y);
      lastMove = q.t;
      if (!last) {
        last = { x: p.x, y: p.y, t: q.t };
        return;
      }
      const dx = p.x - last.x;
      const dy = p.y - last.y;
      const dist = Math.hypot(dx, dy);
      const dt = Math.max(q.t - last.t, 1);
      const speed = (dist / dt) * 1000;
      const thr = Math.max(cfg.spacing * 0.62, Math.min(cfg.spacing, cfg.spacing - speed * 0.022));
      if (dist > thr) {
        spawn(p.x, p.y, dx, dy);
        last = { x: p.x, y: p.y, t: q.t };
      }
    };

    const onMove = (e: PointerEvent) => {
      queued = { x: e.clientX, y: e.clientY, t: performance.now() };
      if (!rafId) rafId = requestAnimationFrame(flush);
    };
    const onLeave = () => {
      last = null;
    };

    let cancelLoaderWait: (() => void) | null = null;

    const start = () => {
      if (active) return;
      const narrow = window.innerWidth < cfg.minWidth;
      if (narrow && !(cfg.mobileIntro && cfg.intro && !introRan)) return;
      active = true;
      if (narrow) applyMobilePool();
      else releaseMobilePool();
      if (cfg.intro && !introRan) {
        introRan = true;
        cancelLoaderWait = afterLoader(() => {
          introPending = false;
          if (!active) return;
          retireAll();
          introStroke();
        });
      } else {
        introPending = false;
      }
      if (!narrow) {
        wrapper.addEventListener('pointermove', onMove, { passive: true });
        wrapper.addEventListener('pointerleave', onLeave, { passive: true });
      }
      sweeper = window.setInterval(() => {
        if (live.length && performance.now() - lastMove > cfg.idleFade) retireAll();
      }, 100);
    };

    const stop = () => {
      if (!active) return;
      active = false;
      wrapper.removeEventListener('pointermove', onMove);
      wrapper.removeEventListener('pointerleave', onLeave);
      if (sweeper) window.clearInterval(sweeper);
      sweeper = null;
      introTween?.kill();
      introTween = null;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      queued = null;
      last = null;
      retireAll();
    };

    const st = ScrollTrigger.create({
      trigger: wrapper,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: start,
      onEnterBack: start,
      onLeave: stop,
      onLeaveBack: stop,
    });

    let resizeTimer: number;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        last = null;
        const narrow = window.innerWidth < cfg.minWidth;
        if (narrow === mobileApplied && active) return;
        stop();
        if (!narrow) releaseMobilePool();
        if (st.isActive) start();
      }, 150);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelLoaderWait?.();
      stop();
      st.kill();
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const loaderPortal =
    showLoader && typeof document !== 'undefined'
      ? createPortal(
          <div ref={loaderRef} data-loading-container="" className="loading-container">
            <div className="loading-screen">
              <div data-loading-background="" className="loading-screen__background" />
              <div data-loading-logo="" className="loading-screen__logo">
                <div className="u-max-width-full">
                  <div
                    className="u-icon w-embed"
                    dangerouslySetInnerHTML={{ __html: SONDER_WORDMARK_SVG }}
                  />
                </div>
              </div>
              <div data-loading-cards-list="" className="loading-screen__list">
                {LOADER_CARDS.map((card, i) => (
                  <div key={i} data-loading-card="" className="loading-screen__card">
                    <div className="tarot_card">
                      <div className="tarot_card_inner">
                        <div className="tarot_card_img">
                          <div
                            data-wf--visual-image--variant="square-1-1"
                            className="u-image-wrapper w-variant-a5f35569-5171-ee3d-f7bb-c5b2372249ac u-background-transparent u-object-fit-contain"
                          >
                            <img
                              src={card.src}
                              loading="eager"
                              alt={card.alt}
                              sizes="250px"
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
                          <p className="tarot_card_meta" />
                        </div>
                      </div>
                      <div className="card_overlay_wrap" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      {loaderPortal}
      <section
        ref={heroRef}
        data-loading-header=""
        data-trail="wrapper"
        className="u-section u-padding-top-0 u-padding-bottom-0 u-min-height-screen"
      >
        <div className="u-background-slot">
          <div className="trail-wrap">
            <div className="trail-list">
              {HERO_TRAIL_ITEMS.map((item, idx) => (
                <div key={idx} data-trail="item" className="trail-item">
                  <div
                    data-wf--visual-image--variant="wide-16-9"
                    className="u-image-wrapper w-variant-27d05669-180c-3169-9b64-0eda31f8d4d3 u-background-transparent u-object-fit-contain"
                  >
                    <img src={item.src} loading="lazy" alt={item.alt} sizes="250px" className="u-image" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flower_svg">
            <img
              src="/assets/icons/6ae1e263cd04cd1a2a20980d_sonder-hero-flower.svg"
              loading="eager"
              fetchPriority="high"
              alt=""
              className="flower_img"
            />
          </div>
        </div>

        <div className="u-container u-alignment-center u-flex-grow u-gap-0">
          <Eyebrow text="tattoo studio Fulham, London" />
          <div className="hero_header">
            <div
              data-loading-header=""
              className="u-max-width-full u-width-full u-text-color-1 u-zindex-3"
            >
              <div
                className="u-icon w-embed"
                dangerouslySetInnerHTML={{ __html: SONDER_WORDMARK_SVG }}
              />
            </div>
            <h1 className="u-sr-only">Sonder — Bespoke Tattoo Studio in Fulham, London</h1>
          </div>
        </div>
      </section>
    </>
  );
};
