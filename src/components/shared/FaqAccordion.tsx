import React, { useEffect, useRef, useId } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsapSetup';
import { STUDIO_FAQS } from '../../data/studio';
import type { FaqItem } from '../../types/cms';

interface FaqAccordionProps {
  faqs?: FaqItem[];
  extraTitleClassName?: string;
}

export const FaqAccordion: React.FC<FaqAccordionProps> = ({
  faqs = STUDIO_FAQS,
  extraTitleClassName = '',
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const cards = Array.from(wrap.querySelectorAll<HTMLElement>('.accordion_component'));
    let previousIndex: number | null = null;
    const closeFunctions: Array<() => void> = [];
    const timelines: gsap.core.Timeline[] = [];
    const cleanups: Array<() => void> = [];

    cards.forEach((card, cardIndex) => {
      const button = card.querySelector<HTMLButtonElement>('.accordion_toggle_button');
      const content = card.querySelector<HTMLElement>('.accordion_content_wrap');
      if (!button || !content) return;

      content.style.display = 'none';
      const refresh = () => {
        tl.invalidate();
        ScrollTrigger.refresh();
      };

      const tl = gsap.timeline({
        paused: true,
        defaults: { duration: 0.3, ease: 'ink' },
        onComplete: refresh,
        onReverseComplete: refresh,
      });
      tl.set(content, { display: 'block' });
      tl.fromTo(content, { height: 0 }, { height: 'auto' });
      timelines.push(tl);

      const closeAccordion = () => {
        if (card.classList.contains('is-active')) {
          card.classList.remove('is-active');
          tl.reverse();
          button.setAttribute('aria-expanded', 'false');
        }
      };
      closeFunctions[cardIndex] = closeAccordion;

      const openAccordion = () => {
        if (previousIndex !== null && previousIndex !== cardIndex) {
          closeFunctions[previousIndex]?.();
        }
        previousIndex = cardIndex;
        button.setAttribute('aria-expanded', 'true');
        card.classList.add('is-active');
        tl.play();
      };

      const onClick = () => {
        if (card.classList.contains('is-active')) {
          closeAccordion();
          previousIndex = null;
        } else {
          openAccordion();
        }
      };

      button.addEventListener('click', onClick);
      cleanups.push(() => button.removeEventListener('click', onClick));
    });

    return () => {
      cleanups.forEach((fn) => fn());
      timelines.forEach((t) => t.kill());
    };
  }, [faqs]);

  return (
    <section className="u-section u-padding-top-large">
      <div className="u-container">
        <div data-wf--grid--settings-variant="default" data-number="12" className="u-grid-wrapper">
          <div
            data-large-columns="1"
            data-medium-columns="1"
            data-small-columns="0"
            data-xsmall-columns="0"
            className="u-grid"
          >
            <div
              data-number="20"
              data-wf--typography-heading--variant="display1"
              className={`u-heading w-variant-41c609dc-9c80-9eef-75df-03bf0eea00b4 w-richtext u-text-transform-italic${
                extraTitleClassName ? ` ${extraTitleClassName}` : ''
              }`}
            >
              <h2>Got a question?</h2>
            </div>

            <div
              ref={wrapRef}
              data-preview="true"
              data-open-by-default="0"
              className="accordion_wrap u-align-self-end"
            >
              <div className="accordion_list">
                {faqs.map((faq, idx) => {
                  const btnId = `accordion_button_${uid}_${idx}`;
                  const panelId = `accordion_content_${uid}_${idx}`;
                  return (
                    <div key={faq.question} className="accordion_component">
                      <h3 className="accordion_toggle_title">
                        <button
                          id={btnId}
                          type="button"
                          aria-expanded="false"
                          aria-controls={panelId}
                          className="accordion_toggle_button"
                        >
                          <span className="accordion_toggle_text u-text-style-h4">{faq.question}</span>
                          <span className="accordion_toggle_icon">
                            <div aria-hidden="true" data-wf--icon--variant="full" className="u-icon w-embed">
                              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path
                                  d="M10 0C10.5021 0 10.9091 0.407018 10.9091 0.909091V9.0909H19.0909C19.593 9.0909 20 9.49793 20 9.99999C20 10.5021 19.593 10.9091 19.0909 10.9091H10.9091V19.0909C10.9091 19.593 10.5021 20 10 20C9.49794 20 9.09091 19.593 9.09091 19.0909V10.9091H0.909091C0.407018 10.9091 0 10.5021 0 9.99999C0 9.49793 0.407018 9.0909 0.909091 9.0909H9.09091V0.909091C9.09091 0.407018 9.49794 0 10 0Z"
                                  fill="#355342"
                                />
                              </svg>
                            </div>
                          </span>
                        </button>
                      </h3>
                      <div id={panelId} aria-labelledby={btnId} className="accordion_content_wrap">
                        <div className="accordion_content_padding">
                          <div
                            data-number="60"
                            data-wf--typography-paragraph--variant="inherit"
                            className="u-text u-rich-text w-richtext"
                            dangerouslySetInnerHTML={{ __html: faq.answerHtml }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
