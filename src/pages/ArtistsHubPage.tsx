import React, { useEffect, useRef } from 'react';
import { ARTISTS } from '../data/artists';
import { usePageSlaterEffects } from '../hooks/useGlobalAnimations';
import { ArtistFramesGrid } from '../components/shared/ArtistFramesGrid';

export const ArtistsHubPage: React.FC = () => {
  const scopeRef = useRef<HTMLDivElement>(null);
  usePageSlaterEffects(scopeRef, 'artists-hub');

  useEffect(() => {
    document.title = 'Tattoo Artists in Fulham, London — Sonder Tattoo';
  }, []);

  return (
    <div ref={scopeRef} className="u-display-contents">
      <section className="u-section u-padding-top-large u-padding-bottom-small">
        <div className="u-container">
          <div data-wf--layout--variant="stack-centered" className="u-layout-wrapper">
            <div className="u-layout">
              <div className="u-layout-column-1 w-variant-d69d5003-e9bc-b347-4e02-eb46976beb1c">
                <div
                  data-number="20"
                  data-wf--typography-heading--variant="display1"
                  className="u-heading w-variant-41c609dc-9c80-9eef-75df-03bf0eea00b4 w-richtext u-margin-bottom-2"
                >
                  <h1>
                    The Hands<span className="u-sr-only"> Behind the Work</span>
                  </h1>
                </div>
                <p
                  data-wf--typography-plain--variant="display2"
                  data-number="-1"
                  className="u-text w-variant-b490510c-f26f-494b-01a1-c6ba055c8279 u-margin-bottom-0 u-text-transform-italic"
                >
                  <span>Behind the Work</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ArtistFramesGrid artists={ARTISTS} />

      <section className="u-section u-padding-top-large u-theme-brand">
        <div className="u-container">
          <div data-wf--layout--variant="stack-centered" className="u-layout-wrapper">
            <div className="u-layout">
              <div className="u-layout-column-1 w-variant-d69d5003-e9bc-b347-4e02-eb46976beb1c">
                <div
                  data-number="30"
                  data-wf--typography-heading--variant="h2"
                  className="u-heading w-variant-433d40c6-c261-f13f-c899-61d2cadf150f w-richtext"
                >
                  <h2>We&apos;re a bespoke tattoo studio in the heart of Fulham, London.</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
