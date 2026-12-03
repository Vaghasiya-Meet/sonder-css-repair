import React, { createContext, useContext, useEffect, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../lib/gsapSetup';

interface LenisContextValue {
  getLenis: () => Lenis | null;
  stop: () => void;
  start: () => void;
  scrollToTop: () => void;
}

const LenisContext = createContext<LenisContextValue>({
  getLenis: () => null,
  stop: () => {},
  start: () => {},
  scrollToTop: () => {},
});

export function useLenisControl() {
  return useContext(LenisContext);
}

export const LenisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const lenisRef = useRef<Lenis | null>(null);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
    document.body.style.overflow = 'hidden';
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
    document.body.style.overflow = '';
  }, []);

  const scrollToTop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true, force: true });
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    // Gallery owns its own 2D Observer viewport and hides document overflow
    const isGallery = pathname === '/tattoo-gallery';
    const isStylesHub = pathname === '/tattoo-styles';
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth <= 767;
    const tabletTouch =
      !isMobile &&
      window.innerWidth <= 991 &&
      window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    const infinite = !isMobile && !tabletTouch && !reduced && isStylesHub;

    if (isMobile) {
      ScrollTrigger.config({ ignoreMobileResize: true });
    }

    if (isGallery) {
      document.documentElement.classList.remove('lenis', 'lenis-smooth');
      window.scrollTo(0, 0);
      return;
    }

    document.body.style.overflow = '';
    const lenis = new Lenis({
      lerp: reduced || isMobile ? 1 : 0.1,
      wheelMultiplier: 0.8,
      duration: reduced || isMobile ? 0 : undefined,
      smoothWheel: !reduced,
      syncTouch: false,
      ...((isMobile || tabletTouch) && { eventsTarget: document.createElement('div') }),
      ...(infinite && { infinite: true }),
    });

    lenisRef.current = lenis;
    (window as unknown as { lenis?: Lenis }).lenis = lenis;

    lenis.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);

    const tickerFn = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    const onRefresh = () => lenis.resize();
    ScrollTrigger.addEventListener('refresh', onRefresh);

    const refreshId = window.setTimeout(() => {
      lenis.resize();
      ScrollTrigger.refresh();
    }, 80);

    return () => {
      window.clearTimeout(refreshId);
      ScrollTrigger.removeEventListener('refresh', onRefresh);
      gsap.ticker.remove(tickerFn);
      lenis.destroy();
      lenisRef.current = null;
      (window as unknown as { lenis?: Lenis }).lenis = undefined;
    };
  }, [pathname]);

  const getLenis = useCallback(() => lenisRef.current, []);

  return (
    <LenisContext.Provider value={{ getLenis, stop, start, scrollToTop }}>
      {children}
    </LenisContext.Provider>
  );
};
