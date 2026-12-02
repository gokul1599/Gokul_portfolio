/**
 * GOKUL LABS — Reference-Accurate Creative Engineering Controller
 * Handles:
 *  1. Procedural Atmospheric Sky & Golden-Peach Cloud Canvas (#hero-sky-canvas)
 *  2. Concave 3D Perspective Project Carousel (drag, wheel, keyboard, prev/next, touch)
 *  3. Header Experience / Read mode switch synced with #mode-toggle-btn
 *  4. Minimal Editorial Tools Popover (#tools-toggle-btn / #tools-popover)
 */
(function () {
  'use strict';

  function initHeroSkyCanvas() {
    const canvas = document.getElementById('hero-sky-canvas');
    if (!canvas || canvas.closest('.hero-sculptural-stage')) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const clouds = [
      { x: 0.08, y: 0.88, r: 210, speed: 0.004, tone: 'ivory' },
      { x: 0.22, y: 0.92, r: 260, speed: 0.003, tone: 'champagne' },
      { x: 0.38, y: 0.95, r: 230, speed: 0.0035, tone: 'ivory' },
      { x: 0.56, y: 0.91, r: 280, speed: 0.0028, tone: 'champagne' },
      { x: 0.74, y: 0.87, r: 250, speed: 0.0038, tone: 'ivory' },
      { x: 0.90, y: 0.82, r: 270, speed: 0.0032, tone: 'champagne' },
      { x: 0.14, y: 0.78, r: 150, speed: 0.005, tone: 'sage' },
      { x: 0.84, y: 0.68, r: 190, speed: 0.0045, tone: 'sage' },
      { x: 0.66, y: 0.76, r: 170, speed: 0.0042, tone: 'sage' },
      { x: 0.45, y: 0.84, r: 185, speed: 0.0036, tone: 'sage' }
    ];

    const motes = Array.from({ length: 16 }, (_, i) => ({
      x: (i * 0.063 + 0.03) % 1,
      y: (i * 0.083 + 0.08) % 0.85,
      size: 2.0 + (i % 4) * 1.0,
      vx: 0.006 + (i % 3) * 0.0025,
      vy: 0.0035 + (i % 2) * 0.002,
      rot: (i * 0.7) % Math.PI,
      color: i % 3 === 0 ? 'rgba(255, 250, 240, 0.72)' : i % 3 === 1 ? 'rgba(238, 217, 191, 0.65)' : 'rgba(214, 222, 211, 0.62)'
    }));

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(0);
    }

    function drawCloudPuff(cx, cy, r, tone) {
      const grad = ctx.createRadialGradient(cx, cy - r * 0.25, r * 0.08, cx, cy, r);
      if (tone === 'champagne') {
        grad.addColorStop(0, 'rgba(255, 251, 244, 0.86)');
        grad.addColorStop(0.45, 'rgba(242, 225, 200, 0.70)');
        grad.addColorStop(0.80, 'rgba(238, 217, 191, 0.30)');
        grad.addColorStop(1, 'rgba(238, 217, 191, 0)');
      } else if (tone === 'ivory') {
        grad.addColorStop(0, 'rgba(255, 253, 249, 0.84)');
        grad.addColorStop(0.5, 'rgba(243, 238, 228, 0.62)');
        grad.addColorStop(0.82, 'rgba(234, 227, 214, 0.28)');
        grad.addColorStop(1, 'rgba(234, 227, 214, 0)');
      } else {
        grad.addColorStop(0, 'rgba(247, 249, 245, 0.56)');
        grad.addColorStop(0.55, 'rgba(225, 226, 215, 0.34)');
        grad.addColorStop(1, 'rgba(225, 226, 215, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function draw(tSec) {
      // 1. Warm editorial sage-to-champagne backdrop
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#D6DED3');
      sky.addColorStop(0.34, '#E1E2D7');
      sky.addColorStop(0.68, '#EAE3D6');
      sky.addColorStop(1, '#EED9BF');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // 2. Soft natural sunlit upper-right diffusion
      ctx.save();
      const sunGlow = ctx.createRadialGradient(width * 0.78, height * 0.24, 20, width * 0.78, height * 0.24, width * 0.55);
      sunGlow.addColorStop(0, 'rgba(255, 250, 240, 0.42)');
      sunGlow.addColorStop(0.6, 'rgba(244, 234, 218, 0.16)');
      sunGlow.addColorStop(1, 'rgba(244, 234, 218, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // 3. Layered billowing cumulus clouds
      const scale = Math.max(0.65, width / 1360);
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        const drift = Math.sin(tSec * c.speed * 18 + i) * 18;
        const cx = ((c.x * width + tSec * c.speed * width * 0.35) % (width + c.r * 2)) - c.r * 0.5 + drift;
        const cy = c.y * height;
        const r = c.r * scale;
        drawCloudPuff(cx, cy, r, c.tone);
        drawCloudPuff(cx - r * 0.42, cy + r * 0.14, r * 0.72, c.tone);
        drawCloudPuff(cx + r * 0.45, cy + r * 0.12, r * 0.76, c.tone);
      }

      // 4. Subtle drifting atmospheric light motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const mx = ((m.x + tSec * m.vx * 0.45) % 1.06 - 0.03) * width;
        const my = ((m.y + Math.sin(tSec * 0.6 + i) * 0.02 + tSec * m.vy * 0.12) % 0.92) * height;
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(m.rot + tSec * 0.35);
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, m.size * 1.4, m.size * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    let startTs = 0;
    function loop(ts) {
      if (reducedMotion.matches || document.documentElement.dataset.mode === 'read' || document.hidden) {
        rafId = 0;
        return;
      }
      if (!startTs) startTs = ts;
      draw((ts - startTs) / 1000);
      rafId = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (!reducedMotion.matches && document.documentElement.dataset.mode !== 'read') {
      rafId = requestAnimationFrame(loop);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && !rafId && !reducedMotion.matches && document.documentElement.dataset.mode !== 'read') {
        rafId = requestAnimationFrame(loop);
      }
    });
  }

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
    if (!navLinks.length || !('IntersectionObserver' in window)) return;

    const sections = navLinks
      .map((link) => {
        const id = link.getAttribute('href').slice(1);
        const el = document.getElementById(id);
        return el ? { id, el, link } : null;
      })
      .filter(Boolean);
    if (!sections.length) return;

    const setActive = (activeId) => {
      sections.forEach(({ id, link }) => {
        const isActive = id === activeId;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length) {
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    sections.forEach(({ el }) => observer.observe(el));
    window.addEventListener('pagehide', () => observer.disconnect(), { once: true });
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
    initHeroSkyCanvas();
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
