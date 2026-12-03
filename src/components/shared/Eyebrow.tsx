import React from 'react';

interface EyebrowProps {
  text: string;
  asHeading?: boolean;
}

export const Eyebrow: React.FC<EyebrowProps> = ({ text, asHeading = false }) => {
  return (
    <div data-wf--typography-eyebrow--variant="base" className="u-eyebrow-wrapper">
      <div className="u-eyebrow-layout">
        <div className="petal-swoosh">
          <svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 192 57" fill="none" className="u-svg">
            <path
              d="M92.85 20.0379C95.91 7.66192 73.81 -5.29208 62.114 2.22192C49.262 6.60792 38.722 17.7939 23.694 22.0099C4.38201 23.3019 -11.802 20.2419 11.556 34.2159C25.394 42.5799 38.45 44.0419 52.662 34.2499C67.146 26.3619 81.018 15.9579 92.85 20.0379Z"
              fill="currentColor"
            />
            <path
              d="M130.692 39.4859C120.492 41.7979 109.204 42.4099 100.84 35.2359C94.618 27.4839 73.062 25.8859 83.738 38.4999C89.858 46.7619 95.128 55.3639 107.708 56.9279C117.602 58.0499 127.734 45.1299 130.692 39.4859Z"
              fill="currentColor"
            />
            <path
              d="M191.722 33.74C184.446 23.268 173.94 14.02 160.34 15.006C147.556 14.156 135.18 20.344 125.32 28.198C132.732 29.898 147.318 44.824 156.294 38.194C166.256 30.714 182.95 33.91 191.722 33.74Z"
              fill="currentColor"
            />
          </svg>
        </div>
        <div className="u-eyebrow-text u-text-style-label2 w-richtext">
          {asHeading ? <h2 className="artist_eyebrow_h">{text}</h2> : <p>{text}</p>}
        </div>
        <div className="petal-swoosh">
          <svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 192 57" fill="none" className="u-svg">
            <path
              d="M98.872 20.0379C95.812 7.66192 117.912 -5.29208 129.608 2.22192C142.46 6.60792 153 17.7939 168.028 22.0099C187.34 23.3019 203.524 20.2419 180.166 34.2159C166.328 42.5799 153.272 44.0419 139.06 34.2499C124.576 26.3619 110.704 15.9579 98.872 20.0379Z"
              fill="currentColor"
            />
            <path
              d="M61.03 39.4859C71.23 41.7979 82.518 42.4099 90.882 35.2359C97.104 27.4839 118.66 25.8859 107.984 38.4999C101.864 46.7619 96.594 55.3639 84.014 56.9279C74.12 58.0499 63.988 45.1299 61.03 39.4859Z"
              fill="currentColor"
            />
            <path
              d="M-1.55168e-05 33.74C7.27598 23.268 17.782 14.02 31.382 15.006C44.166 14.156 56.542 20.344 66.402 28.198C58.99 29.898 44.404 44.824 35.428 38.194C25.466 30.714 8.77198 33.91 -1.55168e-05 33.74Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
    </div>
  );
};
