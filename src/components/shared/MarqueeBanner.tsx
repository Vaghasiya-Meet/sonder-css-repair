import React from 'react';

interface MarqueeBannerProps {
  text: string;
  headingTag?: 'h1' | 'h2';
  duplicate?: number;
  speed?: number;
  scrollSpeed?: number;
  direction?: 'left' | 'right';
}

export const MarqueeBanner: React.FC<MarqueeBannerProps> = ({
  text,
  headingTag = 'h2',
  duplicate = 2,
  speed = 15,
  scrollSpeed = 10,
  direction = 'left',
}) => {
  const Tag = headingTag;
  return (
    <div
      data-marquee-duplicate={duplicate}
      data-marquee-scroll-direction-target=""
      data-marquee-direction={direction}
      data-marquee-status="normal"
      data-marquee-speed={speed}
      data-marquee-scroll-speed={scrollSpeed}
      className="marquee-advanced"
    >
      <div data-marquee-scroll-target="" className="marquee-advanced__scroll">
        <div data-marquee-collection-target="" className="marquee-advanced__collection">
          <div className="marquee-advanced__item">
            <div
              data-number="-1"
              data-wf--typography-heading--variant="display1"
              className="u-heading w-variant-41c609dc-9c80-9eef-75df-03bf0eea00b4 w-richtext u-white-space-nowrap u-margin-bottom-0"
            >
              <Tag>{text}</Tag>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
