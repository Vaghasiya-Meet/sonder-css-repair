import React, { useState, useEffect, useRef } from 'react';
import { useLenisControl } from '../../providers/LenisProvider';

const STORAGE_KEY = 'sonder_cookie_consent_v2';

interface ConsentChoices {
  decided: boolean;
  analytics: boolean;
  marketing: boolean;
}

interface CookieConsentProps {
  alwaysShowBanner?: boolean;
  externalOpenSignal?: number;
}

export const CookieConsent: React.FC<CookieConsentProps> = ({
  alwaysShowBanner = false,
  externalOpenSignal = 0,
}) => {
  const { stop, start } = useLenisControl();
  const [choices, setChoices] = useState<ConsentChoices>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return { decided: false, analytics: true, marketing: false };
  });
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});
  const bannerRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (externalOpenSignal > 0) {
      setPrefsOpen(true);
    }
  }, [externalOpenSignal]);

  // Pause Lenis while preferences dialog is open
  useEffect(() => {
    if (prefsOpen) stop();
    else start();
    return () => start();
  }, [prefsOpen, stop, start]);

  const showBanner = alwaysShowBanner || !choices.decided;

  // Position banner beside or 8px above sticky CTA pill (mirrors Inline Script #15)
  useEffect(() => {
    const bn = bannerRef.current;
    const pill = pillRef.current;
    if (!bn || !showBanner) return;

    const place = () => {
      const ctaRoot = document.querySelector('.cta_sticky');
      let ctaRect: DOMRect | null = null;
      if (ctaRoot) {
        ctaRoot.querySelectorAll('.button_main_wrap, .cta_stack').forEach((e) => {
          if (ctaRect) return;
          const r = e.getBoundingClientRect();
          if (r.width && r.height && getComputedStyle(e).visibility !== 'hidden') ctaRect = r;
        });
      }
      let v = '';
      if (ctaRect) {
        const c = ctaRect as DOMRect;
        const r = (pill || bn).getBoundingClientRect();
        const stack = window.innerWidth <= 991 || (r.right + 12 > c.left && r.left < c.right + 12);
        v = `${Math.round(
          stack
            ? window.innerHeight - c.top + 8
            : Math.max(8, window.innerHeight - (c.top + c.bottom) / 2 - r.height / 2)
        )}px`;
      }
      if (bn.style.bottom !== v) bn.style.bottom = v;
    };

    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, { passive: true });
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place);
    };
  }, [showBanner]);

  const saveConsent = (next: ConsentChoices) => {
    setChoices(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setPrefsOpen(false);
  };

  const toggleAccordion = (key: string) => {
    setOpenAccordions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div fs-consent-element="internal-component" className="consent_components">
      <div className="consent_opt-in">
        {prefsOpen && (
          <div
            id="consent_prefs_opt-in"
            fs-consent-element="preferences"
            fs-consent-instance="opt-in"
            fs-consent-version="2"
            fs-consent-active="true"
            className="consent_opt-in_prefs"
            style={{ display: 'block' }}
          >
            <div id="consent_prefs_popup" className="consent_prefs_popup">
              <div className="consent_prefs_form-block w-form">
                <form
                  data-lenis-prevent=""
                  fs-consent-element="form"
                  className="consent_prefs_form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveConsent({ ...choices, decided: true });
                  }}
                >
                  <div className="consent_prefs_form-wrapper">
                    <div className="consent_prefs_header">
                      <h2 id="consent_prefs_heading" className="consent_prefs_heading u-text-style-h5">
                        Cookie settings
                      </h2>
                      <button
                        fs-consent-element="close"
                        type="button"
                        aria-label="Close preferences"
                        className="consent_prefs_close"
                        onClick={() => setPrefsOpen(false)}
                      >
                        <div className="consent_prefs_close-icon w-embed">
                          <svg
                            viewBox="0 0 20 20"
                            width="100%"
                            height="100%"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                            aria-hidden="true"
                          >
                            <path d="M5 5l10 10M15 5 5 15" />
                          </svg>
                        </div>
                      </button>
                    </div>
                    <p className="consent_prefs_intro u-text-style-small">
                      Choose what we can use. Change it any time under Cookie settings in the footer.{' '}
                      <a
                        href="/privacy-policy"
                        className="consent_prefs_intro_link"
                        onClick={() => setPrefsOpen(false)}
                      >
                        Privacy policy
                      </a>
                    </p>

                    <div fs-consent-element="internal-categories-wrapper" className="consent_prefs_list">
                      {/* Essential */}
                      <div fs-consent-category="essential" fs-consent-element="category" className="consent_prefs_item">
                        <div className="consent_prefs_option">
                          <div className="consent_checkbox_label u-text-style-main">Essential</div>
                          <div className="consent_prefs_label-active u-text-style-label2">Always on</div>
                        </div>
                        <p className="consent_prefs_description u-text-style-small">
                          Keeps the site and the booking form working.
                        </p>
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => toggleAccordion('essential')}
                          onKeyDown={(e) => e.key === 'Enter' && toggleAccordion('essential')}
                          className="consent_prefs_category-accordion"
                        >
                          <div className="consent_prefs_trigger_text">Who sets them</div>
                          <div className={`consent_prefs_icon w-embed${openAccordions.essential ? ' is-active' : ''}`}>
                            <svg
                              viewBox="0 0 12 12"
                              width="100%"
                              height="100%"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                              aria-hidden="true"
                            >
                              <path d="M6 1.5v9M1.5 6h9" />
                            </svg>
                          </div>
                        </div>
                        {openAccordions.essential && (
                          <div className="consent_prefs_category-content is-active">
                            <div className="consent_prefs_empty-state">
                              <p className="consent_prefs_empty-message">
                                Local session preference storage only.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Analytics */}
                      <div fs-consent-category="analytics" fs-consent-element="category" className="consent_prefs_item">
                        <div className="consent_prefs_option">
                          <div className="consent_checkbox_label u-text-style-main">Analytics</div>
                          <label className={`w-checkbox consent_prefs_checkbox-field${choices.analytics ? ' is-active' : ''}`}>
                            <input
                              type="checkbox"
                              name="analytics"
                              checked={choices.analytics}
                              onChange={(e) =>
                                setChoices((prev) => ({ ...prev, analytics: e.target.checked }))
                              }
                              className="w-checkbox-input consent_prefs_checkbox"
                            />
                            <span className="consent_prefs_checkbox-label w-form-label">Analytics</span>
                            <div className={`consent_prefs_checkbox-toggle${choices.analytics ? ' is-active' : ''}`} />
                          </label>
                        </div>
                        <p className="consent_prefs_description u-text-style-small">
                          Counts visits, so we can see what works.
                        </p>
                      </div>

                      {/* Marketing */}
                      <div fs-consent-category="marketing" fs-consent-element="category" className="consent_prefs_item">
                        <div className="consent_prefs_option">
                          <div className="consent_checkbox_label u-text-style-main">Marketing</div>
                          <label className={`w-checkbox consent_prefs_checkbox-field${choices.marketing ? ' is-active' : ''}`}>
                            <input
                              type="checkbox"
                              name="marketing"
                              checked={choices.marketing}
                              onChange={(e) =>
                                setChoices((prev) => ({ ...prev, marketing: e.target.checked }))
                              }
                              className="w-checkbox-input consent_prefs_checkbox"
                            />
                            <span className="consent_prefs_checkbox-label w-form-label">Marketing</span>
                            <div className={`consent_prefs_checkbox-toggle${choices.marketing ? ' is-active' : ''}`} />
                          </label>
                        </div>
                        <p className="consent_prefs_description u-text-style-small">
                          Shows our work to people who might like it on Instagram, Facebook and Google.
                        </p>
                      </div>
                    </div>

                    <div className="consent_prefs_buttons">
                      <button
                        type="button"
                        fs-consent-element="deny"
                        className="consent_button_reject"
                        onClick={() => saveConsent({ decided: true, analytics: false, marketing: false })}
                      >
                        <div className="consent_button_text">Reject all</div>
                      </button>
                      <button
                        type="button"
                        fs-consent-element="allow"
                        className="consent_button_accept"
                        onClick={() => saveConsent({ decided: true, analytics: true, marketing: true })}
                      >
                        <div className="consent_button_text">Accept all</div>
                      </button>
                      <input type="submit" className="consent_button_prefs-submit w-button" value="Save choices" />
                    </div>
                  </div>
                </form>
              </div>
              <div
                fs-consent-element="close"
                className="consent_prefs_overlay"
                onClick={() => setPrefsOpen(false)}
              />
            </div>
          </div>
        )}

        {showBanner && (
          <div
            ref={bannerRef}
            fs-consent-version="2"
            fs-consent-element="banner"
            fs-consent-instance="opt-in"
            fs-consent-active="true"
            className="consent_opt-in_banner"
            style={{ display: 'block' }}
          >
            <div ref={pillRef} className="consent_banner">
              <div className="consent_banner_wrapper">
                <p className="consent_banner_paragraph u-text-style-small">Mind a few cookies?</p>
                <div fs-consent-element="internal-buttons-wrapper" className="consent_banner_buttons">
                  <button
                    type="button"
                    fs-consent-element="open-preferences"
                    data-tip="Settings"
                    aria-label="Cookie settings"
                    className="consent_ibtn is-ghost"
                    onClick={() => setPrefsOpen(true)}
                  >
                    <div className="consent_ibtn_icon w-embed">
                      <svg
                        viewBox="0 0 20 20"
                        width="100%"
                        height="100%"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d="M3 6h8M15 6h2M3 14h2M9 14h8" />
                        <circle cx="13" cy="6" r="2" />
                        <circle cx="7" cy="14" r="2" />
                      </svg>
                    </div>
                    <div className="u-sr-only">Preferences</div>
                  </button>
                  <button
                    type="button"
                    fs-consent-element="deny"
                    data-tip="No thanks"
                    aria-label="Reject cookies"
                    className="consent_ibtn is-outline"
                    onClick={() => saveConsent({ decided: true, analytics: false, marketing: false })}
                  >
                    <div className="consent_ibtn_icon w-embed">
                      <svg
                        viewBox="0 0 20 20"
                        width="100%"
                        height="100%"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d="M5.5 5.5l9 9M14.5 5.5l-9 9" />
                      </svg>
                    </div>
                    <div className="u-sr-only">Reject</div>
                  </button>
                  <button
                    type="button"
                    fs-consent-element="allow"
                    data-tip="Yes, fine"
                    aria-label="Accept cookies"
                    className="consent_ibtn is-solid"
                    onClick={() => saveConsent({ decided: true, analytics: true, marketing: true })}
                  >
                    <div className="consent_ibtn_icon w-embed">
                      <svg
                        viewBox="0 0 20 20"
                        width="100%"
                        height="100%"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                      </svg>
                    </div>
                    <div className="u-sr-only">Accept</div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
