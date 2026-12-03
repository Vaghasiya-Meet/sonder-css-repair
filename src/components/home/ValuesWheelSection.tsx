import React, { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsapSetup';
import { VALUES_ITEMS } from '../../data/studio';

export const ValuesWheelSection: React.FC = () => {
  const secRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = secRef.current;
    if (!section) return;
    const pin = section.querySelector<HTMLElement>('.values_pin_wrapper');
    const sticky = section.querySelector<HTMLElement>('.values_sticky');
    if (!pin || !sticky) return;

    const slotEls = Array.from(section.querySelectorAll<HTMLElement>('.values_slot'));
    const stmtEls = Array.from(section.querySelectorAll<HTMLElement>('.values_statement'));
    const groupEls = Array.from(section.querySelectorAll<HTMLElement>('[data-values-image]'));
    const N = slotEls.length;
    if (N < 2) return;

    const ARC = (15 * Math.PI) / 180;
    const SPACE = 0.85;
    const SHRINK = 0.06;
    const CORNERS = ['is-top-left', 'is-top-right', 'is-bottom-left', 'is-bottom-right'];
    const REF = { name: 0.5, swap: 0.66, enter: 1, artDelay: 0.22, stmtDelay: 0.44, out: 0.3, gap: 0.12 };
    const EXPO = 'expo.out';
    const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = rm.matches;
    const D = (s: number) => (reduced ? 0 : s);

    // Split letters for center-out ink
    const words = slotEls.map((slot) => {
      const target = slot.querySelector<HTMLElement>('[data-values-slot-text]') || slot;
      const origText = slot.getAttribute('data-values-name') || (target.textContent || '').trim();
      const label = document.createElement('span');
      label.style.cssText =
        'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
      label.textContent = origText;
      const chars = document.createElement('span');
      chars.setAttribute('aria-hidden', 'true');
      chars.style.whiteSpace = 'nowrap';
      const half = (origText.length - 1) / 2 || 1;
      Array.from(origText).forEach((c, i) => {
        const ch = document.createElement('span');
        ch.className = 'values_ch';
        ch.style.setProperty('--u', (Math.abs(i - half) / half).toFixed(3));
        ch.textContent = c;
        chars.appendChild(ch);
      });
      target.replaceChildren(label, chars);
      return { el: slot, text: target, tf: '', ink: -1, op: 1 };
    });

    const inks = words.map(() => ({ v: 0 }));
    const art = groupEls
      .flatMap((g, j) =>
        CORNERS.map((c) => ({
          im: g.querySelector<HTMLElement>('.' + c),
          j,
          s: 0,
          r: 45,
          yp: 50,
          tf: '',
          shown: false,
        }))
      )
      .filter((p): p is NonNullable<typeof p> & { im: HTMLElement } => Boolean(p.im));

    const probe = document.createElement('div');
    probe.style.cssText =
      'position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
    document.body.appendChild(probe);
    const stableVh = () => probe.offsetHeight || window.innerHeight;

    // Tablet & Phone self-turning wheel (<992px)
    if (window.innerWidth < 992) {
      const E = 'cubic-bezier(0.16,1,0.3,1)';
      const st = document.createElement('style');
      st.textContent = `
[data-vm] .values_slot{transition:transform .66s ${E},opacity .5s ${E}}
[data-vm] .values_ch{transition:opacity .5s ${E} calc(var(--u)*.14s),color .5s ${E} calc(var(--u)*.14s)}
[data-vm] .values_slot.is-on{--ink:1}
[data-vm] .values_image{visibility:visible!important;transform:translate3d(0,50%,0) rotate(45deg) scale(0);transition:transform .66s ${E}}
[data-vm] .values_image.is-in{transform:none}
[data-vm] .values_image.is-out{transform:translate3d(0,-50%,0) rotate(-45deg) scale(0)}
[data-vm] .values_image.is-reset{transition:none}
[data-vm] .values_statement{visibility:visible!important;opacity:0;transition:opacity .3s ${E}}
[data-vm] .values_statement.is-on{opacity:1;transition:opacity .66s ${E} .12s}
.vm_sr{position:absolute!important;width:1px!important;height:1px!important;margin:-1px!important;padding:0!important;overflow:hidden!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important}
.vm_kbd{outline:2px solid currentColor;outline-offset:8px;border-radius:16px}`;
      document.head.appendChild(st);
      section.setAttribute('data-values-picker', '');

      let R = 220;
      let act: number | null = null;

      const pose = (d: number): [string, number] => {
        const th = clamp(d * ARC, -1.5, 1.5);
        const c = Math.cos(th);
        const s = 1 - SHRINK * smooth(clamp(Math.abs(d) / 1.2, 0, 1));
        return [
          `translate3d(0,${(R * Math.sin(th)).toFixed(2)}px,0) scale(${(s * (0.94 + 0.06 * c)).toFixed(4)},${(
            s * c
          ).toFixed(4)})`,
          clamp(1 - (Math.abs(d) - 1) / 0.6, 0, 1),
        ];
      };
      const ring = (d: number) => (((d % N) + N + N / 2) % N) - N / 2;
      const place = (x: number) =>
        words.forEach((w, k) => {
          const [tf, op] = pose(ring(k - x));
          w.el.style.transform = tf;
          w.el.style.opacity = op === 1 ? '' : op.toFixed(3);
        });

      const sizes = () => {
        if (window.innerHeight < 1) return;
        const vh = stableVh();
        const boxH = words[0].el.offsetHeight;
        const lineH = parseFloat(getComputedStyle(words[0].text).lineHeight) || boxH || 112;
        const gap = clamp(window.innerWidth * 0.03, 12, 20);
        R = Math.min(
          (SPACE * (lineH + gap)) / ARC,
          (sticky.offsetHeight / 2 - lineH * 0.3 - 8) / Math.sin(Math.min((N - 1) * ARC, 1.5))
        );
        const parent = words[0].el.parentElement;
        if (parent) {
          const cR = parent.getBoundingClientRect();
          const sR = sticky.getBoundingClientRect();
          const off = Math.round(sR.top + sR.height / 2 - (cR.top + cR.height / 2));
          words.forEach((w) => {
            w.el.style.marginTop = `${-boxH / 2 + off}px`;
          });
        }
        pin.style.height = `${Math.round(vh)}px`;
        place(act === null ? 0 : act);
      };

      const setWord = (k: number) => {
        if (k === act) return;
        words.forEach((w, i) => w.el.classList.toggle('is-on', i === k));
        stmtEls.forEach((el, i) => el.classList.toggle('is-on', i === k));
        const incoming = art.filter((p) => p.j === k);
        incoming.forEach((p) => {
          p.im.classList.add('is-reset');
          p.im.classList.remove('is-in', 'is-out');
        });
        art.forEach((p) => {
          if (p.j !== k && p.im.classList.contains('is-in')) {
            p.im.classList.remove('is-in');
            p.im.classList.add('is-out');
          }
        });
        if (incoming.length) {
          void sticky.offsetWidth;
          incoming.forEach((p) => {
            p.im.classList.remove('is-reset');
            p.im.classList.add('is-in');
          });
        }
        act = k;
        place(k);
      };

      sizes();
      requestAnimationFrame(() => section.setAttribute('data-vm', ''));

      const row = words[0].el.parentElement;
      const TICK = 1800;
      const ctl = document.createElement('button');
      ctl.type = 'button';
      ctl.className = 'vm_sr';
      ctl.textContent = 'Pause values';
      sticky.appendChild(ctl);

      let paused = reduced;
      let away = true;
      let left = TICK;
      let t0 = 0;
      let tid = 0;

      const run = () => {
        window.clearTimeout(tid);
        tid = 0;
        if (paused || away) return;
        t0 = performance.now();
        tid = window.setTimeout(() => {
          tid = 0;
          left = TICK;
          setWord(((act === null ? -1 : act) + 1) % N);
          run();
        }, left);
      };
      const halt = () => {
        if (!tid) return;
        window.clearTimeout(tid);
        tid = 0;
        left = Math.max(0, left - (performance.now() - t0));
      };
      const toggle = () => {
        paused = !paused;
        ctl.setAttribute('aria-pressed', String(paused));
        paused ? halt() : run();
      };
      ctl.setAttribute('aria-pressed', String(paused));
      ctl.addEventListener('click', toggle);
      row?.addEventListener('click', toggle);

      const io = new IntersectionObserver(
        ([e]) => {
          away = !e.isIntersecting;
          if (!away && act === null) setWord(0);
          away ? halt() : run();
        },
        { threshold: 0.6 }
      );
      io.observe(sticky);
      window.addEventListener('resize', sizes);
      document.fonts?.ready.then(sizes);

      return () => {
        window.clearTimeout(tid);
        io.disconnect();
        window.removeEventListener('resize', sizes);
        row?.removeEventListener('click', toggle);
        ctl.remove();
        st.remove();
        probe.remove();
      };
    }

    // Desktop scroll-scrubbed 3D wheel (>=992px)
    art.forEach((p) => {
      p.im.style.visibility = 'hidden';
    });
    gsap.set(stmtEls, { autoAlpha: 0 });
    section.setAttribute('data-values-picker', '');

    let vh = window.innerHeight;
    let R = 300;
    let step = 1;
    let pinTop = 0;
    let pinH = 0;

    const measure = () => {
      if (window.innerHeight < 1 || window.innerWidth < 1) return;
      vh = stableVh();
      const boxH = words[0].el.offsetHeight;
      const lineH = parseFloat(getComputedStyle(words[0].text).lineHeight) || boxH || 112;
      const gap = clamp(window.innerWidth * 0.022, 20, 48);
      R = Math.min(
        (SPACE * (lineH + gap)) / ARC,
        (sticky.offsetHeight / 2 - lineH * 0.3 - 8) / Math.sin(Math.min((N - 1) * ARC, 1.5))
      );
      words.forEach((w) => {
        w.el.style.marginTop = `${-boxH / 2}px`;
        w.tf = '';
      });
      step = Math.max(1, R * Math.sin(ARC));
      const h = Math.round(step * (N - 1) + vh);
      pin.style.height = `${h}px`;
      pinTop = pin.getBoundingClientRect().top + window.scrollY;
      if (h !== pinH) {
        pinH = h;
        requestAnimationFrame(() => ScrollTrigger.refresh());
      }
    };

    const drawWheel = (x: number) => {
      for (let k = 0; k < N; k++) {
        const w = words[k];
        const d = k - x;
        const th = clamp(d * ARC, -1.5, 1.5);
        const c = Math.cos(th);
        const s = 1 - SHRINK * smooth(clamp(Math.abs(d) / 1.2, 0, 1));
        const tf = `translate3d(0,${(R * Math.sin(th)).toFixed(2)}px,0) scale(${(
          s *
          (0.94 + 0.06 * c)
        ).toFixed(4)},${(s * c).toFixed(4)})`;
        if (tf !== w.tf) {
          w.el.style.transform = tf;
          w.tf = tf;
        }
        const ink = inks[k].v;
        if (Math.abs(ink - w.ink) > 0.002) {
          w.el.style.setProperty('--ink', ink.toFixed(4));
          w.ink = ink;
        }
      }
    };

    const drawArt = () => {
      for (const p of art) {
        const on = p.s > 0.001;
        if (on !== p.shown) {
          p.shown = on;
          p.im.style.visibility = on ? 'visible' : 'hidden';
        }
        if (!on) continue;
        const tf = `translate3d(0,${p.yp.toFixed(2)}%,0) rotate(${p.r.toFixed(2)}deg) scale(${p.s.toFixed(4)})`;
        if (tf !== p.tf) {
          p.im.style.transform = tf;
          p.tf = tf;
        }
      }
    };

    const show = (k: number, first: boolean) => {
      const late = first && !reduced;
      gsap.to(inks, { v: 0, duration: D(REF.name), ease: EXPO, overwrite: true });
      gsap.to(inks[k], { v: 1, duration: D(first ? REF.enter : REF.name), ease: EXPO, overwrite: true });
      art.forEach((p) => {
        if (p.j === k) {
          gsap.fromTo(
            p,
            { s: 0, r: 45, yp: 50 },
            {
              s: 1,
              r: 0,
              yp: 0,
              duration: D(first ? REF.enter : REF.swap),
              delay: late ? REF.artDelay : 0,
              ease: EXPO,
              overwrite: true,
            }
          );
        } else if (p.s > 0.001) {
          gsap.to(p, { s: 0, r: -45, yp: -50, duration: D(REF.swap), ease: EXPO, overwrite: true });
        }
      });
      stmtEls.forEach((el, j) => {
        if (j === k) {
          gsap.fromTo(
            el,
            { autoAlpha: 0 },
            {
              autoAlpha: 1,
              duration: D(first ? REF.enter : REF.swap),
              delay: late ? REF.stmtDelay : D(REF.gap),
              ease: EXPO,
              overwrite: true,
            }
          );
        } else if (el.style.visibility !== 'hidden') {
          gsap.to(el, { autoAlpha: 0, duration: D(REF.out), ease: EXPO, overwrite: true });
        }
      });
    };

    const hide = () => {
      gsap.to(inks, { v: 0, duration: D(REF.enter), ease: EXPO, overwrite: true });
      art.forEach((p) => {
        if (p.s > 0.001) {
          gsap.to(p, { s: 0, r: 45, yp: 50, duration: D(REF.enter), ease: EXPO, overwrite: true });
        }
      });
      gsap.to(stmtEls, { autoAlpha: 0, duration: D(REF.out), ease: EXPO, overwrite: true });
    };

    let active: number | null = null;
    let idle = false;

    const tick = () => {
      pinTop = pin.getBoundingClientRect().top + window.scrollY;
      const y = window.scrollY;
      const inView = y > pinTop - vh - 100 && y < pinTop + pinH + 100;
      if (inView) idle = false;
      else if (idle) return;
      const f = clamp((y - pinTop) / step, 0, N - 1);
      const k = y < pinTop - vh * 0.2 ? null : clamp(Math.floor(f + 0.5), 0, N - 1);
      if (k !== active) {
        if (k === null) hide();
        else show(k, active === null);
        active = k;
      }
      drawWheel(reduced ? (k === null ? 0 : k) : f);
      drawArt();
      idle = !inView && !gsap.isTweening(art) && !gsap.isTweening(inks);
    };

    const onRmChange = (e: MediaQueryListEvent) => {
      reduced = e.matches;
    };
    rm.addEventListener('change', onRmChange);

    measure();
    drawWheel(0);
    gsap.ticker.add(tick);

    let rt = 0;
    const onResize = () => {
      window.clearTimeout(rt);
      rt = window.setTimeout(() => {
        measure();
        idle = false;
      }, 120);
    };
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(measure);

    return () => {
      window.clearTimeout(rt);
      gsap.ticker.remove(tick);
      gsap.killTweensOf(inks);
      gsap.killTweensOf(art);
      gsap.killTweensOf(stmtEls);
      rm.removeEventListener('change', onRmChange);
      window.removeEventListener('resize', onResize);
      probe.remove();
    };
  }, []);

  return (
    <section
      ref={secRef}
      data-section="values"
      className="u-section u-padding-top-0 u-padding-bottom-0 u-min-height-screen"
    >
      <div className="u-container u-container-full">
        <div className="values_pin_wrapper">
          <div className="values_sticky">
            <div className="values_images_wrap u-cover-absolute u-zindex-1">
              <div className="values_images_collection w-dyn-list">
                <div role="list" className="values_images_list w-dyn-items">
                  {VALUES_ITEMS.map((item) => (
                    <div
                      key={item.name}
                      data-values-image={item.name}
                      role="listitem"
                      className="values_images_list_item w-dyn-item"
                    >
                      {item.images.map((im, idx) => (
                        <img
                          key={idx}
                          loading="lazy"
                          src={im.src}
                          alt={im.alt}
                          sizes="(max-width: 767px) 9rem, (max-width: 991px) 12rem, 16rem"
                          className={`values_image ${im.cornerClass}`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="values_layout">
              <div className="values_left">
                <p
                  data-wf--typography-plain--variant="label-large"
                  data-number="-1"
                  className="u-text w-variant-b5326958-adb2-5b17-a2cc-4fa0a2cec038 u-margin-bottom-0 u-margin-top-2"
                >
                  <span>WHAT WE&apos;RE BUILT ON</span>
                </p>
              </div>

              <div className="values_centre">
                <div className="values_slots_collection w-dyn-list">
                  <div role="list" className="values_slots_list w-dyn-items">
                    {VALUES_ITEMS.map((item) => (
                      <div
                        key={item.name}
                        data-values-name={item.name}
                        role="listitem"
                        className="values_slot w-dyn-item"
                      >
                        <div data-values-slot-text="" className="u-text-style-h1">
                          {item.name}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="values_right">
                <div className="values_statements_collection w-dyn-list">
                  <div role="list" className="values_statements_list w-dyn-items">
                    {VALUES_ITEMS.map((item) => (
                      <div
                        key={item.name}
                        data-values-statement={item.name}
                        role="listitem"
                        className="values_statement w-dyn-item"
                      >
                        <p
                          data-wf--typography-plain--variant="label-main"
                          data-number="24"
                          className="u-text w-variant-578bcf78-3e12-e785-403b-0b290757f020 u-margin-bottom-0 u-min-width-auto u-margin-top-2"
                        >
                          <span>{item.statement}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
