import { useEffect, RefObject } from 'react';
import { gsap, ScrollTrigger, SplitText } from '../lib/gsapSetup';
import { DRAW_UNDERLINE_SVGS } from '../data/svgs';

let sharedUnderlineIndex: number | null = null;

export function attachDrawUnderlineListeners(root: ParentNode): () => void {
  const cleanups: Array<() => void> = [];

  root.querySelectorAll<HTMLElement>('[data-draw-line]').forEach((container) => {
    const box = container.querySelector<HTMLElement>('[data-draw-line-box]');
    if (!box) return;

    let enterTween: gsap.core.Tween | null = null;
    let leaveTween: gsap.core.Tween | null = null;

    const onEnter = () => {
      if (enterTween && enterTween.isActive()) return;
      if (leaveTween && leaveTween.isActive()) leaveTween.kill();

      if (sharedUnderlineIndex === null) {
        sharedUnderlineIndex = Math.floor(Math.random() * DRAW_UNDERLINE_SVGS.length);
      }

      box.innerHTML = DRAW_UNDERLINE_SVGS[sharedUnderlineIndex];
      const svg = box.querySelector('svg');
      if (svg) {
        svg.setAttribute('preserveAspectRatio', 'none');
        svg.querySelectorAll('path').forEach((p) => p.setAttribute('stroke', 'currentColor'));
        const path = svg.querySelector('path');
        if (path) {
          gsap.set(path, { drawSVG: '0%' });
          enterTween = gsap.to(path, {
            duration: 0.5,
            drawSVG: '100%',
            ease: 'ink',
            onComplete: () => {
              enterTween = null;
            },
          });
        }
      }
      sharedUnderlineIndex = (sharedUnderlineIndex + 1) % DRAW_UNDERLINE_SVGS.length;
    };

    const onLeave = () => {
      const path = box.querySelector('path');
      if (!path) return;
      const playOut = () => {
        if (leaveTween && leaveTween.isActive()) return;
        leaveTween = gsap.to(path, {
          duration: 0.5,
          drawSVG: '100% 100%',
          ease: 'ink',
          onComplete: () => {
            leaveTween = null;
            box.innerHTML = '';
          },
        });
      };
      if (enterTween && enterTween.isActive()) {
        enterTween.eventCallback('onComplete', playOut);
      } else {
        playOut();
      }
    };

    container.addEventListener('mouseenter', onEnter);
    container.addEventListener('mouseleave', onLeave);
    cleanups.push(() => {
      container.removeEventListener('mouseenter', onEnter);
      container.removeEventListener('mouseleave', onLeave);
      enterTween?.kill();
      leaveTween?.kill();
    });
  });

  return () => cleanups.forEach((fn) => fn());
}

export function useDrawUnderline(scopeRef: RefObject<HTMLElement | null>, dep?: unknown) {
  useEffect(() => {
    if (!scopeRef.current) return;
    return attachDrawUnderlineListeners(scopeRef.current);
  }, [scopeRef, dep]);
}

function applyHighlightEmphasis(words: Element[], phrase: string) {
  const norm = (s: string) => s.replace(/[^a-z0-9]+/gi, '').toLowerCase();
  const target = norm(phrase);
  if (!target) return;
  for (let i = 0; i < words.length; i++) {
    let acc = '';
    for (let j = i; j < words.length; j++) {
      acc += norm(words[j].textContent || '');
      if (acc === target) {
        for (let k = i; k <= j; k++) {
          (words[k] as HTMLElement).style.fontStyle = 'italic';
        }
        return;
      }
      if (!target.startsWith(acc)) break;
    }
  }
}

export function usePageSlaterEffects(scopeRef: RefObject<HTMLElement | null>, key?: string) {
  useEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    const cleanups: Array<() => void> = [];
    const splits: SplitText[] = [];
    const mm = gsap.matchMedia();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. DrawSVG underlines inside page scope
    cleanups.push(attachDrawUnderlineListeners(scope));

    // 2. Highlight text (Slater 62156)
    scope.querySelectorAll<HTMLElement>('[data-highlight-text]').forEach((el) => {
      const attr = (name: string, fallback: string) => {
        const source = el.closest(`[${name}]`);
        const val = source ? source.getAttribute(name) : null;
        return val === null || val === '' ? fallback : val;
      };
      const num = (name: string, fallback: number) => {
        const raw = attr(name, String(fallback));
        const parsed = parseFloat(raw);
        return Number.isNaN(parsed) ? fallback : parsed;
      };

      const scrubRaw = attr('data-highlight-scrub', '');
      const scrub = scrubRaw === '' ? true : parseFloat(scrubRaw);
      const start = attr('data-highlight-scroll-start', 'top 90%');
      const end = attr('data-highlight-scroll-end', 'center 40%');
      const fade = num('data-highlight-fade', 0.2);
      const stagger = num('data-highlight-stagger', 0.1);
      const style = attr('data-highlight-style', 'fade');
      const emphasis = attr('data-highlight-emphasis', '');
      const ink = attr('data-highlight-ink', '#C9A9B1');
      const splitType = attr('data-highlight-split', 'chars');
      const easeRaw = attr('data-highlight-ease', 'linear');
      const ease = easeRaw === 'osmo' ? 'sonder' : easeRaw;
      const duration = num('data-highlight-duration', 0.5);
      const shift = num('data-highlight-shift', 0);
      const blur = window.innerWidth < 992 ? 0 : num('data-highlight-blur', 0);

      if (reduce) return;

      const sp = new SplitText(el, {
        type: 'words, chars',
        autoSplit: true,
        onSplit: (self) =>
          gsap.context(() => {
            if (emphasis) applyHighlightEmphasis(self.words, emphasis);
            const targets = splitType === 'words' ? self.words : self.chars;
            const vars: gsap.TweenVars = { stagger, duration, ease };
            if (style === 'mask') {
              gsap.set(targets, { clipPath: 'inset(0 0 0% 0)' });
              vars.clipPath = 'inset(0 0 104% 0)';
            } else {
              vars.autoAlpha = fade;
            }
            if (style === 'ink') vars.color = ink;
            if (shift) vars.y = shift;
            if (blur) vars.filter = `blur(${blur}px)`;

            gsap
              .timeline({
                scrollTrigger: { scrub, trigger: el, start, end },
              })
              .from(targets, vars);
          }, scope),
      });
      splits.push(sp);
    });

    // 3. Marquee Scroll Direction (Slater 62154)
    const marqueeCtx = gsap.context(() => {
      scope.querySelectorAll<HTMLElement>('[data-marquee-scroll-direction-target]').forEach((marquee) => {
        const collection = marquee.querySelector<HTMLElement>('[data-marquee-collection-target]');
        const scroller = marquee.querySelector<HTMLElement>('[data-marquee-scroll-target]');
        if (!collection || !scroller) return;

        // Remove any previously cloned collections before re-initializing
        Array.from(scroller.querySelectorAll('[data-marquee-clone="true"]')).forEach((c) => c.remove());

        const speed = parseFloat(marquee.dataset.marqueeSpeed || '0') || 0;
        const dir = marquee.dataset.marqueeDirection === 'right' ? 1 : -1;
        const dupes = parseInt(marquee.dataset.marqueeDuplicate || '0', 10) || 0;
        const scrollSpeed = parseFloat(marquee.dataset.marqueeScrollSpeed || '0') || 0;
        const mult = window.innerWidth < 479 ? 0.25 : window.innerWidth < 991 ? 0.5 : 1;
        const duration = speed * (collection.offsetWidth / Math.max(window.innerWidth, 1)) * mult;

        scroller.style.marginLeft = `${scrollSpeed * -1}%`;
        scroller.style.width = `${scrollSpeed * 2 + 100}%`;

        if (dupes > 0) {
          const frag = document.createDocumentFragment();
          for (let i = 0; i < dupes; i++) {
            const clone = collection.cloneNode(true) as HTMLElement;
            clone.setAttribute('aria-hidden', 'true');
            clone.setAttribute('inert', '');
            clone.setAttribute('data-marquee-clone', 'true');
            frag.appendChild(clone);
          }
          scroller.appendChild(frag);
        }

        if (reduce || !(duration > 0)) {
          marquee.setAttribute('data-marquee-status', 'static');
          return;
        }

        const items = marquee.querySelectorAll('[data-marquee-collection-target]');
        const loop = gsap
          .to(items, { xPercent: -100, repeat: -1, duration, ease: 'linear' })
          .totalProgress(0.5);
        gsap.set(items, { xPercent: dir === 1 ? 100 : -100 });
        loop.timeScale(dir);
        loop.pause();
        marquee.setAttribute('data-marquee-status', 'normal');

        ScrollTrigger.create({
          trigger: marquee,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
          onUpdate: (self) => {
            const forward = self.direction === 1;
            loop.timeScale(forward ? -dir : dir);
            marquee.setAttribute('data-marquee-status', forward ? 'normal' : 'inverted');
          },
        });

        const from = dir === -1 ? scrollSpeed : -scrollSpeed;
        gsap
          .timeline({
            scrollTrigger: {
              trigger: marquee,
              start: '0% 100%',
              end: '100% 0%',
              scrub: 0,
            },
          })
          .fromTo(scroller, { x: `${from}vw` }, { x: `${-from}vw`, ease: 'none' });
      });
    }, scope);

    // 4. Global Parallax (Slater 62636) & Global Reveal (Slater 64769)
    mm.add(
      {
        isMobile: '(max-width:479px)',
        isMobileLandscape: '(max-width:767px)',
        isTablet: '(max-width:991px)',
        isDesktop: '(min-width:992px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { isMobile, isMobileLandscape, isTablet, reduceMotion } = context.conditions || {};
        if (reduceMotion) return;

        const ctx = gsap.context(() => {
          // Parallax
          scope.querySelectorAll<HTMLElement>('[data-parallax="trigger"]').forEach((trigger) => {
            const disable = trigger.getAttribute('data-parallax-disable');
            if (
              (disable === 'mobile' && isMobile) ||
              (disable === 'mobileLandscape' && isMobileLandscape) ||
              (disable === 'tablet' && isTablet)
            ) {
              return;
            }
            const target = trigger.querySelector<HTMLElement>('[data-parallax="target"]') || trigger;
            const direction = trigger.getAttribute('data-parallax-direction') || 'vertical';
            const prop = direction === 'horizontal' ? 'xPercent' : 'yPercent';
            const scrubAttr = trigger.getAttribute('data-parallax-scrub');
            const scrub = scrubAttr ? parseFloat(scrubAttr) : true;
            const startAttr = trigger.getAttribute('data-parallax-start');
            const startVal = startAttr !== null ? parseFloat(startAttr) : 20;
            const endAttr = trigger.getAttribute('data-parallax-end');
            const endVal = endAttr !== null ? parseFloat(endAttr) : -20;
            const scrollStartRaw = trigger.getAttribute('data-parallax-scroll-start') || 'top bottom';
            const scrollEndRaw = trigger.getAttribute('data-parallax-scroll-end') || 'bottom top';

            gsap.fromTo(
              target,
              { [prop]: startVal },
              {
                [prop]: endVal,
                ease: 'none',
                scrollTrigger: {
                  trigger,
                  start: `clamp(${scrollStartRaw})`,
                  end: `clamp(${scrollEndRaw})`,
                  scrub,
                },
              }
            );
          });

          // Reveal
          scope.querySelectorAll<HTMLElement>('[data-reveal="group"]').forEach((group) => {
            const disable = group.getAttribute('data-reveal-disable');
            if (
              (disable === 'mobile' && isMobile) ||
              (disable === 'mobileLandscape' && isMobileLandscape) ||
              (disable === 'tablet' && isTablet)
            ) {
              return;
            }
            const num = (name: string, fallback: number) => {
              const raw = group.getAttribute(name);
              return raw === null || raw === '' ? fallback : parseFloat(raw);
            };
            const str = (name: string, fallback: string) => {
              const raw = group.getAttribute(name);
              return raw === null || raw === '' ? fallback : raw;
            };
            const items = group.querySelectorAll<HTMLElement>('[data-reveal="item"]');
            const targets = items.length ? Array.from(items) : [group];
            const from: gsap.TweenVars = {
              autoAlpha: 0,
              y: num('data-reveal-y', 40),
              scale: num('data-reveal-scale', 1),
              ease: group.getAttribute('data-reveal-ease') || 'sonder',
              transformOrigin: '50% 50%',
            };

            const scrubRaw = group.getAttribute('data-reveal-scrub');
            if (scrubRaw === null) {
              gsap.from(targets, {
                ...from,
                duration: num('data-reveal-duration', 1),
                stagger: num('data-reveal-stagger', 0.08),
                scrollTrigger: {
                  trigger: group,
                  start: `clamp(${str('data-reveal-scroll-start', 'top 80%')})`,
                  once: true,
                },
              });
              return;
            }

            const scrub = scrubRaw === '' || scrubRaw === 'true' ? true : parseFloat(scrubRaw);
            const span = num('data-reveal-span', 0.55) * 100;
            const step = num('data-reveal-stagger', 0.08) * 100;

            targets.forEach((item, i) => {
              const startPct = 100 - i * step;
              const endPct = startPct - span;
              gsap.from(item, {
                ...from,
                duration: 1,
                scrollTrigger: {
                  trigger: item,
                  start: `clamp(top ${startPct}%)`,
                  end: `clamp(top ${endPct}%)`,
                  scrub,
                  invalidateOnRefresh: true,
                },
              });
            });
          });
        }, scope);

        return () => ctx.revert();
      }
    );

    // 5. Fit text to width (Slater 62350)
    const fitElements = Array.from(scope.querySelectorAll<HTMLElement>('[data-fit-width]'));
    if (fitElements.length) {
      const groups = new Map<HTMLElement, HTMLElement[]>();
      fitElements.forEach((el) => {
        const parent = el.parentElement;
        if (!parent) return;
        el.style.whiteSpace = 'nowrap';
        if (!groups.has(parent)) groups.set(parent, []);
        groups.get(parent)!.push(el);
      });

      const fit = (el: HTMLElement, available: number) => {
        if (available <= 0) return;
        let size = parseFloat(getComputedStyle(el).fontSize) || 16;
        for (let i = 0; i < 5; i++) {
          const width = el.getBoundingClientRect().width;
          if (width <= 0) break;
          const ratio = available / width;
          if (Math.abs(ratio - 1) < 0.002) break;
          size *= ratio;
          el.style.fontSize = `${size}px`;
        }
      };

      const refit = () => {
        groups.forEach((els, parent) => {
          const cs = getComputedStyle(parent);
          const available =
            parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          els.forEach((el) => fit(el, available));
        });
        window.Sonder?.refresh();
      };

      let frame: number | null = null;
      const schedule = () => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = null;
          refit();
        });
      };

      const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
      groups.forEach((_, parent) => ro?.observe(parent));
      window.addEventListener('resize', schedule);
      refit();
      document.fonts?.ready.then(refit);

      cleanups.push(() => {
        if (frame) cancelAnimationFrame(frame);
        ro?.disconnect();
        window.removeEventListener('resize', schedule);
        fitElements.forEach((el) => {
          el.style.whiteSpace = '';
          el.style.fontSize = '';
        });
      });
    }

    return () => {
      cleanups.forEach((fn) => fn());
      splits.forEach((sp) => sp.revert());
      marqueeCtx.revert();
      mm.revert();
    };
  }, [scopeRef, key]);
}
