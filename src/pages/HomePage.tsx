import React, { useEffect, useRef } from 'react';
import { ETHOS_PHOTOS } from '../data/studio';
import { usePageSlaterEffects } from '../hooks/useGlobalAnimations';
import { Eyebrow } from '../components/shared/Eyebrow';
import { StylesHoverList } from '../components/shared/StylesHoverList';
import { ArtOfLoveSection } from '../components/shared/ArtOfLoveSection';
import { FaqAccordion } from '../components/shared/FaqAccordion';
import { WorkShowcase } from '../components/shared/WorkShowcase';
import { PreloaderAndHero } from '../components/home/PreloaderAndHero';
import { ValuesWheelSection } from '../components/home/ValuesWheelSection';
import { ArtistsShowcaseSection } from '../components/home/ArtistsShowcaseSection';
import { TarotTeaserSection } from '../components/home/TarotTeaserSection';

export const HomePage: React.FC = () => {
  const scopeRef = useRef<HTMLDivElement>(null);
  usePageSlaterEffects(scopeRef, 'home');

  useEffect(() => {
    document.title = 'Sonder Tattoo London — Bespoke Tattoo Studio in Fulham';
  }, []);

  return (
    <div ref={scopeRef} className="u-display-contents page-home">
      {/* §1 Preloader + Hero Ink-Bloom Trail */}
      <PreloaderAndHero />

      {/* §2 Our Ethos (Scrubbed Highlight Text + 4 Parallax Studio Photos) */}
      <section
        data-highlight-duration="0.7"
        data-highlight-fade="0.12"
        data-highlight-split="words"
        data-highlight-ease="osmo"
        data-highlight-scrub="0.8"
        data-highlight-blur="7"
        className="u-section u-padding-top-large u-padding-bottom-large u-theme-dark u-clippath-inset"
      >
        <div className="u-background-slot">
          <div
            data-reveal="group"
            data-reveal-y="54"
            data-reveal-scale="0.86"
            data-reveal-stagger="-0.06"
            data-reveal-duration="1.3"
            data-reveal-disable="tablet"
            data-reveal-ease="sonder"
            data-reveal-scrub="true"
            data-reveal-span="0.55"
            className="intro-images u-cover-absolute"
          >
            {ETHOS_PHOTOS.map((photo, idx) => (
              <div
                key={idx}
                data-reveal="item"
                data-parallax="trigger"
                data-parallax-start={photo.parallaxStart}
                data-parallax-end={photo.parallaxEnd}
                data-parallax-disable="tablet"
                className={photo.itemClass}
              >
                <div
                  data-wf--visual-image--variant={photo.wrapperVariant}
                  className={photo.wrapperClass}
                >
                  <img
                    src={photo.src}
                    loading="lazy"
                    alt={photo.alt}
                    sizes="(max-width: 767px) 32vw, 952px"
                    className="u-image"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="u-container u-radius-main u-flex-grow u-container-full u-height-adjust">
          <div data-wf--layout--variant="stack-centered" className="u-layout-wrapper u-padding-inline-2">
            <div className="u-layout">
              <div className="u-layout-column-1 w-variant-d69d5003-e9bc-b347-4e02-eb46976beb1c">
                <Eyebrow text="Our Ethos" />
                <h2
                  data-wf--typography-plain--variant="h2"
                  data-number="20"
                  data-highlight-text=""
                  className="u-text w-variant-9af60b09-c3a1-8c2a-eb78-8e29460ca7a9"
                >
                  <span>
                    We started Sonder to bring a sense of safety, acceptance and community to the tattoo
                    culture
                  </span>
                </h2>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* §3 Values 3D Cylindrical Wheel */}
      <ValuesWheelSection />

      {/* §4 & §5 Our Artists Marquee + Stacking Cards + Tarot Fan Spread */}
      <ArtistsShowcaseSection />

      {/* §6 Tattoo Styles Hover List */}
      <StylesHoverList mode="home" />

      {/* §7 Your Stories, Our Tradition (5-Card Tarot Reading) */}
      <TarotTeaserSection />

      {/* §8 Art of Love (Google Reviews) */}
      <ArtOfLoveSection />

      {/* §9 FAQ Accordion */}
      <FaqAccordion />

      {/* §10 Selected Work + Book the Experience Flash Banner */}
      <WorkShowcase />
    </div>
  );
};
