import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { Observer } from 'gsap/Observer';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { getLondonStudioStatus } from '../data/studio';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Observer, DrawSVGPlugin);

// Register Sonder house eases once
if (!gsap.parseEase('ink')) {
  CustomEase.create('ink', 'M0,0 C0.22,0.85 0.3,1 1,1');
}
if (!gsap.parseEase('sonder')) {
  CustomEase.create('sonder', 'M0,0 C0.625,0.05 0,1 1,1');
}
if (!gsap.parseEase('osmo')) {
  CustomEase.create('osmo', 'M0,0 C0.625,0.05 0,1 1,1');
}
if (!gsap.parseEase('exit')) {
  CustomEase.create('exit', 'M0,0 C0.5,0 0.75,0 1,1');
}

declare global {
  interface Window {
    gsap: typeof gsap;
    ScrollTrigger: typeof ScrollTrigger;
    SplitText: typeof SplitText;
    CustomEase: typeof CustomEase;
    Observer: typeof Observer;
    DrawSVGPlugin: typeof DrawSVGPlugin;
    Sonder: {
      refresh: () => void;
      hours: { open: number; close: number };
      studioStatus: typeof getLondonStudioStatus;
    };
  }
}

if (typeof window !== 'undefined') {
  window.gsap = gsap;
  window.ScrollTrigger = ScrollTrigger;
  window.SplitText = SplitText;
  window.CustomEase = CustomEase;
  window.Observer = Observer;
  window.DrawSVGPlugin = DrawSVGPlugin;

  let refreshTimer: number | undefined;
  window.Sonder = {
    hours: { open: 11, close: 18 },
    studioStatus: getLondonStudioStatus,
    refresh: () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 200);
    },
  };
}

export { gsap, ScrollTrigger, SplitText, CustomEase, Observer, DrawSVGPlugin };
