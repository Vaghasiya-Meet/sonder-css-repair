import React, { useEffect } from 'react';
import { LEGAL_DOCUMENTS } from '../data/studio';

interface LegalPageProps {
  docKey: 'privacy-policy' | 'terms-and-conditions';
}

export const LegalPage: React.FC<LegalPageProps> = ({ docKey }) => {
  const doc = LEGAL_DOCUMENTS[docKey];

  useEffect(() => {
    document.title = `${doc.title} — Sonder Tattoo London`;
  }, [doc.title]);

  return (
    <section data-nav-theme="light" className="u-section pp_wrap">
      <div className="u-container">
        <div className="pp_layout">
          <header className="pp_aside">
            <div className="pp_aside_inner">
              <p className="u-text-style-label2 u-color-faded">{doc.updated}</p>
              <h1
                className="pp_title u-text-style-h1"
                dangerouslySetInnerHTML={{ __html: doc.titleHtml }}
              />
            </div>
          </header>
          <div
            className="u-rich-text u-text-style-main pp_rich w-richtext"
            dangerouslySetInnerHTML={{ __html: doc.html }}
          />
        </div>
      </div>
    </section>
  );
};
