/* Finite entrance & scroll-reveal animations. Content remains visible without JavaScript. */
(function () {
  'use strict';

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Set();
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  function play(element, frames, options) {
    if (!element || motion.matches || typeof element.animate !== 'function') return;
    const animation = element.animate(frames, options);
    animations.add(animation);
    animation.onfinish = () => animations.delete(animation);
  }

  // 1. Coordinated Hero Entrance Sequence (brief, non-blocking)
  const isMobile = window.innerWidth < 768;
  const heroSequence = [
    { sel: '.avi-hero-stage', y: isMobile ? 6 : 8, scale: 0.994, op: 0.88, dur: isMobile ? 360 : 480, delay: 0 },
    { sel: '.hero-headline', y: isMobile ? 8 : 12, scale: 1, op: 0.78, dur: isMobile ? 380 : 520, delay: isMobile ? 30 : 60 },
    { sel: '.hero-kpi-strip', y: isMobile ? 6 : 10, scale: 1, op: 0.78, dur: isMobile ? 360 : 480, delay: isMobile ? 55 : 110 },
    { sel: '.hero-subtext', y: isMobile ? 6 : 10, scale: 1, op: 0.78, dur: isMobile ? 360 : 480, delay: isMobile ? 75 : 140 },
    { sel: '.hero-cta-group', y: isMobile ? 6 : 8, scale: 1, op: 0.84, dur: isMobile ? 340 : 460, delay: isMobile ? 95 : 180 }
  ];

  function runHeroEntrance() {
    heroSequence.forEach(({ sel, y, scale, op, dur, delay }) => {
      const el = document.querySelector(sel);
      if (!el) return;
      play(
        el,
        [
          { opacity: op, transform: `translateY(${y}px) scale(${scale})` },
          { opacity: 1, transform: 'translateY(0) scale(1)' }
        ],
        { duration: dur, delay, easing: EASE, fill: 'backwards' }
      );
    });
  }

  if (document.documentElement.classList.contains('intro-active')) {
    window.addEventListener('gokul:intro-complete', runHeroEntrance, { once: true });
  } else {
    runHeroEntrance();
  }

  // 2. Scroll-Triggered Editorial Section & Staggered Card Reveals
  if ('IntersectionObserver' in window) {
    const revealTargets = document.querySelectorAll(
      '.selected-index, .work-header-row, .work-gallery-card, .about-editorial-grid, .now-col, .learn-header, .contact-editorial-top, .ai-discovery-card, .built-with-card'
    );

    const observer = new IntersectionObserver(
      (entries) => {
        let batchIdx = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          const isCard = entry.target.classList.contains('work-gallery-card') || entry.target.classList.contains('now-col');
          const staggerDelay = isCard ? Math.min(batchIdx * 65, 240) : 0;
          batchIdx++;

          play(
            entry.target,
            [
              { opacity: 0.74, transform: `translateY(${isMobile ? 10 : 14}px) scale(${isCard ? 0.988 : 1})` },
              { opacity: 1, transform: 'translateY(0) scale(1)' }
            ],
            { duration: isMobile ? 380 : 540, delay: staggerDelay, easing: EASE }
          );

          if (entry.target.classList.contains('work-gallery-card') && !isMobile) {
            const media = entry.target.querySelector('.work-media-link');
            if (media) {
              play(
                media,
                [
                  { clipPath: 'inset(6% 0% 0% 0%)', transform: 'scale(1.02)' },
                  { clipPath: 'inset(0% 0% 0% 0%)', transform: 'scale(1)' }
                ],
                { duration: 680, delay: staggerDelay + 60, easing: EASE }
              );
            }
          }
        }
      },
      { threshold: 0.08 }
    );

    revealTargets.forEach((el) => observer.observe(el));

    const calm = () => {
      if (motion.matches) {
        animations.forEach((animation) => animation.cancel());
        animations.clear();
      }
    };
    motion.addEventListener('change', calm);

    window.addEventListener(
      'pagehide',
      (event) => {
        if (event.persisted) return;
        observer.disconnect();
        calm();
        motion.removeEventListener('change', calm);
      },
      { once: true }
    );
  }
})();
