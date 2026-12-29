/**
 * GOKUL LABS — Reference-Accurate Creative Engineering Controller
 * Handles:
 *  1. Concave 3D Perspective Project Carousel (drag, wheel, keyboard, prev/next, touch)
 *  2. Header Experience / Read mode switch synced with #mode-toggle-btn
 *  3. Minimal Editorial Tools Popover (#tools-toggle-btn / #tools-popover)
 */
(function () {
  'use strict';

  function initHeroCarousel() {
    const stage = document.querySelector('.avi-hero-stage');
    const ring = document.getElementById('hero-orbital-ring');
    if (!stage || !ring) return;

    const cards = Array.from(ring.querySelectorAll('.orbital-card'));
    if (!cards.length) return;

    const prevBtn = document.getElementById('carousel-prev-btn');
    const nextBtn = document.getElementById('carousel-next-btn');
    const autoplayBtn = document.getElementById('carousel-autoplay-btn');
    const indicatorText = document.getElementById('carousel-active-label');
    const dotsWrap = document.getElementById('carousel-dots');
    const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.carousel-dot')) : [];
    const total = cards.length;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const INITIAL_DELAY_MS = 1500;
    const AUTOPLAY_INTERVAL_MS = 5000;
    const RESUME_INACTIVITY_MS = 5000;

    let targetOffset = 0;
    let currentOffset = 0;
    let pointerParallaxX = 0;
    let pointerParallaxY = 0;
    let isDragging = false;
    let isTouching = false;
    let isHovering = false;
    let isFocusInside = false;
    let dragMoved = false;
    let dragStartX = 0;
    let dragStartOffset = 0;
    let rafId = 0;

    let userPaused = false;
    let isHeroVisible = true;
    let autoplayTimerId = 0;
    let resumeTimerId = 0;
    let scrollSyncTimer = 0;
    let heroObserver = null;

    function mod(n, m) {
      return ((n % m) + m) % m;
    }

    function getActiveIndex() {
      return mod(Math.round(-targetOffset), total);
    }

    function syncMobileScroll(idx, instant = false) {
      if (window.innerWidth >= 768) return;
      const card = cards[idx];
      if (!card) return;
      const targetLeft = Math.max(0, card.offsetLeft - (ring.clientWidth - card.clientWidth) / 2);
      ring.scrollTo({
        left: targetLeft,
        behavior: instant || reducedMotion.matches ? 'auto' : 'smooth'
      });
    }

    function updateCards() {
      const mobile = window.innerWidth < 768;
      const tablet = window.innerWidth >= 768 && window.innerWidth < 1100;

      if (mobile) {
        cards.forEach((card, i) => {
          card.style.transform = '';
          card.style.zIndex = '';
          card.style.opacity = '';
          card.classList.toggle('is-center', i === getActiveIndex());
        });
        updateIndicator(getActiveIndex());
        return;
      }

      const spreadX = tablet ? 225 : 295;
      const arcDepth = tablet ? 95 : 155;

      cards.forEach((card, i) => {
        let rel = mod(i + currentOffset, total);
        if (rel > total / 2) rel -= total;

        const absRel = Math.abs(rel);
        const tx = rel * spreadX + pointerParallaxX * (12 + absRel * 5);
        const tz = (absRel * absRel) * 34 - arcDepth;
        const rotY = -rel * (tablet ? 15 : 21) + pointerParallaxX * 4;
        const rotX = pointerParallaxY * -3;
        const scale = 0.78 + absRel * 0.145;
        const opacity = absRel > 2.35 ? 0 : 1;
        const z = Math.round(10 + absRel * 10);

        card.style.transform = `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.zIndex = String(z);
        card.style.opacity = String(opacity);
        card.classList.toggle('is-center', absRel < 0.45);
      });

      const activeIdx = mod(Math.round(-currentOffset), total);
      updateIndicator(activeIdx);
    }

    function updateIndicator(idx) {
      const activeCard = cards[idx];
      if (indicatorText && activeCard) {
        const num = String(idx + 1).padStart(2, '0');
        const title = activeCard.dataset.projectTitle || '';
        indicatorText.textContent = `${num} / 0${total} — ${title}`;
      }
      dots.forEach((dot, i) => {
        const isCurrent = i === idx;
        dot.classList.toggle('is-active', isCurrent);
        dot.setAttribute('aria-pressed', String(isCurrent));
      });
    }

    function animate() {
      const diff = targetOffset - currentOffset;
      if (Math.abs(diff) < 0.001 && !isDragging) {
        currentOffset = targetOffset;
        updateCards();
        rafId = 0;
        return;
      }
      const tablet = window.innerWidth >= 768 && window.innerWidth < 1100;
      const easeFactor = reducedMotion.matches ? 1 : (tablet ? 0.065 : 0.078);
      currentOffset += diff * easeFactor;
      updateCards();
      rafId = requestAnimationFrame(animate);
    }

    function kickAnimation() {
      if (window.innerWidth < 768) {
        currentOffset = targetOffset;
        updateCards();
        syncMobileScroll(getActiveIndex(), false);
        return;
      }
      if (!rafId) rafId = requestAnimationFrame(animate);
    }

    function stepCarousel(delta) {
      targetOffset = Math.round(targetOffset) + delta;
      kickAnimation();
    }

    function goToIndex(idx) {
      const currentIdx = getActiveIndex();
      let diff = mod(idx, total) - currentIdx;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      targetOffset -= diff;
      kickAnimation();
    }

    // --- Autoplay Lifecycle ---
    function canAutoplay() {
      return (
        !userPaused &&
        !isHovering &&
        !isFocusInside &&
        !isDragging &&
        !isTouching &&
        !document.hidden &&
        isHeroVisible &&
        !reducedMotion.matches &&
        document.documentElement.dataset.mode !== 'read'
      );
    }

    function clearAutoplayTimers() {
      if (autoplayTimerId) {
        clearTimeout(autoplayTimerId);
        autoplayTimerId = 0;
      }
      if (resumeTimerId) {
        clearTimeout(resumeTimerId);
        resumeTimerId = 0;
      }
    }

    function scheduleNextAutoplay(delayMs = AUTOPLAY_INTERVAL_MS) {
      if (autoplayTimerId) {
        clearTimeout(autoplayTimerId);
        autoplayTimerId = 0;
      }
      if (!canAutoplay()) return;
      autoplayTimerId = setTimeout(() => {
        autoplayTimerId = 0;
        if (!canAutoplay()) return;
        stepCarousel(-1);
        scheduleNextAutoplay(AUTOPLAY_INTERVAL_MS);
      }, delayMs);
    }

    function pauseAutoplayTemporary(scheduleResume = true) {
      clearAutoplayTimers();
      if (scheduleResume && !userPaused) {
        resumeTimerId = setTimeout(() => {
          resumeTimerId = 0;
          scheduleNextAutoplay(AUTOPLAY_INTERVAL_MS);
        }, RESUME_INACTIVITY_MS);
      }
    }

    function updateAutoplayButtonUI() {
      if (!autoplayBtn) return;
      const pausedState = userPaused || reducedMotion.matches || document.documentElement.dataset.mode === 'read';
      autoplayBtn.classList.toggle('is-paused', pausedState);
      autoplayBtn.setAttribute('aria-pressed', String(userPaused));
      autoplayBtn.setAttribute(
        'aria-label',
        userPaused ? 'Resume automatic project rotation' : 'Pause automatic project rotation'
      );
      autoplayBtn.title = userPaused ? 'Resume automatic rotation' : 'Pause automatic rotation';
      const iconEl = autoplayBtn.querySelector('.autoplay-icon');
      const textEl = autoplayBtn.querySelector('.autoplay-text');
      if (iconEl) iconEl.textContent = userPaused ? '▶' : '❚❚';
      if (textEl) textEl.textContent = userPaused ? 'PLAY' : 'PAUSE';
    }

    function setUserPaused(paused) {
      userPaused = Boolean(paused);
      updateAutoplayButtonUI();
      if (userPaused) {
        clearAutoplayTimers();
      } else {
        scheduleNextAutoplay(AUTOPLAY_INTERVAL_MS);
      }
    }

    if (autoplayBtn) {
      autoplayBtn.addEventListener('click', () => setUserPaused(!userPaused));
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        stepCarousel(1);
        pauseAutoplayTemporary(true);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        stepCarousel(-1);
        pauseAutoplayTemporary(true);
      });
    }

    window.gokulHeroCarousel = {
      next: () => {
        stepCarousel(-1);
        pauseAutoplayTemporary(true);
      },
      prev: () => {
        stepCarousel(1);
        pauseAutoplayTemporary(true);
      },
      goTo: (idx) => {
        goToIndex(idx);
        pauseAutoplayTemporary(true);
      },
      pause: () => setUserPaused(true),
      resume: () => setUserPaused(false),
      toggleAutoplay: () => setUserPaused(!userPaused),
      getState: () => ({
        activeIndex: getActiveIndex(),
        activeTitle: cards[getActiveIndex()]?.dataset.projectTitle || '',
        userPaused,
        isAutoplayActive: Boolean(autoplayTimerId),
        canAutoplay: canAutoplay()
      })
    };

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        goToIndex(idx);
        pauseAutoplayTemporary(true);
      });
    });

    // Hover & Focus pause/resume
    stage.addEventListener('pointerenter', () => {
      isHovering = true;
      clearAutoplayTimers();
    });

    stage.addEventListener('pointerleave', () => {
      isHovering = false;
      scheduleNextAutoplay(AUTOPLAY_INTERVAL_MS);
    });

    stage.addEventListener('focusin', () => {
      isFocusInside = true;
      clearAutoplayTimers();
    });

    stage.addEventListener('focusout', (e) => {
      if (!stage.contains(e.relatedTarget)) {
        isFocusInside = false;
        scheduleNextAutoplay(AUTOPLAY_INTERVAL_MS);
      }
    });

    // Touch interaction on mobile
    ring.addEventListener('touchstart', () => {
      isTouching = true;
      clearAutoplayTimers();
    }, { passive: true });

    ring.addEventListener('touchend', () => {
      isTouching = false;
      pauseAutoplayTemporary(true);
    }, { passive: true });

    // Sync active dot/label when user manually scrolls mobile deck
    ring.addEventListener('scroll', () => {
      if (window.innerWidth >= 768) return;
      if (scrollSyncTimer) clearTimeout(scrollSyncTimer);
      scrollSyncTimer = setTimeout(() => {
        const ringCenter = ring.scrollLeft + ring.clientWidth / 2;
        let closestIdx = 0;
        let minDist = Infinity;
        cards.forEach((card, idx) => {
          const cardCenter = card.offsetLeft + card.clientWidth / 2;
          const dist = Math.abs(cardCenter - ringCenter);
          if (dist < minDist) {
            minDist = dist;
            closestIdx = idx;
          }
        });
        targetOffset = -closestIdx;
        currentOffset = -closestIdx;
        updateIndicator(closestIdx);
      }, 90);
    }, { passive: true });

    // Pointer drag-to-orbit on desktop/tablet
    ring.addEventListener('pointerdown', (e) => {
      if (window.innerWidth < 768) return;
      if (e.target.closest('button')) return;
      isDragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartOffset = targetOffset;
      ring.classList.add('is-dragging');
      clearAutoplayTimers();
    });

    window.addEventListener('pointermove', (e) => {
      if (isDragging) {
        const dx = e.clientX - dragStartX;
        if (Math.abs(dx) > 6) dragMoved = true;
        targetOffset = dragStartOffset + dx / 260;
        kickAnimation();
      } else if (window.innerWidth >= 960 && !reducedMotion.matches) {
        const rect = stage.getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
          pointerParallaxX = (e.clientX - rect.left) / rect.width - 0.5;
          pointerParallaxY = (e.clientY - rect.top) / rect.height - 0.5;
          updateCards();
        }
      }
    });

    window.addEventListener('pointerup', () => {
      if (!isDragging) return;
      isDragging = false;
      ring.classList.remove('is-dragging');
      targetOffset = Math.round(targetOffset);
      kickAnimation();
      pauseAutoplayTemporary(true);
    });

    cards.forEach((card) => {
      card.addEventListener('click', (e) => {
        if (dragMoved) {
          e.preventDefault();
          dragMoved = false;
        }
      });
    });

    // Keyboard navigation when focused inside stage
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepCarousel(1);
        pauseAutoplayTemporary(true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepCarousel(-1);
        pauseAutoplayTemporary(true);
      }
    });

    // Visibility, Read Mode, Reduced Motion & IntersectionObserver
    if ('IntersectionObserver' in window) {
      heroObserver = new IntersectionObserver((entries) => {
        const entry = entries[0];
        isHeroVisible = Boolean(entry && entry.isIntersecting);
        if (isHeroVisible) scheduleNextAutoplay(AUTOPLAY_INTERVAL_MS);
        else clearAutoplayTimers();
      }, { threshold: 0.25 });
      heroObserver.observe(stage);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearAutoplayTimers();
      else scheduleNextAutoplay(AUTOPLAY_INTERVAL_MS);
    });

    reducedMotion.addEventListener('change', () => {
      updateAutoplayButtonUI();
      if (reducedMotion.matches) clearAutoplayTimers();
      else scheduleNextAutoplay(AUTOPLAY_INTERVAL_MS);
    });

    const modeObserver = new MutationObserver(() => {
      updateAutoplayButtonUI();
      if (document.documentElement.dataset.mode === 'read') clearAutoplayTimers();
      else scheduleNextAutoplay(AUTOPLAY_INTERVAL_MS);
    });
    modeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });

    window.addEventListener('pagehide', () => {
      clearAutoplayTimers();
      if (heroObserver) heroObserver.disconnect();
      modeObserver.disconnect();
    });

    window.addEventListener('resize', updateCards, { passive: true });
    updateCards();
    updateAutoplayButtonUI();
    scheduleNextAutoplay(INITIAL_DELAY_MS);
  }

  function initToolsPopover() {
    const toolsBtn = document.getElementById('tools-toggle-btn');
    const toolsPopover = document.getElementById('tools-popover');
    if (!toolsBtn || !toolsPopover) return;

    const closePopover = (restoreFocus = false) => {
      toolsPopover.classList.remove('is-open');
      toolsPopover.setAttribute('aria-hidden', 'true');
      toolsBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus) toolsBtn.focus();
    };

    const openPopover = () => {
      toolsPopover.classList.add('is-open');
      toolsPopover.setAttribute('aria-hidden', 'false');
      toolsBtn.setAttribute('aria-expanded', 'true');
    };

    toolsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (toolsPopover.classList.contains('is-open')) closePopover();
      else openPopover();
    });

    toolsPopover.addEventListener('click', (e) => {
      if (e.target.closest('button')) {
        setTimeout(() => closePopover(false), 60);
      }
    });

    document.addEventListener('click', (e) => {
      if (toolsPopover.classList.contains('is-open') && !toolsPopover.contains(e.target) && e.target !== toolsBtn) {
        closePopover();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toolsPopover.classList.contains('is-open')) {
        closePopover(true);
      }
    });
  }

  function initHeaderModeSwitch() {
    const headerSwitch = document.getElementById('header-mode-switch');
    const modeToggleBtn = document.getElementById('mode-toggle-btn');
    if (!headerSwitch || !modeToggleBtn) return;

    const syncUI = () => {
      const isRead = document.documentElement.dataset.mode === 'read';
      const opts = headerSwitch.querySelectorAll('.hm-opt');
      opts.forEach((opt) => {
        const target = opt.dataset.modeOpt;
        opt.classList.toggle('is-active', isRead ? target === 'read' : target === 'experience');
      });
    };

    headerSwitch.addEventListener('click', () => {
      modeToggleBtn.click();
      setTimeout(syncUI, 20);
    });

    modeToggleBtn.addEventListener('click', () => setTimeout(syncUI, 20));
    syncUI();
  }

  function initSecondaryTerminalTrigger() {
    const heroBtn = document.getElementById('hero-terminal-btn');
    const inlineBtn = document.getElementById('hero-terminal-inline-btn');
    if (inlineBtn) {
      inlineBtn.addEventListener('click', () => {
        if (typeof window.openTerminal === 'function') window.openTerminal(inlineBtn);
        else if (heroBtn) heroBtn.click();
      });
    }
  }

  function initScrollProgress() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches || document.querySelector('.scroll-progress-bar')) return;

    const bar = document.createElement('div');
    bar.className = 'scroll-progress-bar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);

    let rafPending = false;
    const update = () => {
      rafPending = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (reduced.matches || rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  function initActiveNavTracking() {
    const navLinks = Array.from(document.querySelectorAll('.nav-desktop .nav-link[href^="#"]'));
    if (!navLinks.length) return;

    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute('href').slice(1);
        const el = document.getElementById(id);
        return el ? { id, el, link } : null;
      })
      .filter(Boolean);
    if (!sections.length) return;

    let lastActiveId = null;
    const setActive = (activeId) => {
      if (activeId === lastActiveId) return;
      lastActiveId = activeId;
      sections.forEach(({ id, link }) => {
        const isActive = id === activeId;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };

    const updateActiveFromScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const marker = scrollY + 180;
      let activeId = null;
      for (let i = 0; i < sections.length; i++) {
        const top = sections[i].el.getBoundingClientRect().top + scrollY;
        if (marker >= top) {
          activeId = sections[i].id;
        }
      }
      setActive(activeId);
    };

    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    window.addEventListener('resize', updateActiveFromScroll, { passive: true });
    updateActiveFromScroll();
  }

  function initAiDiscovery() {
    const openBtn = document.getElementById('ai-discovery-open-btn');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        if (typeof window.openTerminal === 'function') window.openTerminal(openBtn);
      });
    }

    document.querySelectorAll('[data-ai-prompt]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const prompt = chip.getAttribute('data-ai-prompt');
        if (typeof window.askTerminalPrompt === 'function') {
          window.askTerminalPrompt(prompt, chip);
        } else if (typeof window.openTerminal === 'function') {
          window.openTerminal(chip);
        }
      });
    });
  }

  function initCaseStudyTOC() {
    if (window.GokulCaseStudyNav) return;
    const csHero = document.querySelector('.cs-hero');
    const sections = Array.from(document.querySelectorAll('.cs-section'));
    if (!csHero || sections.length < 2 || document.querySelector('.cs-toc')) return;

    const items = [];
    sections.forEach((sec, idx) => {
      const h2 = sec.querySelector('h2');
      if (!h2) return;
      const rawText = h2.textContent.trim();
      if (!sec.id) {
        const slug = rawText
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 40);
        sec.id = `sec-${idx + 1}-${slug || 'section'}`;
      }
      const shortLabel = rawText.replace(/\s*\(.*?\)\s*/g, '').split(':')[0].trim();
      items.push({ id: sec.id, label: shortLabel, sec });
    });

    if (items.length < 2) return;

    const nav = document.createElement('nav');
    nav.className = 'cs-toc';
    nav.setAttribute('aria-label', 'Case study sections');
    const inner = document.createElement('div');
    inner.className = 'cs-toc-inner';

    const linkMap = new Map();
    items.forEach(({ id, label }, i) => {
      const a = document.createElement('a');
      a.className = 'cs-toc-link' + (i === 0 ? ' is-active' : '');
      a.href = `#${id}`;
      a.textContent = label;
      if (i === 0) a.setAttribute('aria-current', 'location');
      inner.appendChild(a);
      linkMap.set(id, a);
    });

    nav.appendChild(inner);
    csHero.insertAdjacentElement('afterend', nav);

    const setActiveToc = (activeId) => {
      linkMap.forEach((link, id) => {
        const active = id === activeId;
        link.classList.toggle('is-active', active);
        if (active) {
          link.setAttribute('aria-current', 'location');
          if (typeof link.scrollIntoView === 'function') {
            link.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length) setActiveToc(visible[0].target.id);
        },
        { rootMargin: '-120px 0px -60% 0px', threshold: [0.05, 0.25] }
      );
      items.forEach(({ sec }) => observer.observe(sec));
      window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!reduced.matches && 'IntersectionObserver' in window) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            revealObserver.unobserve(entry.target);
            if (typeof entry.target.animate === 'function') {
              entry.target.animate(
                [{ opacity: 0.76, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
                { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
              );
              const children = entry.target.querySelectorAll('.cs-screenshot-frame, .cs-arch-card, .cs-pipeline-node, .cs-decision-card');
              children.forEach((child, idx) => {
                child.animate(
                  [{ opacity: 0.82, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }],
                  { duration: 460, delay: Math.min(idx * 55, 220), easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                );
              });
            }
          });
        },
        { threshold: 0.08 }
      );
      sections.forEach((sec) => revealObserver.observe(sec));
      window.addEventListener('pagehide', () => revealObserver.disconnect(), { once: true });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHeroCarousel();
    initToolsPopover();
    initHeaderModeSwitch();
    initSecondaryTerminalTrigger();
    initScrollProgress();
    initActiveNavTracking();
    initAiDiscovery();
    initCaseStudyTOC();
  });
})();
