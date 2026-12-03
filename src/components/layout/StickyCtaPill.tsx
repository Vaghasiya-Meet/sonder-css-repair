import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Routes where the sticky bottom CTA pill is rendered (mirrors exact Webflow templates)
const STICKY_CTA_ROUTES = (pathname: string) =>
  pathname === '/' ||
  pathname === '/tattoo-artists' ||
  pathname.startsWith('/tattoo-artists/') ||
  pathname === '/tattoo-styles' ||
  pathname.startsWith('/tattoo-styles/');

export const StickyCtaPill: React.FC = () => {
  const { pathname } = useLocation();
  const rootRef = useRef<HTMLDivElement>(null);
  const visible = STICKY_CTA_ROUTES(pathname);

  useEffect(() => {
    const root = rootRef.current;
    if (!visible || !root) return;

    interface BtnSlot {
      slot: HTMLElement;
      isGhost: boolean;
      textEl: HTMLElement;
      linkEl: HTMLAnchorElement | null;
      measure: HTMLElement;
      live: HTMLElement | null;
    }

    // Clean any leftover measurement spans from previous route mount
    root.querySelectorAll('.cta_measure').forEach((m) => m.remove());

    const btns: BtnSlot[] = Array.from(root.querySelectorAll<HTMLElement>('.cta_stack_item'))
      .map((slot): BtnSlot | null => {
        const textEl = slot.querySelector<HTMLElement>('.button_main_text');
        if (!textEl) return null;
        textEl.classList.add('cta_morph_text');
        const measure = document.createElement(textEl.tagName);
        measure.className = `${textEl.className} cta_measure`;
        measure.setAttribute('aria-hidden', 'true');
        textEl.parentNode?.appendChild(measure);
        return {
          slot,
          isGhost: slot.classList.contains('is-ghost'),
          textEl,
          linkEl: slot.querySelector<HTMLAnchorElement>('a.clickable_link') || slot.querySelector('a'),
          measure,
          live: null,
        };
      })
      .filter((b): b is BtnSlot => b !== null);

    if (!btns.length) return;

    const DEFAULT_STATE = {
      zone: 'default',
      label: 'Book a Session',
      href: '/tattoo-booking-form',
    };
    const LABEL_TPL = root.getAttribute('data-cta-label') || "View {name}'s Portfolio";
    const HREF_TPL = root.getAttribute('data-cta-href') || '/tattoo-artists/{slug}';

    const fill = (t: string, v: Record<string, string>) =>
      t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));

    const readSource = (card: Element, sel: string) => {
      const el = card.querySelector(sel);
      if (!el) return '';
      return ((el.lastElementChild || el).textContent || '').trim();
    };

    const widthFor = (b: BtnSlot, text: string) => {
      b.measure.textContent = text;
      return Math.ceil(b.measure.getBoundingClientRect().width);
    };

    const buildLine = (text: string, state: string, dir: number) => {
      const line = document.createElement('span');
      line.className = 'cta_roll';
      const chars = text.split('');
      const n = chars.length;
      const step = Math.min(24, 320 / Math.max(n, 1));
      chars.forEach((ch, i) => {
        if (ch === ' ') {
          line.appendChild(document.createTextNode(' '));
          return;
        }
        const outer = document.createElement('span');
        outer.className = `cta_roll_char ${state}`;
        outer.style.transitionDelay = `${Math.round((dir < 0 ? n - 1 - i : i) * step)}ms`;
        outer.style.setProperty('--char', String(Math.round(Math.abs(i - (n - 1) / 2) * 100) / 100));

        const win = document.createElement('span');
        win.className = 'cta_char_win';
        const stack = document.createElement('span');
        stack.className = 'cta_char_stack';
        const faceA = document.createElement('span');
        faceA.className = 'cta_char_face';
        faceA.textContent = ch;
        const faceB = document.createElement('span');
        faceB.className = 'cta_char_face is-alt';
        faceB.textContent = ch;

        stack.appendChild(faceA);
        stack.appendChild(faceB);
        win.appendChild(stack);
        outer.appendChild(win);
        line.appendChild(outer);
      });
      return line;
    };

    const setCharState = (line: HTMLElement, state: string) => {
      Array.from(line.children).forEach((el) => {
        el.className = `cta_roll_char ${state}`;
      });
    };

    const roll = (b: BtnSlot, state: typeof DEFAULT_STATE, animate: boolean, dir: number) => {
      if (b.linkEl) {
        b.linkEl.setAttribute('href', state.href);
        b.linkEl.setAttribute('aria-label', state.label);
      }
      b.textEl.style.width = `${widthFor(b, state.label)}px`;
      Array.from(b.textEl.children).forEach((n) => {
        if (n !== b.live && n.parentNode) n.parentNode.removeChild(n);
      });

      const from = dir < 0 ? 'is-above' : 'is-below';
      const to = dir < 0 ? 'is-below' : 'is-above';
      const out = b.live;
      const inc = buildLine(state.label, animate ? from : 'is-in', dir);
      b.textEl.appendChild(inc);
      b.live = inc;

      if (!animate) {
        if (out && out.parentNode) out.parentNode.removeChild(out);
        return;
      }
      void inc.offsetWidth;
      setCharState(inc, 'is-in');
      if (out) {
        setCharState(out, to);
        window.setTimeout(() => {
          if (out !== b.live && out.parentNode) out.parentNode.removeChild(out);
        }, 620);
      }
    };

    let current: typeof DEFAULT_STATE | null = null;
    const apply = (state: typeof DEFAULT_STATE, animate: boolean, dir: number) => {
      if (current && current.label === state.label && current.href === state.href) return;
      current = state;
      root.setAttribute('data-cta-zone', state.zone);
      const ghostActive = state.zone === 'artist';
      btns.forEach((b) => {
        const hidden = b.isGhost !== ghostActive;
        b.slot.setAttribute('aria-hidden', String(hidden));
        (b.slot as HTMLElement & { inert?: boolean }).inert = hidden;
        roll(b, state, animate, dir);
      });
    };

    btns.forEach((b) => {
      b.textEl.textContent = '';
    });
    apply(DEFAULT_STATE, false, 1);

    const getCards = () =>
      Array.from(document.querySelectorAll('.stacking-cards__item, [data-cta-card]')).filter(
        (c) => c.querySelector('.cta_source_slug') && !c.closest('.is-other')
      );

    const cardAt = (y: number) => {
      const cards = getCards();
      for (let i = cards.length - 1; i >= 0; i--) {
        const r = cards[i].getBoundingClientRect();
        if (r.top <= y && r.bottom >= y) return cards[i];
      }
      return null;
    };

    let lastY = -1;
    let dir = 1;
    let queued = false;

    const update = () => {
      queued = false;
      const y = window.scrollY || 0;
      if (lastY !== -1 && y !== lastY) dir = y > lastY ? 1 : -1;
      lastY = y;

      const box = btns[0].textEl.getBoundingClientRect();
      if (!box.height) return;
      const card = cardAt(box.top + box.height / 2);
      const v = card
        ? { name: readSource(card, '.cta_source_name'), slug: readSource(card, '.cta_source_slug') }
        : null;
      const label = card && (card.getAttribute('data-cta-card') || LABEL_TPL);
      const href = card && (card.getAttribute('data-cta-href') || HREF_TPL);

      apply(
        v && v.name && v.slug && label && href
          ? { zone: 'artist', label: fill(label, v), href: fill(href, v) }
          : DEFAULT_STATE,
        true,
        dir
      );
    };

    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    };

    const refit = () => {
      if (!current) return;
      btns.forEach((b) => {
        b.textEl.style.width = `${widthFor(b, current!.label)}px`;
      });
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', refit);
    document.fonts?.ready.then(refit);
    update();

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', refit);
      root.querySelectorAll('.cta_measure').forEach((m) => m.remove());
    };
  }, [pathname, visible]);

  if (!visible) return null;

  const circleIcon = (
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
  );

  return (
    <div
      ref={rootRef}
      data-cta-href="/tattoo-artists/{slug}"
      data-cta-label="View {name}'s Portfolio"
      className="cta_sticky"
    >
      <div className="cta_stack">
        <div className="cta_stack_item">
          <div
            data-wf--button-main--variant="primary"
            data-button=" "
            data-trigger="hover focus"
            className="button_main_wrap"
          >
            <div data-wf--clickable--variant="focus-ring-outside" className="clickable_wrap u-cover-absolute">
              <a
                id="book-session"
                aria-label="Book a Session"
                href="/tattoo-booking-form"
                className="clickable_link w-inline-block"
              />
            </div>
            <div className="button_main_inner">
              <div className="button_main_line" />
              <div className="button_main_element">
                {circleIcon}
                <div aria-hidden="true" className="button_main_text u-text-style-h5">
                  Book a Session
                </div>
                {circleIcon}
              </div>
            </div>
          </div>
        </div>

        <div className="cta_stack_item is-ghost">
          <div
            data-wf--button-main--variant="ghost"
            data-button=" "
            data-trigger="hover focus"
            className="button_main_wrap"
          >
            <div data-wf--clickable--variant="focus-ring-outside" className="clickable_wrap u-cover-absolute">
              <a
                id="book-session-ghost"
                aria-label="Book a Session"
                href="/tattoo-booking-form"
                className="clickable_link w-inline-block"
              />
            </div>
            <div className="button_main_inner w-variant-e85564cd-af30-a478-692b-71732aefb3ab">
              <div className="button_main_line" />
              <div className="button_main_element w-variant-e85564cd-af30-a478-692b-71732aefb3ab">
                {circleIcon}
                <div aria-hidden="true" className="button_main_text u-text-style-h5">
                  Book a Session
                </div>
                {circleIcon}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
