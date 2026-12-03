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
      '.selected-index, .work-editorial-header, .gallery-active-info, .ig-project-block, .about-editorial-grid, .now-col, .learn-header, .stack-index-row, .contact-editorial-top, .ai-discovery-card, .built-with-card'
    );

    revealTargets.forEach((el, idx) => {
      const isCard = el.classList.contains('now-col');
      const tween = gsap.from(el, {
        y: isMobile ? 12 : 20,
        opacity: 0.74,
        duration: isMobile ? 0.45 : 0.62,
        delay: isCard ? Math.min((idx % 4) * 0.06, 0.18) : 0,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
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

    // Subtle vertical parallax on Immersive-G 12-column project tiles
    if (!isMobile) {
      document.querySelectorAll('.ig-media-tile img').forEach((img) => {
        const px = gsap.fromTo(
          img,
          { yPercent: -3 },
          {
            yPercent: 3,
            ease: 'none',
            scrollTrigger: {
              trigger: img.closest('.ig-project-block') || img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6
            }
          }
        );
        if (px.scrollTrigger) createdTriggers.push(px.scrollTrigger);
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
