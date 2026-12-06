import {
  setExternalSmoothScrollActive,
  shouldEnableInertiaScroll,
} from './inertiaScroll';

export interface CaseScrollMotionProfile {
  enableLenis: boolean;
  enableParallax: boolean;
  cardRevealDistancePx: number;
  mediaScaleFrom: number;
  mediaParallaxPercent: number;
  rightColParallaxPx: number;
}

export function computeCaseScrollMotionProfile(
  prefersReducedMotion: boolean,
  isDesktopWidth: boolean,
  isCoarsePointer: boolean
): CaseScrollMotionProfile {
  if (prefersReducedMotion) {
    return {
      enableLenis: false,
      enableParallax: false,
      cardRevealDistancePx: 0,
      mediaScaleFrom: 1,
      mediaParallaxPercent: 0,
      rightColParallaxPx: 0,
    };
  }

  return {
    enableLenis: shouldEnableInertiaScroll(prefersReducedMotion, isCoarsePointer),
    enableParallax: true,
    cardRevealDistancePx: isDesktopWidth ? 44 : 26,
    mediaScaleFrom: isDesktopWidth ? 1.12 : 1.07,
    mediaParallaxPercent: isDesktopWidth ? 5.5 : 3.0,
    rightColParallaxPx: isDesktopWidth ? 22 : 0,
  };
}

export interface CasesChoreographyHandle {
  refreshCases: () => void;
  destroy: () => void;
}

/**
 * Deferred Lenis + GSAP ScrollTrigger choreography scoped specifically to the Cases section.
 * Loaded dynamically after Hero first paint so initial 0.28s FCP stays untouched.
 */
export async function mountCasesChoreography(
  root: HTMLElement,
  manifestoHeading: HTMLElement | null
): Promise<CasesChoreographyHandle> {
  const prefersReduced =
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isCoarse =
    window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const isDesktop = window.innerWidth >= 1024;
  const profile = computeCaseScrollMotionProfile(prefersReduced, isDesktop, isCoarse);

  if (prefersReduced) {
    return {
      refreshCases: () => {},
      destroy: () => {},
    };
  }

  const [{ default: gsap }, { ScrollTrigger }, lenisModule] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
    profile.enableLenis ? import('lenis') : Promise.resolve(null),
  ]);

  gsap.registerPlugin(ScrollTrigger);

  let lenisInstance: InstanceType<(typeof import('lenis'))['default']> | null = null;
  let rafCallback: ((time: number) => void) | null = null;
  let modalObserver: MutationObserver | null = null;

  if (lenisModule && profile.enableLenis) {
    const LenisClass = lenisModule.default;
    lenisInstance = new LenisClass({
      lerp: 0.088,
      smoothWheel: true,
      wheelMultiplier: 1.0,
    });
    setExternalSmoothScrollActive(true);

    lenisInstance.on('scroll', ScrollTrigger.update);
    rafCallback = (time: number) => {
      lenisInstance?.raf(time * 1000);
    };
    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);

    const syncModalPause = () => {
      if (!lenisInstance) return;
      if (document.querySelector('[aria-modal="true"]')) {
        lenisInstance.stop();
      } else {
        lenisInstance.start();
      }
    };
    modalObserver = new MutationObserver(syncModalPause);
    modalObserver.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-modal'],
    });
  }

  let ctx: ReturnType<typeof gsap.context> | null = null;

  const setupScrollAnimations = () => {
    ctx?.revert();
    ctx = gsap.context(() => {
      // 1) Scrubbed Manifesto editorial word-by-word reveal
      if (manifestoHeading) {
        const words = manifestoHeading.querySelectorAll('.js-manifesto-word');
        if (words.length > 0) {
          gsap.fromTo(
            words,
            { opacity: 0.18, y: 8 },
            {
              opacity: 1,
              y: 0,
              stagger: 0.055,
              ease: 'none',
              scrollTrigger: {
                trigger: manifestoHeading,
                start: 'top 86%',
                end: 'top 28%',
                scrub: 0.6,
              },
            }
          );
        }
      }

      // 2) Staggered reveal + thumbnail parallax for every visible case card
      const cards = gsap.utils.toArray<HTMLElement>('.js-case-card', root);
      cards.forEach((card, index) => {
        gsap.fromTo(
          card,
          { y: profile.cardRevealDistancePx, opacity: 0.14 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            delay: (index % 2) * 0.07,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: card,
              start: 'top 92%',
              once: true,
            },
          }
        );

        const media = card.querySelector<HTMLElement>('.js-case-media');
        if (media && profile.mediaParallaxPercent > 0) {
          gsap.fromTo(
            media,
            {
              scale: profile.mediaScaleFrom,
              yPercent: -profile.mediaParallaxPercent,
            },
            {
              scale: 1.0,
              yPercent: profile.mediaParallaxPercent,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.75,
              },
            }
          );
        }

        const rightParallaxInner = card.querySelector<HTMLElement>('.js-case-col-parallax');
        if (profile.rightColParallaxPx > 0 && rightParallaxInner) {
          gsap.fromTo(
            rightParallaxInner,
            { y: profile.rightColParallaxPx },
            {
              y: -profile.rightColParallaxPx * 0.65,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.85,
              },
            }
          );
        }
      });
    }, root);
  };

  setupScrollAnimations();

  return {
    refreshCases: () => {
      lenisInstance?.resize();
      setupScrollAnimations();
      ScrollTrigger.refresh();
    },
    destroy: () => {
      ctx?.revert();
      ctx = null;
      modalObserver?.disconnect();
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
      }
      lenisInstance?.destroy();
      lenisInstance = null;
      setExternalSmoothScrollActive(false);
    },
  };
}
