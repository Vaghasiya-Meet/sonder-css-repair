import React, { useEffect, useRef, useState } from 'react';
import { gsap, SplitText } from '../lib/gsapSetup';
import { getLondonStudioStatus } from '../data/studio';

export const FindTheShopPage: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const [studioStatus, setStudioStatus] = useState(() => getLondonStudioStatus());

  useEffect(() => {
    document.title = 'Find the Shop — Sonder Tattoo Fulham, London';
    const interval = window.setInterval(() => {
      setStudioStatus(getLondonStudioStatus());
    }, 30000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const html = document.documentElement;
    html.classList.remove('shop-go');
    const failsafe = window.setTimeout(() => html.classList.add('shop-go'), 3000);

    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const motion = !RM;
    const visual = root.querySelector<HTMLElement>('[data-shop-visual]');
    const photo = visual?.querySelector<HTMLElement>('[data-shop-photo]');
    const img = photo?.querySelector<HTMLImageElement>('img');
    const map = root.querySelector<HTMLElement>('[data-shop-map]');
    const viewWrap = root.querySelector<HTMLElement>('.shop_view');

    if (!visual || !photo || !img || !map) {
      return () => window.clearTimeout(failsafe);
    }

    let cancelled = false;
    const cleanups: Array<() => void> = [];
    let vbTween: gsap.core.Tween | null = null;
    let introTl: gsap.core.Timeline | null = null;
    let split: SplitText | null = null;
    let mm: gsap.MatchMedia | null = null;

    // Copy address button
    const copyWrap = root.querySelector<HTMLElement>('.shop_actions .button_link_wrap');
    const copyBtn = copyWrap?.querySelector<HTMLElement>('.clickable_btn, .clickable_link');
    const said = root.querySelector<HTMLElement>('[data-shop-copy-status]');
    let copyTimer: number;
    if (copyBtn && copyWrap) {
      const onCopy = (e: Event) => {
        e.preventDefault();
        const addr = root.querySelector('.shop_address');
        if (!addr) return;
        const clone = addr.cloneNode(true) as HTMLElement;
        clone.querySelectorAll('br').forEach((b) => b.replaceWith('\n'));
        const a = (clone.textContent || '').trim().replace(/\s*\n\s*/g, ', ');
        const tc = addr.getAttribute('data-copy-label');
        const txt = tc ? tc.replace('{address}', a) : a;
        const done = () => {
          copyWrap.classList.add('is-copied');
          if (said) said.textContent = said.getAttribute('data-shop-copy-status') || 'Address copied';
          window.clearTimeout(copyTimer);
          copyTimer = window.setTimeout(() => {
            copyWrap.classList.remove('is-copied');
            if (said) said.textContent = '';
          }, 2200);
        };
        if (navigator.clipboard) {
          navigator.clipboard.writeText(txt).then(done, done);
        } else {
          done();
        }
      };
      copyBtn.addEventListener('click', onCopy);
      cleanups.push(() => {
        window.clearTimeout(copyTimer);
        copyBtn.removeEventListener('click', onCopy);
      });
    }

    // Fetch local SVG map and initialize interactive routes
    const mapSrc = map.getAttribute('data-src') || '/assets/icons/6ae63e70d2740562ba54529c_sonder-shop-map.svg';
    fetch(mapSrc)
      .then((r) => (r.ok ? r.text() : ''))
      .then((txt) => {
        if (cancelled) return;
        const idx = txt.indexOf('<svg');
        if (idx >= 0) {
          map.querySelectorAll('svg').forEach((s) => s.remove());
          map.insertAdjacentHTML('afterbegin', txt.slice(idx));
        }

        const svg = map.querySelector<SVGSVGElement>('svg');
        interface RouteData {
          p: SVGPathElement;
          L: number;
          box: DOMRect;
          m: number;
          stop: SVGElement | null;
        }
        const routes: Record<string, RouteData> = {};
        let active: string | null = null;
        let vb: number[] | null = null;
        let studio = [0, 0];
        const note = map.querySelector<HTMLElement>('[data-map-note]');
        const needle = svg?.querySelector<SVGCircleElement>('.map_needle') || null;
        const chips = Array.from(root.querySelectorAll<HTMLElement>('.button_pill_wrap[data-value]'));

        const fit = (box: { x: number; y: number; width: number; height: number }, pad: number) => {
          const w = map.clientWidth || 1;
          const h = map.clientHeight || 1;
          const a = w / h;
          let x = box.x - pad;
          let y = box.y - pad;
          let bw = box.width + pad * 2;
          let bh = box.height + pad * 2;
          if (bw / bh > a) {
            const nh = bw / a;
            y -= (nh - bh) / 2;
            bh = nh;
          } else {
            const nw = bh * a;
            x -= (nw - bw) / 2;
            bw = nw;
          }
          return [x, y, bw, bh];
        };

        const homeBox = () => {
          const r = routes.putney.box;
          const x0 = Math.min(r.x, studio[0]);
          const y0 = Math.min(r.y, studio[1]);
          return fit(
            {
              x: x0 - 60,
              y: y0 - 120,
              width: Math.max(r.x + r.width, studio[0]) - x0 + 120,
              height: Math.max(r.y + r.height, studio[1]) - y0 + 160,
            },
            140
          );
        };

        const routeBox = (r: RouteData) => {
          const b = r.box;
          const x = Math.min(b.x, studio[0]);
          const y = Math.min(b.y, studio[1]);
          return fit(
            {
              x,
              y,
              width: Math.max(b.x + b.width, studio[0]) - x,
              height: Math.max(b.y + b.height, studio[1]) - y,
            },
            150
          );
        };

        const setVB = (v: number[]) => {
          if (!svg) return;
          vb = v;
          svg.setAttribute('viewBox', v.map((n) => n.toFixed(1)).join(' '));
          svg.style.setProperty('--k', (v[2] / (map.clientWidth || 1)).toFixed(3));
        };

        const camera = (v: number[], dur: number) => {
          vbTween?.kill();
          if (!motion || !vb || !dur) {
            setVB(v);
            return;
          }
          const o = { x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
          vbTween = gsap.to(o, {
            x: v[0],
            y: v[1],
            w: v[2],
            h: v[3],
            duration: dur,
            ease: 'sonder',
            onUpdate: () => setVB([o.x, o.y, o.w, o.h]),
          });
        };

        if (svg) {
          studio = (svg.getAttribute('data-studio') || '0 0').split(' ').map(Number);
          chips.forEach((c) => {
            const k = c.dataset.value!;
            const p = svg.querySelector<SVGPathElement>(`#route-${k}`);
            if (!p) return;
            const L = p.getTotalLength();
            routes[k] = {
              p,
              L,
              box: p.getBBox(),
              m: Number(p.dataset.m || 0),
              stop: svg.querySelector<SVGElement>(`[data-stop="${k}"]`),
            };
            p.style.strokeDasharray = String(L);
            p.style.strokeDashoffset = String(L);
            const btn = c.querySelector<HTMLElement>('.clickable_btn, .clickable_link');
            btn?.setAttribute('aria-pressed', 'false');
          });
          if (routes.putney) setVB(homeBox());
          visual.setAttribute('data-view', 'map');
          photo.setAttribute('aria-hidden', 'true');
        } else {
          map.style.display = 'none';
          if (viewWrap) viewWrap.style.display = 'none';
        }

        // Intro sequence
        if (!motion) map.classList.add('is-ready');
        if (motion && !html.classList.contains('shop-go')) {
          const h1 = root.querySelector<HTMLElement>('[data-shop-title]');
          split = h1 ? SplitText.create(h1, { type: 'chars', mask: 'chars' }) : null;
          const rise = root.querySelectorAll('[data-shop-rise]');
          const rows = root.querySelectorAll('[data-shop-row], .shop_meta');
          const list = root.querySelector('.shop_list');

          gsap.set(visual, { clipPath: 'inset(100% 0% 0% 0% round 12px)' });
          gsap.set(split ? split.chars : h1, { yPercent: 110 });
          gsap.set(rise, { autoAlpha: 0, y: 20 });
          gsap.set(rows, { autoAlpha: 0, y: 14, '--line': '0%' });
          if (list) gsap.set(list, { '--top': '0%' });

          let base: Element | null = null;
          let dot: Element | null = null;
          let ring: Element | null = null;
          let pinLabel: Element | null = null;
          let stops: NodeListOf<Element> | null = null;
          const chrome = root.querySelectorAll('.shop_view');
          const attr = root.querySelector('.shop_map_attr');

          if (svg) {
            base = svg.querySelector('.map_base');
            dot = svg.querySelector('.map_pin_dot');
            ring = svg.querySelector('.map_pin_ring');
            pinLabel = svg.querySelector('.map_pin text');
            stops = svg.querySelectorAll('.map_stop');
            gsap.set(base, { autoAlpha: 0, scale: 1.035, svgOrigin: studio.join(' ') });
            gsap.set(dot, { scale: 0, svgOrigin: studio.join(' ') });
            gsap.set([ring, pinLabel], { autoAlpha: 0 });
            gsap.set(stops, { autoAlpha: 0 });
            gsap.set(chrome, { autoAlpha: 0, y: 10 });
            if (attr) gsap.set(attr, { autoAlpha: 0 });
          }

          html.classList.add('shop-go');
          introTl = gsap.timeline({
            delay: 0.25,
            onComplete: () => {
              split?.revert();
              split = null;
            },
          });
          introTl
            .to(split ? split.chars : h1, { yPercent: 0, duration: 1.4, ease: 'sonder', stagger: 0.045 }, 0)
            .to(visual, { clipPath: 'inset(0% 0% 0% 0% round 12px)', duration: 1.7, ease: 'sonder', clearProps: 'clipPath' }, 0.3)
            .to(rise, { autoAlpha: 1, y: 0, duration: 1.3, ease: 'sonder', stagger: 0.14 }, 0.7);
          if (list) introTl.to(list, { '--top': '100%', duration: 1.6, ease: 'sonder' }, 1.5);
          introTl.to(rows, { autoAlpha: 1, y: 0, '--line': '100%', duration: 1.3, ease: 'sonder', stagger: 0.16 }, 1.7);

          if (svg && base && dot && pinLabel && ring && stops) {
            introTl
              .to(base, { scale: 1, duration: 2.2, ease: 'sonder' }, 0.8)
              .to(base, { autoAlpha: 1, duration: 1.4, ease: 'none' }, 0.8)
              .to(dot, { scale: 1, duration: 1.1, ease: 'sonder' }, 1.8)
              .to(pinLabel, { autoAlpha: 1, duration: 0.9, ease: 'none' }, 2.1)
              .to(ring, { autoAlpha: 1, duration: 0.6, ease: 'none', onComplete: () => map.classList.add('is-ready') }, 2.4)
              .to(stops, { autoAlpha: 1, duration: 0.9, ease: 'none', stagger: 0.18, clearProps: 'opacity,visibility' }, 2.3)
              .to(chrome, { autoAlpha: 1, y: 0, duration: 1.1, ease: 'sonder', stagger: 0.12, clearProps: 'transform' }, 2.7);
            if (attr) introTl.to(attr, { autoAlpha: 0.55, duration: 1, ease: 'none', clearProps: 'opacity,visibility' }, 2.9);
          }
        } else {
          map.classList.add('is-ready');
        }

        if (motion) {
          mm = gsap.matchMedia();
          mm.add('(min-width: 992px), (orientation: landscape) and (min-width: 768px)', () => {
            gsap.set(img, { scale: 1.08 });
            gsap.fromTo(
              img,
              { yPercent: -3 },
              {
                yPercent: 3,
                ease: 'none',
                immediateRender: false,
                scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true },
              }
            );
            return () => gsap.set(img, { clearProps: 'transform' });
          });
        }
        html.classList.add('shop-go');

        if (!svg) return;

        // Map / Shopfront switcher
        const viewBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-view]'));
        const setView = (v: string) => {
          if (visual.getAttribute('data-view') === v) return;
          visual.setAttribute('data-view', v);
          viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
          photo.setAttribute('aria-hidden', String(v === 'map'));
          if (!motion) return;
          if (v === 'photo') {
            gsap.fromTo(photo, { clipPath: 'inset(0% 0% 0% 100%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'sonder', clearProps: 'clipPath' });
          } else {
            gsap.fromTo(photo, { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 100%)', duration: 0.7, ease: 'exit', clearProps: 'clipPath' });
          }
        };
        viewBtns.forEach((b) => {
          const fn = () => setView(b.dataset.view || 'map');
          b.addEventListener('click', fn);
          cleanups.push(() => b.removeEventListener('click', fn));
        });

        // Walking routes
        const showRoute = (key: string | null) => {
          const prev = active ? routes[active] : null;
          const next = key ? routes[key] : null;
          if (prev) {
            prev.stop?.classList.remove('is-on');
            if (!motion) {
              prev.p.style.opacity = '0';
              prev.p.style.strokeDashoffset = String(prev.L);
            } else {
              gsap.to(prev.p, {
                strokeDashoffset: -prev.L,
                duration: 0.5,
                ease: 'exit',
                onComplete: () => {
                  gsap.set(prev.p, { opacity: 0, strokeDashoffset: prev.L });
                },
              });
            }
          }
          active = key;
          chips.forEach((c) => {
            const btn = c.querySelector('.clickable_btn, .clickable_link');
            btn?.setAttribute('aria-pressed', String(c.dataset.value === key));
          });
          svg.classList.toggle('has-route', Boolean(next));
          if (!next) {
            camera(homeBox(), 1.1);
            if (note) note.textContent = '';
            if (motion && needle) gsap.set(needle, { opacity: 0 });
            return;
          }
          setView('map');
          camera(routeBox(next), 1.2);
          next.stop?.classList.add('is-on');
          const stopName = (next.stop?.textContent || '').replace(' ⊖', '').trim();
          const dist = next.m >= 1000 ? `${(next.m / 1000).toFixed(1)} km` : `${next.m} m`;
          const min = Math.max(1, Math.round(next.m / 80));
          const tpl = root.getAttribute('data-shop-note') || '{stop} → Sonder · {dist} · {min} min walk';
          if (note) {
            note.textContent = tpl
              .replace('{stop}', stopName)
              .replace('{dist}', dist)
              .replace('{min}', String(min));
          }
          if (!motion) {
            next.p.style.opacity = '1';
            next.p.style.strokeDashoffset = '0';
            return;
          }
          const o = { t: 0 };
          gsap.set(next.p, { opacity: 1, strokeDashoffset: next.L });
          if (needle) {
            const p0 = next.p.getPointAtLength(0);
            gsap.set(needle, { opacity: 1, attr: { cx: p0.x, cy: p0.y } });
          }
          gsap.to(o, {
            t: 1,
            duration: 1.1 + next.L / 900,
            ease: 'sonder',
            delay: 0.4,
            onUpdate: () => {
              next.p.style.strokeDashoffset = String(next.L * (1 - o.t));
              if (needle) {
                const pt = next.p.getPointAtLength(next.L * o.t);
                needle.setAttribute('cx', String(pt.x));
                needle.setAttribute('cy', String(pt.y));
              }
            },
            onComplete: () => {
              if (needle) gsap.to(needle, { opacity: 0, duration: 0.4, ease: 'none' });
            },
          });
        };

        chips.forEach((c) => {
          const btn = c.querySelector<HTMLElement>('.clickable_btn, .clickable_link');
          if (!btn) return;
          const fn = (e: Event) => {
            e.preventDefault();
            const val = c.dataset.value || null;
            showRoute(active === val ? null : val);
            const r = visual.getBoundingClientRect();
            if (r.top < 70 || r.bottom > window.innerHeight) {
              visual.scrollIntoView({ behavior: motion ? 'smooth' : 'auto', block: 'center' });
            }
          };
          btn.addEventListener('click', fn);
          cleanups.push(() => btn.removeEventListener('click', fn));
        });

        const io = new IntersectionObserver((e) => {
          map.classList.toggle('is-live', Boolean(e[0]?.isIntersecting));
        });
        io.observe(map);

        let rz = 0;
        const onResize = () => {
          cancelAnimationFrame(rz);
          rz = requestAnimationFrame(() => {
            vbTween?.kill();
            if (routes.putney) {
              setVB(active && routes[active] ? routeBox(routes[active]) : homeBox());
            }
          });
        };
        window.addEventListener('resize', onResize);
        cleanups.push(() => {
          cancelAnimationFrame(rz);
          io.disconnect();
          window.removeEventListener('resize', onResize);
        });
      })
      .catch(() => {
        html.classList.add('shop-go');
      });

    return () => {
      cancelled = true;
      window.clearTimeout(failsafe);
      html.classList.remove('shop-go');
      vbTween?.kill();
      introTl?.kill();
      split?.revert();
      mm?.revert();
      cleanups.forEach((fn) => fn());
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
    <div>
      <section
        ref={rootRef}
        data-shop-note="{stop} → Sonder · {dist} · {min} min walk"
        data-shop=""
        className="shop_wrap u-section"
      >
        <div className="u-container">
          <div className="shop_layout">
            <div className="shop_head">
              <h1 data-shop-title="" className="shop_title u-text-style-display2">
                Come find us
              </h1>
              <p data-shop-rise="" className="shop_intro u-text-style-main">
                We&apos;re tucked away on Fulham High Street, in a space that feels more like a
                friend&apos;s living room than a tattoo studio. No buzzing neon signs, no intimidation —
                just good coffee, great conversation, and the kind of work you&apos;ll want to show
                everyone.
              </p>
              <p
                data-shop-status=""
                data-shop-rise=""
                className={`shop_status u-text-style-label2 ${
                  studioStatus.open ? 'is-open' : 'is-closed'
                }`}
              >
                <span className="shop_status_dot" aria-hidden="true" />
                <span data-t="">{studioStatus.text}</span>
              </p>

              <div data-shop-rise="" className="shop_address_wrap">
                <address data-copy-label="Sonder Tattoo, {address}" className="shop_address u-text-style-h5">
                  43 Fulham High Street
                  <br />
                  London SW6 3JJ
                </address>
                <div className="shop_actions u-button-wrapper">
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
                        <a
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Get directions in Google Maps (opens in a new tab)"
                          href="https://www.google.com/maps/dir/?api=1&destination=Sonder+Tattoo,+43+Fulham+High+Street,+London+SW6+3JJ"
                          className="clickable_link w-variant-b793638f-e9bb-2cea-c2d9-27bf5a1f754a w-inline-block"
                        />
                      </div>
                      <div className="button_small_line w-variant-522ff0c9-995b-a785-9dc8-5aa3b9ca42fc" />
                      <div className="button_small_text u-text-style-label2">Get directions</div>
                      <div className="button_small_icon">{arrowIcons}</div>
                    </div>
                  </div>

                  <div>
                    <div data-trigger="hover focus" data-state="external" className="button_link_wrap">
                      <div
                        data-wf--clickable--variant="focus-ring-outside"
                        className="clickable_wrap u-cover-absolute"
                      >
                        <button type="button" aria-label="Copy address" className="clickable_btn" />
                      </div>
                      <div aria-hidden="true" className="button_link_label">
                        <div className="button_link_swap">
                          <div className="button_link_stack">
                            <div className="button_link_face">Copy address</div>
                            <div className="button_link_face">Copied</div>
                          </div>
                        </div>
                        <div className="button_link_rest" />
                        <div className="button_link_line" />
                      </div>
                      <div className="button_link_icon">{arrowIcons}</div>
                    </div>
                  </div>

                  <span role="status" data-shop-copy-status="Address copied" className="u-sr-only" />
                </div>
              </div>
            </div>

            <div data-shop-visual="" className="shop_visual">
              <figure data-shop-photo="" className="shop_photo">
                <img
                  className="shop_photo_img"
                  src="/assets/images/6a3e655876b34f3e61e8374d_sonder_tattoo_shop.avif"
                  alt="Sonder's shopfront on Fulham High Street: deep green panelling, gold lettering and plants in the windows, a black side door on the right."
                  sizes="100vw"
                  loading="lazy"
                  fetchPriority="high"
                />
              </figure>
              <div className="w-embed">
                <div
                  className="shop_map"
                  data-shop-map=""
                  data-src="/assets/icons/6ae63e70d2740562ba54529c_sonder-shop-map.svg"
                >
                  <div className="shop_map_note">
                    <span className="u-text-style-label2" data-map-note="" aria-live="polite" />
                  </div>
                  <span className="shop_map_attr">© OpenStreetMap</span>
                </div>
                <div className="shop_view u-text-style-label2" role="group" aria-label="Show">
                  <button type="button" data-view="map" aria-pressed="true">
                    Map
                  </button>
                  <button type="button" data-view="photo" aria-pressed="false">
                    Shopfront
                  </button>
                </div>
              </div>
            </div>

            <div className="shop_details">
              <ul role="list" className="shop_list">
                <li data-shop-row="" className="shop_row">
                  <h2 className="shop_row_label u-text-style-label2">By Tube</h2>
                  <div>
                    <p className="shop_row_text u-text-style-main">
                      Putney Bridge (District line) is a 4-minute walk. Parsons Green is about 14
                      minutes on foot.
                    </p>
                    <div className="shop_chips">
                      <div>
                        <div data-value="putney" data-trigger="hover focus" data-state="pressed" className="button_pill_wrap">
                          <div data-wf--clickable--variant="focus-ring-inside" className="clickable_wrap u-cover-absolute">
                            <button
                              type="button"
                              aria-label="Show walking route from Putney Bridge station"
                              className="clickable_btn w-variant-b793638f-e9bb-2cea-c2d9-27bf5a1f754a"
                            />
                          </div>
                          <div className="button_pill_line" />
                          <div className="button_pill_dot" />
                          <div aria-hidden="true" className="button_pill_text">
                            Putney Bridge
                          </div>
                          <div aria-hidden="true" className="button_pill_meta">
                            4 min
                          </div>
                        </div>
                      </div>

                      <div>
                        <div data-value="parsons" data-trigger="hover focus" data-state="pressed" className="button_pill_wrap">
                          <div data-wf--clickable--variant="focus-ring-inside" className="clickable_wrap u-cover-absolute">
                            <button
                              type="button"
                              aria-label="Show walking route from Parsons Green station"
                              className="clickable_btn w-variant-b793638f-e9bb-2cea-c2d9-27bf5a1f754a"
                            />
                          </div>
                          <div className="button_pill_line" />
                          <div className="button_pill_dot" />
                          <div aria-hidden="true" className="button_pill_text">
                            Parsons Green
                          </div>
                          <div aria-hidden="true" className="button_pill_meta">
                            14 min
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>

                <li data-shop-row="" className="shop_row">
                  <h2 className="shop_row_label u-text-style-label2">By Bus</h2>
                  <div>
                    <p className="shop_row_text u-text-style-main">
                      Routes 14, 414 and 424 all stop within a couple of minutes of the studio.
                    </p>
                    <div className="shop_chips">
                      <div>
                        <div data-value="bus" data-trigger="hover focus" data-state="pressed" className="button_pill_wrap">
                          <div data-wf--clickable--variant="focus-ring-inside" className="clickable_wrap u-cover-absolute">
                            <button
                              type="button"
                              aria-label="Show walking route from the Fulham High Street bus stop"
                              className="clickable_btn w-variant-b793638f-e9bb-2cea-c2d9-27bf5a1f754a"
                            />
                          </div>
                          <div className="button_pill_line" />
                          <div className="button_pill_dot" />
                          <div aria-hidden="true" className="button_pill_text">
                            Fulham High St stop
                          </div>
                          <div aria-hidden="true" className="button_pill_meta">
                            1 min
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>

                <li data-shop-row="" className="shop_row">
                  <h2 className="shop_row_label u-text-style-label2">By Car</h2>
                  <div>
                    <p className="shop_row_text u-text-style-main">
                      Street parking is available on the surrounding roads.
                    </p>
                  </div>
                </li>
              </ul>

              <div className="shop_meta u-text-style-label2">
                <span>Mon–Sat 11:00–18:00</span>
                <div>
                  <div data-trigger="hover focus" data-state="external" className="button_link_wrap">
                    <div data-wf--clickable--variant="focus-ring-outside" className="clickable_wrap u-cover-absolute">
                      <a
                        aria-label="Call the studio on 020 3342 2146"
                        href="tel:+442033422146"
                        className="clickable_link w-inline-block"
                      />
                    </div>
                    <div aria-hidden="true" className="button_link_label">
                      <div className="button_link_swap">
                        <div className="button_link_stack">
                          <div className="button_link_face">020 3342 2146</div>
                          <div className="button_link_face">020 3342 2146</div>
                        </div>
                      </div>
                      <div className="button_link_rest" />
                      <div className="button_link_line" />
                    </div>
                  </div>
                </div>

                <div>
                  <div data-trigger="hover focus" data-state="external" className="button_link_wrap">
                    <div data-wf--clickable--variant="focus-ring-outside" className="clickable_wrap u-cover-absolute">
                      <a
                        aria-label="Email hello@sondertattoo.com"
                        href="mailto:hello@sondertattoo.com"
                        className="clickable_link w-inline-block"
                      />
                    </div>
                    <div aria-hidden="true" className="button_link_label">
                      <div className="button_link_swap">
                        <div className="button_link_stack">
                          <div className="button_link_face">hello@sondertattoo.com</div>
                          <div className="button_link_face">hello@sondertattoo.com</div>
                        </div>
                      </div>
                      <div className="button_link_rest" />
                      <div className="button_link_line" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
