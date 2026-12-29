/* Unified GSAP + ScrollTrigger Motion System. Content remains visible without JavaScript. */
(function () {
  'use strict';

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasGsap = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGsap && typeof window.ScrollTrigger !== 'undefined';
  if (hasScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  const isMobile = window.innerWidth < 768;
  const createdTriggers = [];

  // 1. Coordinated Hero Entrance Sequence (synced with gokul:intro-complete)
  function runHeroEntrance() {
    if (motion.matches || !hasGsap) return;
    const gsap = window.gsap;
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    const stage = document.querySelector('.avi-hero-stage');
    const headline = document.querySelector('.hero-headline');
    const kpi = document.querySelector('.hero-kpi-strip');
    const subtext = document.querySelector('.hero-subtext');
    const cta = document.querySelector('.hero-cta-group');

    if (stage) tl.from(stage, { y: isMobile ? 8 : 14, scale: 0.992, opacity: 0.84, duration: 0.52, clearProps: 'transform,opacity' }, 0);
    if (headline) tl.from(headline, { y: isMobile ? 10 : 16, opacity: 0.72, duration: 0.56, clearProps: 'transform,opacity' }, 0.06);
    if (kpi) tl.from(kpi, { y: isMobile ? 8 : 12, opacity: 0.72, duration: 0.48, clearProps: 'transform,opacity' }, 0.12);
    if (subtext) tl.from(subtext, { y: isMobile ? 8 : 12, opacity: 0.74, duration: 0.48, clearProps: 'transform,opacity' }, 0.16);
    if (cta) tl.from(cta, { y: isMobile ? 6 : 10, opacity: 0.8, duration: 0.44, clearProps: 'transform,opacity' }, 0.2);
  }

  if (document.documentElement.classList.contains('intro-active')) {
    window.addEventListener('gokul:intro-complete', runHeroEntrance, { once: true });
  } else {
    runHeroEntrance();
  }

  // 2. GSAP ScrollTrigger Section & Exhibition Reveals
  if (!motion.matches && hasScrollTrigger) {
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;

    const revealTargets = document.querySelectorAll(
      '.selected-index, .work-editorial-header, .gallery-active-info, .about-editorial-grid, .now-col, .learn-header, .stack-index-row, .contact-editorial-top, .ai-discovery-card, .built-with-card'
    );

    revealTargets.forEach((el, idx) => {
      const isCard = el.classList.contains('now-col');
      const tween = gsap.from(el, {
        y: isMobile ? 10 : 18,
        opacity: 0.9,
        duration: isMobile ? 0.42 : 0.58,
        delay: isCard ? Math.min((idx % 4) * 0.06, 0.18) : 0,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 94%',
          once: true
        }
      });
      if (tween.scrollTrigger) createdTriggers.push(tween.scrollTrigger);
    });

    // Subtle Hero -> Projects bridge transition
    const workHeader = document.querySelector('#work .work-editorial-header');
    if (workHeader) {
      const bridge = gsap.from(workHeader, {
        y: 22,
        duration: 0.7,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '#work',
          start: 'top 84%',
          once: true
        }
      });
      if (bridge.scrollTrigger) createdTriggers.push(bridge.scrollTrigger);
    }

    // Project-to-Project Scroll Transformations (skipped when 3D Card Swap deck is present)
    const workReel = document.querySelector('#work .ig-projects-reel');
    const hasCardSwapDeck = Boolean(document.getElementById('work-deck-prev')) || (workReel && workReel.classList.contains('is-deck'));
    if (!hasCardSwapDeck) {
      document.querySelectorAll('.ig-project-block').forEach((block) => {
        const tile = block.querySelector('.ig-media-tile');
        const copy = block.querySelector('.ig-project-copy');
        const img = block.querySelector('.ig-media-tile img');
        const isLeft = block.classList.contains('ig-layout-left');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: block,
            start: 'top 95%',
            end: 'bottom 5%',
            scrub: 0.65
          }
        });

        if (tile) {
          tl.fromTo(
            tile,
            { y: isMobile ? 24 : 46, scale: 0.94, rotateY: isMobile ? 0 : (isLeft ? 4 : -4), opacity: 0.35 },
            { y: 0, scale: 1, rotateY: 0, opacity: 1, ease: 'power2.out', duration: 0.42 },
            0
          ).to(
            tile,
            { y: isMobile ? -18 : -34, scale: 0.96, rotateY: isMobile ? 0 : (isLeft ? -3 : 3), opacity: 0.45, ease: 'power2.in', duration: 0.36 },
            0.64
          );
        }

        if (copy) {
          tl.fromTo(
            copy,
            { x: isMobile ? 0 : (isLeft ? 28 : -28), y: isMobile ? 16 : 26, opacity: 0.3 },
            { x: 0, y: 0, opacity: 1, ease: 'power2.out', duration: 0.42 },
            0.04
          ).to(
            copy,
            { y: isMobile ? -12 : -22, opacity: 0.45, ease: 'power2.in', duration: 0.36 },
            0.64
          );
        }

        if (img && !isMobile) {
          tl.fromTo(
            img,
            { yPercent: -4, scale: 1.07 },
            { yPercent: 4, scale: 1.01, ease: 'none', duration: 1 },
            0
          );
        }

        if (tl.scrollTrigger) createdTriggers.push(tl.scrollTrigger);
      });
    }

    ScrollTrigger.refresh();
  }

  function cleanup() {
    while (createdTriggers.length) {
      const st = createdTriggers.pop();
      if (st && typeof st.kill === 'function') st.kill();
    }
  }

  motion.addEventListener('change', () => {
    if (motion.matches) cleanup();
  });

  window.addEventListener(
    'pagehide',
    (event) => {
      if (!event.persisted) cleanup();
    },
    { once: true }
  );
})();
