import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ARTISTS } from '../data/artists';
import { TATTOO_STYLES } from '../data/styles';
import { GALLERY_ARTWORKS } from '../data/artworks';
import { STUDIO_FAQS } from '../data/studio';

interface SearchEntry {
  title: string;
  category: string;
  snippet: string;
  href: string;
  keywords: string;
}

const STATIC_PAGES: SearchEntry[] = [
  {
    title: 'Sonder Tattoo London — Fulham Studio',
    category: 'Page',
    snippet: 'Bespoke tattoo studio on Fulham High Street, London SW6 3JJ.',
    href: '/',
    keywords: 'home studio fulham london ethos values',
  },
  {
    title: 'Tattoo Gallery',
    category: 'Page',
    snippet: 'Explore pieces across every tattoo style and artist at Sonder.',
    href: '/tattoo-gallery',
    keywords: 'gallery portfolio photos flash tattoos work',
  },
  {
    title: 'Find the Shop',
    category: 'Page',
    snippet: '43 Fulham High Street, London SW6 3JJ · Putney Bridge & Parsons Green.',
    href: '/find-the-shop',
    keywords: 'map address directions tube putney bridge parsons green bus hours phone',
  },
  {
    title: 'Book a Session',
    category: 'Page',
    snippet: 'Send us your tattoo idea, placement, and reference images.',
    href: '/tattoo-booking-form',
    keywords: 'contact booking consultation appointment deposit session',
  },
  {
    title: 'Our Tattoo Artists',
    category: 'Page',
    snippet: 'The hands behind the work — meet our resident Fulham artists.',
    href: '/tattoo-artists',
    keywords: 'artists team portfolio resident',
  },
  {
    title: 'Tattoo Styles',
    category: 'Page',
    snippet: 'Fine Line, Illustrative, Neo Traditional, Ornamental, Black & Grey, Traditional, Japanese.',
    href: '/tattoo-styles',
    keywords: 'styles vibe types',
  },
];

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('query') || '';
  const [inputValue, setInputValue] = useState(initialQuery);

  useEffect(() => {
    document.title = initialQuery
      ? `Search: ${initialQuery} — Sonder Tattoo London`
      : 'Search — Sonder Tattoo London';
  }, [initialQuery]);

  useEffect(() => {
    setInputValue(searchParams.get('query') || '');
  }, [searchParams]);

  const index = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = [...STATIC_PAGES];

    ARTISTS.forEach((a) => {
      entries.push({
        title: a.name,
        category: 'Artist',
        snippet: a.aboutParagraphs[0] || a.shortStyles,
        href: `/tattoo-artists/${a.slug}`,
        keywords: `${a.name} ${a.styles.join(' ')} ${a.quote}`,
      });
    });

    TATTOO_STYLES.forEach((s) => {
      entries.push({
        title: `${s.name} Tattoos`,
        category: 'Tattoo Style',
        snippet: s.aboutParagraphs[0] || s.traits.join(' · '),
        href: `/tattoo-styles/${s.slug}`,
        keywords: `${s.name} ${s.traits.join(' ')} ${s.quote}`,
      });
    });

    STUDIO_FAQS.forEach((f) => {
      entries.push({
        title: f.question,
        category: 'FAQ',
        snippet: f.answer,
        href: '/tattoo-booking-form',
        keywords: `${f.question} ${f.answer}`,
      });
    });

    GALLERY_ARTWORKS.forEach((g) => {
      entries.push({
        title: `${g.title} — by ${g.artist}`,
        category: `${g.style} · ${g.bodyPart}`,
        snippet: g.alt,
        href: '/tattoo-gallery',
        keywords: `${g.title} ${g.artist} ${g.style} ${g.bodyPart} ${g.alt}`,
      });
    });

    return entries;
  }, []);

  const activeQuery = (searchParams.get('query') || '').trim();

  const results = useMemo(() => {
    if (!activeQuery) return [];
    const terms = activeQuery.toLowerCase().split(/\s+/).filter(Boolean);
    return index.filter((entry) => {
      const hay = `${entry.title} ${entry.category} ${entry.snippet} ${entry.keywords}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [activeQuery, index]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (trimmed) setSearchParams({ query: trimmed });
    else setSearchParams({});
  };

  return (
    <section className="search_wrap u-section">
      <div
        data-wf--spacer--variant="main"
        className="u-section-spacer w-variant-60a7ad7d-02b0-6682-95a5-2218e6fd1490 u-ignore-trim"
      />
      <div className="search_contain u-container">
        <div
          data-number="20"
          data-wf--typography-heading--variant="h2"
          className="u-heading w-variant-433d40c6-c261-f13f-c899-61d2cadf150f w-richtext"
        >
          <h1>Search results</h1>
        </div>

        <form onSubmit={onSubmit} role="search" className="form_element search_form">
          <label data-trigger="focus" className="form_label_wrap is-search">
            <span className="form_label_text">Search the site</span>
            <input
              type="search"
              name="query"
              placeholder="e.g. fine line"
              maxLength={256}
              autoComplete="off"
              enterKeyHint="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="form_field"
            />
          </label>
          <div data-wf--button-small--variant="solid">
            <div data-trigger="hover focus" data-state="external" className="button_small_wrap">
              <div
                data-wf--clickable--variant="focus-ring-inside"
                className="clickable_wrap u-cover-absolute"
              >
                <button
                  type="submit"
                  aria-label="Search"
                  className="clickable_btn w-variant-b793638f-e9bb-2cea-c2d9-27bf5a1f754a"
                />
              </div>
              <div className="button_small_line" />
              <div className="button_small_text u-text-style-label2">Search</div>
            </div>
          </div>
        </form>

        <div className="search_group">
          {results.length === 0 ? (
            <div>
              <div>No matching results.</div>
            </div>
          ) : (
            <div role="list" style={{ display: 'grid', gap: '1.25rem', marginTop: '1.5rem' }}>
              {results.map((r, i) => (
                <a
                  key={`${r.href}-${r.title}-${i}`}
                  href={r.href}
                  role="listitem"
                  className="w-inline-block"
                  style={{
                    padding: '1.25rem 1.5rem',
                    borderRadius: 'var(--radius--main)',
                    border: '1px solid color-mix(in srgb, currentColor 14%, transparent)',
                    textDecoration: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.35rem',
                  }}
                >
                  <span className="u-text-style-label2 u-color-faded">{r.category}</span>
                  <span className="u-text-style-h4">{r.title}</span>
                  <span className="u-text-style-small">{r.snippet}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
      <div
        data-wf--spacer--variant="main"
        className="u-section-spacer w-variant-60a7ad7d-02b0-6682-95a5-2218e6fd1490 u-ignore-trim"
      />
    </section>
  );
};
