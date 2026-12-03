import React, { useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { SONDER_WORDMARK_SVG } from '../../data/svgs';
import { useDrawUnderline } from '../../hooks/useGlobalAnimations';

const LEFT_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/tattoo-gallery', label: 'Gallery' },
  { href: '/find-the-shop', label: 'Find the shop' },
];

const RIGHT_LINKS = [
  { href: '/tattoo-artists', label: 'Artists' },
  { href: '/tattoo-styles', label: 'Styles' },
  { href: '/tattoo-booking-form', label: 'Contact' },
];

export const DesktopNavbar: React.FC = () => {
  const { pathname } = useLocation();
  const headerRef = useRef<HTMLElement>(null);
  useDrawUnderline(headerRef, pathname);

  const isCurrent = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header ref={headerRef} className="nav_desktop_wrap">
      <div className="nav_desktop_contain">
        <div className="nav_desktop_layout">
          <nav aria-label="Main" className="nav_links_component">
            <div role="list" className="nav_links_wrap">
              {LEFT_LINKS.map((link) => {
                const active = isCurrent(link.href);
                return (
                  <div key={link.href} role="listitem" className="nav_links_item">
                    <a
                      data-draw-line=""
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={`nav_links_link w-inline-block${active ? ' w--current' : ''}`}
                    >
                      <div className="nav_links_text">{link.label}</div>
                      <div data-draw-line-box="" className="text-draw__box" />
                    </a>
                  </div>
                );
              })}
            </div>

            <a
              aria-label="Sonder home"
              href="/"
              aria-current={pathname === '/' ? 'page' : undefined}
              className={`nav_desktop_logo w-inline-block${pathname === '/' ? ' w--current' : ''}`}
            >
              <div className="u-max-width-full">
                <div
                  className="u-icon w-embed"
                  dangerouslySetInnerHTML={{ __html: SONDER_WORDMARK_SVG }}
                />
              </div>
            </a>

            <div role="list" className="nav_links_wrap">
              {RIGHT_LINKS.map((link) => {
                const active = isCurrent(link.href);
                return (
                  <div key={link.href} role="listitem" className="nav_links_item">
                    <a
                      data-draw-line=""
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={`nav_links_link w-inline-block${active ? ' w--current' : ''}`}
                    >
                      <div className="nav_links_text">{link.label}</div>
                      <div data-draw-line-box="" className="text-draw__box" />
                    </a>
                  </div>
                );
              })}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};
