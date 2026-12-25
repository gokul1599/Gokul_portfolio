/**
 * GOKUL LABS — Living Digital Architecture Engine v8.5
 * 
 * Production-Grade Interactive System:
 *  - Signature 3D Living Digital Artifact (Three.js WebGL)
 *  - Restrained, Purposeful Motion (Almost still at rest, controlled scroll evolution)
 *  - Scroll-Driven Architectural State Machine (Hero -> Work -> About -> Stack -> Journey -> Contact)
 *  - Interactive Case Study Drawer Architecture (What, Why, How, Intelligence, Engineering, Experience)
 *  - Technical Stack Layer Resonance
 *  - Performance & Battery Optimization (DPR capped at 1.75, Page Visibility pausing, WebGL Fallback, prefers-reduced-motion)
 */

(function () {
  "use strict";

  /* ============================================================
     1. DOM UTILITIES & MATH HELPERS
     ============================================================ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
  let isReadModeActive = false;

  /* ============================================================
     CENTRALIZED SCROLL LOCK & ACCESSIBLE FOCUS MANAGER
     Tracks active modals/drawers using a Set. Only restores scrolling
     when all overlays have unlocked. Restores trigger focus on close.
     ============================================================ */
  const ScrollLock = {
    locks: new Set(),
    lastFocused: new Map(),
    lock(id) {
      if (document.activeElement) {
        this.lastFocused.set(id, document.activeElement);
      }
      this.locks.add(id);
      document.body.style.overflow = "hidden";
    },
    unlock(id) {
      this.locks.delete(id);
      if (this.locks.size === 0) {
        document.body.style.overflow = "";
      }
      const prev = this.lastFocused.get(id);
      if (prev && typeof prev.focus === "function") {
        try { prev.focus(); } catch (err) {}
      }
      this.lastFocused.delete(id);
    },
    isLocked() {
      return this.locks.size > 0;
    }
  };

  // Keep keyboard navigation inside the most recently opened dialog.
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const id = Array.from(ScrollLock.locks).pop();
    const dialog = id === "mobile-nav" ? document.getElementById("navbar") : id && document.getElementById(id);
    if (!dialog || (id !== "mobile-nav" && dialog.getAttribute("role") !== "dialog")) return;
    const focusable = Array.from(dialog.querySelectorAll('a[href], button, input, select, textarea, [tabindex]'))
      .filter((el) => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length > 0);
    if (!focusable.length) { event.preventDefault(); return; }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const outside = !dialog.contains(document.activeElement);
    if (outside || (event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    }
  });

  /* ============================================================
     2. ACCESSIBLE SCROLL REVEAL (Zero Content Blocking)
     ============================================================ */
  function initScrollReveal() {
    const reveals = $$(".reveal, .reveal-fade, .project-card, .stack-category-card, .timeline-entry");
    
    // Ensure all content is immediately accessible and visible
    reveals.forEach((el) => {
      el.classList.add("visible");
      el.style.opacity = "1";
    });

    if ("IntersectionObserver" in window && !prefersReducedMotion) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("visible");
              entry.target.style.opacity = "1";
              entry.target.style.transform = "none";
            }
          });
        },
        { threshold: 0.08, rootMargin: "40px" }
      );
      reveals.forEach((el) => observer.observe(el));
    }
  }
  initScrollReveal();

  /* ============================================================
     3. LIVE METADATA & LIFEHUB CLOCK
     ============================================================ */
  const yearEl = $("#copyright-year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const lhClockEl = $("#lh-clock-display");
  function updateLifeHubClock() {
    if (!lhClockEl) return;
    const now = new Date();
    let h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, "0");
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    lhClockEl.textContent = `${String(h).padStart(2, "0")}:${m} ${ampm}`;
  }
  updateLifeHubClock();
  setInterval(updateLifeHubClock, 1000);

  /* ============================================================
     4. HEADER, NAVIGATION & SCROLL TRACKING
     ============================================================ */
  const navbar = $("#navbar");
  const progressBar = $("#scroll-progress");
  const navLinks = $$(".nav-link");
  const sections = $$("section[id]");
  const projectCards = $$(".project-card");
  const dockItems = $$(".nav-dock-item");
  const activeWorkIndicator = $("#work-active-indicator");

  let currentSectionId = "hero";
  let globalScrollProgress = 0;

  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    globalScrollProgress = docHeight > 0 ? clamp(scrollTop / docHeight, 0, 1) : 0;

    if (progressBar) {
      progressBar.style.width = `${(globalScrollProgress * 100).toFixed(2)}%`;
    }

    // Header glass transition on scroll
    if (navbar) {
      if (scrollTop > 40) {
        navbar.classList.add("scrolled");
      } else {
        navbar.classList.remove("scrolled");
      }
    }

    // Active Section Tracking
    let foundSection = "hero";
    sections.forEach((sec) => {
      const top = sec.offsetTop - 180;
      const height = sec.offsetHeight;
      if (scrollTop >= top && scrollTop < top + height) {
        foundSection = sec.getAttribute("id") || "hero";
      }
    });

    if (foundSection !== currentSectionId) {
      currentSectionId = foundSection;
      navLinks.forEach((link) => {
        const active = link.getAttribute("data-nav") === currentSectionId;
        link.classList.toggle("active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }

    // Project Navigator Dock Visibility (Visible exclusively within Work section)
    const workSection = $("#work");
    const navDock = $("#project-nav-dock");
    if (workSection && navDock) {
      const workRect = workSection.getBoundingClientRect();
      const inWork = workRect.top <= window.innerHeight * 0.45 && workRect.bottom >= window.innerHeight * 0.15;
      navDock.classList.toggle("visible", inWork);
    }

    // Work Section Sequential Active Tracking for Dock Navigator (closest to viewport center)
    if (projectCards.length > 0) {
      const viewportCenter = window.innerHeight / 2;
      let minDistance = Infinity;
      let activeProjIndex = 0;

      projectCards.forEach((pc, idx) => {
        const pRect = pc.getBoundingClientRect();
        const cardCenter = pRect.top + pRect.height / 2;
        const dist = Math.abs(cardCenter - viewportCenter);
        if (dist < minDistance) {
          minDistance = dist;
          activeProjIndex = idx;
        }
      });

      dockItems.forEach((di, idx) => {
        di.classList.toggle("active", idx === activeProjIndex);
      });

      if (activeWorkIndicator) {
        activeWorkIndicator.textContent = `0${activeProjIndex + 1}`;
      }
    }
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // Smooth Anchor Navigation with Header Offset
  $$("a[href^='#']").forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = $(targetId);
      if (targetEl) {
        e.preventDefault();
        const headerOffset = 76;
        const elementPosition = targetEl.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: elementPosition - headerOffset,
          behavior: prefersReducedMotion ? "auto" : "smooth"
        });

        // Close mobile drawer if open
        if (navDrawer && navDrawer.classList.contains("open")) {
          closeMobileMenu();
        }
      }
    });
  });

  /* ============================================================
     5. MOBILE NAVIGATION DRAWER
     ============================================================ */
  const menuBtn = $("#menu-btn");
  const navDrawer = $("#mobile-nav");

  function openMobileMenu() {
    if (!menuBtn || !navDrawer) return;
    menuBtn.classList.add("active");
    menuBtn.setAttribute("aria-expanded", "true");
    navDrawer.classList.add("open");
    navDrawer.setAttribute("aria-hidden", "false");
    ScrollLock.lock("mobile-nav");
    const firstLink = navDrawer.querySelector("a");
    if (firstLink) firstLink.focus();
  }

  window.addEventListener("resize", () => {
    if (window.innerWidth > 960 && navDrawer && navDrawer.classList.contains("open")) closeMobileMenu();
  });

  function closeMobileMenu() {
    if (!menuBtn || !navDrawer) return;
    menuBtn.classList.remove("active");
    menuBtn.setAttribute("aria-expanded", "false");
    navDrawer.classList.remove("open");
    navDrawer.setAttribute("aria-hidden", "true");
    ScrollLock.unlock("mobile-nav");
  }

  if (menuBtn && navDrawer) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navDrawer.classList.contains("open");
      if (isOpen) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    });

    window.closeMobileMenu = closeMobileMenu;
    window.openMobileMenu = openMobileMenu;

    const mBtnTerminal = $("#m-btn-terminal");
    const mBtnSound = $("#m-btn-sound");
    const mBtnCmd = $("#m-btn-cmd");
    const mBtnRecruiter = $("#m-btn-recruiter");
    const mBtnMode = $("#m-btn-mode");

    if (mBtnTerminal) {
      mBtnTerminal.addEventListener("click", () => {
        closeMobileMenu();
        if (window.openTerminal) window.openTerminal();
      });
    }
    if (mBtnSound) {
      mBtnSound.addEventListener("click", () => {
        if (window.GokulAudio) window.GokulAudio.toggle();
      });
    }
    if (mBtnCmd) {
      mBtnCmd.addEventListener("click", () => {
        closeMobileMenu();
        if (window.openCommandPalette) window.openCommandPalette();
      });
    }
    if (mBtnRecruiter) {
      mBtnRecruiter.addEventListener("click", () => {
        closeMobileMenu();
        if (window.openRecruiterModal) window.openRecruiterModal();
      });
    }
    if (mBtnMode) {
      mBtnMode.addEventListener("click", () => {
        if (window.toggleExperienceMode) window.toggleExperienceMode();
      });
    }
  }

  /* ============================================================
     6. RESTRAINED MINIMAL CURSOR & MAGNETIC BUTTONS (Desktop)
     ============================================================ */
  // Preserve the native cursor. Magnetic buttons run only during pointer input.
  if (!isTouch && !prefersReducedMotion) {
    $$(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("pointermove", (event) => {
        const rect = btn.getBoundingClientRect();
        btn.style.transform = `translate(${((event.clientX - rect.left - rect.width / 2) * .1).toFixed(1)}px, ${((event.clientY - rect.top - rect.height / 2) * .1).toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }

  /* ============================================================
     7. SIGNATURE 3D LIVING DIGITAL ARTIFACT (Three.js WebGL)
     ============================================================ */
  let artifactShaderUniforms = {
    transmission: 0.88,
    roughness: 0.08,
    ior: 1.55,
    metalness: 0.15
  };

  let updateArtifactMaterial = null;
  let highlightArtifactLayer = null;

  /* ============================================================
     8. CASE STUDY MODAL DRAWER SYSTEM
     ============================================================ */
  const modalBackdrop = $("#case-study-modal");
  const modalDrawer = $("#case-study-drawer");
  const drawerContent = $("#drawer-dynamic-content");
  const drawerCloseBtn = $("#drawer-close-btn");

  function openCaseStudy(projectId) {
    if (!window.PROJECTS || !modalBackdrop || !drawerContent) return;
    const project = window.PROJECTS.find((p) => p.id === projectId);
    if (!project) return;

    const cs = project.caseStudy || {};

    let sourceBtnHtml = "";
    if (project.githubUrl) {
      sourceBtnHtml = `
        <a href="${project.githubUrl}" target="_blank" rel="noopener noreferrer" class="modal-cta-btn secondary">
          <svg viewBox="0 0 16 16" fill="currentColor" class="btn-icon" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8a8.01 8.01 0 005.47 7.59c.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>
          <span>VIEW REPOSITORY</span>
        </a>
      `;
    }

    drawerContent.innerHTML = `
      <div class="modal-project-header">
        <div class="modal-meta-row">
          <span class="modal-num-badge">PROJECT ${project.number}</span>
          <span class="modal-cat">${project.category}</span>
          <span class="modal-year">${project.year}</span>
        </div>
        <h2 class="modal-title">${project.name}</h2>
        <p class="modal-subtitle">${project.subtitle}</p>
        <p class="modal-tagline">“${project.tagline}”</p>
      </div>

      <div class="modal-body-sections">
        <section class="modal-cs-block">
          <div class="cs-heading">01 // WHAT WAS BUILT</div>
          <p class="cs-text">${cs.what || cs.product || project.description}</p>
        </section>

        <section class="modal-cs-block">
          <div class="cs-heading">02 // WHY IT MATTERS (THE PROBLEM)</div>
          <p class="cs-text">${cs.why || cs.problem || ""}</p>
        </section>

        <section class="modal-cs-block">
          <div class="cs-heading">03 // HOW IT WAS APPROACHED</div>
          <p class="cs-text">${cs.how || ""}</p>
        </section>

        <section class="modal-cs-block">
          <div class="cs-heading">04 // WHERE AI &amp; MODELS CONTRIBUTE</div>
          <p class="cs-text">${cs.intelligence || ""}</p>
        </section>

        <section class="modal-cs-block">
          <div class="cs-heading">05 // SYSTEMS &amp; ENGINEERING ARCHITECTURE</div>
          <p class="cs-text">${cs.engineering || ""}</p>
          <div class="modal-tech-pills">
            ${(project.technologies || []).map((t) => `<span class="tech-pill">${t}</span>`).join("")}
          </div>
        </section>

        <section class="modal-cs-block">
          <div class="cs-heading">06 // INTERACTION &amp; USER EXPERIENCE</div>
          <p class="cs-text">${cs.experience || ""}</p>
        </section>
      </div>

      <div class="modal-footer-actions">
        <a href="${project.liveUrl}" target="_blank" rel="noopener noreferrer" class="modal-cta-btn primary">
          <span>EXPLORE LIVE PRODUCT</span>
          <svg viewBox="0 0 12 12" fill="none" class="btn-arrow" aria-hidden="true"><path d="M2.5 9.5L9.5 2.5M9.5 2.5H4M9.5 2.5V8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </a>
        ${sourceBtnHtml}
      </div>
    `;

    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    ScrollLock.lock("case-study-modal");
    if (drawerCloseBtn) {
      setTimeout(() => drawerCloseBtn.focus(), 50);
    }
  }

  function closeCaseStudy() {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    ScrollLock.unlock("case-study-modal");
  }

  window.openCaseStudy = openCaseStudy;
  window.closeCaseStudy = closeCaseStudy;

  // Event delegation for all current and dynamic case study buttons
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open-study]");
    if (btn) {
      const pId = btn.getAttribute("data-open-study");
      if (pId) openCaseStudy(pId);
    }
  });

  if (drawerCloseBtn) {
    drawerCloseBtn.addEventListener("click", closeCaseStudy);
  }

  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", (e) => {
      if (e.target === modalBackdrop) closeCaseStudy();
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (modalBackdrop && modalBackdrop.classList.contains("open")) {
        closeCaseStudy();
      }
      if (navDrawer && navDrawer.classList.contains("open")) {
        closeMobileMenu();
      }
    }
  });


  /* ============================================================
     10. STACK LAYER RESONANCE WITH 3D ARTIFACT
     ============================================================ */
  const stackCards = $$(".stack-category-card");
  stackCards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      const targetLayer = card.getAttribute("data-layer-target");
      if (targetLayer && highlightArtifactLayer) {
        highlightArtifactLayer(targetLayer);
      }
    });

    card.addEventListener("mouseleave", () => {
      if (highlightArtifactLayer) highlightArtifactLayer(null);
    });
  });

  /* ============================================================
     11. DYNAMIC NOW SECTION HYDRATION (From data/now.js)
     ============================================================ */
  function initNowSection() {
    if (typeof window === "undefined" || !window.NOW_STATUS) return;
    const nowGrid = $(".now-grid");
    const dateEl = $("#now-updated-date");
    if (dateEl && window.NOW_STATUS.lastUpdated) {
      dateEl.textContent = `UPDATED ${window.NOW_STATUS.lastUpdated}`;
    }
    if (nowGrid && Array.isArray(window.NOW_STATUS.columns)) {
      nowGrid.innerHTML = window.NOW_STATUS.columns.map((col, idx) => `
        <div class="now-col ${idx === window.NOW_STATUS.columns.length - 1 ? 'highlight-col' : ''}">
          <span class="now-col-label">${col.label}</span>
          <p class="now-col-val">${col.value}</p>
          ${col.detail ? `<p class="now-col-detail" style="font-size: 12px; color: var(--text-muted); margin-top: 6px; line-height: 1.5;">${col.detail}</p>` : ''}
        </div>
      `).join("");
    }
  }
  initNowSection();

  /* ============================================================
     12. DEVYATRA INTERACTIVE GEOSPATIAL ATLAS & AI PLANNER
     ============================================================ */
  function initDevYatraInteractive() {
    const explorerBtn = $("#dy-tab-explorer-btn");
    const plannerBtn = $("#dy-tab-planner-btn");
    const explorerView = $("#dy-view-explorer");
    const plannerView = $("#dy-view-planner");

    if (explorerBtn && plannerBtn && explorerView && plannerView) {
      function switchDevYatraTab(tab) {
        if (tab === "explorer") {
          explorerBtn.classList.add("active");
          explorerBtn.setAttribute("aria-selected", "true");
          plannerBtn.classList.remove("active");
          plannerBtn.setAttribute("aria-selected", "false");
          explorerView.style.display = "grid";
          plannerView.style.display = "none";
        } else {
          plannerBtn.classList.add("active");
          plannerBtn.setAttribute("aria-selected", "true");
          explorerBtn.classList.remove("active");
          explorerBtn.setAttribute("aria-selected", "false");
          plannerView.style.display = "grid";
          explorerView.style.display = "none";
        }
      }

      explorerBtn.addEventListener("click", () => switchDevYatraTab("explorer"));
      plannerBtn.addEventListener("click", () => switchDevYatraTab("planner"));

      const dyTabs = [explorerBtn, plannerBtn];
      dyTabs.forEach((tab, index) => {
        tab.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            const nextIndex = (index + 1) % dyTabs.length;
            dyTabs[nextIndex].focus();
            dyTabs[nextIndex].click();
          }
        });
      });
    }

    const catChips = $$(".dy-cat-chip");
    const categoryLabel = $("#dy-places-category-label");
    const countLabel = $("#dy-places-count-label");
    const placesList = $("#dy-places-list");
    const placeInspector = $("#dy-place-inspector");

    if (typeof window.DEVYATRA_PLACES === "undefined" || !placesList || !placeInspector) return;

    let activeCategory = "SACRED";
    let activePlaceId = "tirumala-venkateswara";

    function renderPlacesList(category) {
      const filtered = window.DEVYATRA_PLACES.filter((p) => p.category === category);
      if (categoryLabel) {
        const catObj = (window.DEVYATRA_CATEGORIES || []).find((c) => c.id === category);
        categoryLabel.textContent = catObj ? `${catObj.label.toUpperCase()} ATLAS` : `${category} ATLAS`;
      }
      if (countLabel) {
        countLabel.textContent = `${filtered.length} PLACES`;
      }

      placesList.innerHTML = filtered.map((place) => `
        <button class="dy-place-item ${place.id === activePlaceId ? 'active' : ''}" data-place-id="${place.id}" type="button">
          <span class="dy-item-name">${place.name}</span>
          <span class="dy-item-sub">${place.district ? place.district + ', ' : ''}${place.state}</span>
        </button>
      `).join("");

      $$(".dy-place-item", placesList).forEach((btn) => {
        btn.addEventListener("click", () => {
          activePlaceId = btn.getAttribute("data-place-id");
          $$(".dy-place-item", placesList).forEach((b) => b.classList.toggle("active", b === btn));
          const selected = window.DEVYATRA_PLACES.find((p) => p.id === activePlaceId);
          if (selected) renderPlaceInspector(selected);
        });
      });
    }

    function renderPlaceInspector(p) {
      if (!p) return;
      const provStatus = (p.verificationStatus || "TRUSTED_SOURCE").toLowerCase();
      const provTag = (p.verificationStatus || "TRUSTED_SOURCE").replace(/_/g, " ");

      placeInspector.innerHTML = `
        <div class="dy-insp-header">
          <div class="dy-insp-title-box">
            <h4>${p.name}</h4>
            ${p.nativeName ? `<div class="dy-insp-native">${p.nativeName}</div>` : ""}
            <div class="dy-insp-meta-chips">
              <span class="dy-meta-chip">${p.state}</span>
              ${p.district ? `<span class="dy-meta-chip">${p.district}</span>` : ""}
              ${p.elevation ? `<span class="dy-meta-chip">Elev: ${p.elevation}</span>` : ""}
              <span class="dy-meta-chip">${p.lat.toFixed(4)}°N, ${p.lng.toFixed(4)}°E</span>
            </div>
          </div>
          <span class="dy-provenance-tag ${provStatus}">${provTag}</span>
        </div>

        <p class="dy-insp-body">${p.description}</p>

        <div class="dy-insp-specs-grid">
          <div class="dy-spec-item">
            <span class="dy-spec-label">TRADITION / HERITAGE</span>
            <span class="dy-spec-val">${p.tradition || "National Heritage Monument"}</span>
          </div>
          <div class="dy-spec-item">
            <span class="dy-spec-label">ARCHITECTURE / GEOLOGY</span>
            <span class="dy-spec-val">${p.architecture || "Natural Landform / Rock formation"}</span>
          </div>
          <div class="dy-spec-item">
            <span class="dy-spec-label">ACCESS / TIMINGS</span>
            <span class="dy-spec-val">${p.timings || "Open during regular daylight hours"}</span>
          </div>
          <div class="dy-spec-item">
            <span class="dy-spec-label">PROTOCOL / DRESS CODE</span>
            <span class="dy-spec-val">${p.dressCode || "Modest attire recommended"}</span>
          </div>
        </div>

        ${p.highlights && p.highlights.length ? `
          <div class="dy-insp-highlights">
            <span class="dy-hl-label">SIGNIFICANT HIGHLIGHTS</span>
            <ul class="dy-hl-list">
              ${p.highlights.map((h) => `<li>${h}</li>`).join("")}
            </ul>
          </div>
        ` : ""}

        <div class="dy-insp-footer">
          <span class="dy-source-meta">SOURCE: ${p.sourceName || "Official Gazette / Archaeological Survey"}</span>
          ${p.sourceUrl ? `
            <a href="${p.sourceUrl}" target="_blank" rel="noopener noreferrer" class="dy-source-link">
              <span>OFFICIAL PORTAL</span>
              <span>↗</span>
            </a>
          ` : ""}
        </div>
      `;
    }

    catChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        catChips.forEach((c) => {
          c.classList.remove("active");
          c.setAttribute("aria-selected", "false");
          c.setAttribute("aria-pressed", "false");
        });
        chip.classList.add("active");
        chip.setAttribute("aria-selected", "true");
        chip.setAttribute("aria-pressed", "true");
        activeCategory = chip.getAttribute("data-category") || "SACRED";
        const matching = window.DEVYATRA_PLACES.filter((p) => p.category === activeCategory);
        if (matching.length) {
          activePlaceId = matching[0].id;
          renderPlacesList(activeCategory);
          renderPlaceInspector(matching[0]);
        }
      });
    });

    renderPlacesList("SACRED");
    const initialPlace = window.DEVYATRA_PLACES.find((p) => p.id === "tirumala-venkateswara") || window.DEVYATRA_PLACES[0];
    renderPlaceInspector(initialPlace);

    // Pilgrimage Route Planner Simulator (Portfolio Demo)
    const generateBtn = $("#dy-generate-route-btn");
    const citySelect = $("#dy-plan-city");
    const intentSelect = $("#dy-plan-intent");
    const planPills = $$(".plan-pill");
    const routeTitle = $("#dy-route-title");
    const routeTimeline = $("#dy-route-timeline");

    let planDays = 3;
    planPills.forEach((p) => {
      p.addEventListener("click", () => {
        planPills.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });
        p.classList.add("active");
        p.setAttribute("aria-pressed", "true");
        planDays = parseInt(p.getAttribute("data-days") || "3", 10);
      });
    });

    function generateItinerary() {
      if (!routeTimeline) return;
      const city = citySelect ? citySelect.value : "Hyderabad";
      const intent = intentSelect ? intentSelect.value : "jyotirlinga";

      if (routeTitle) {
        routeTitle.textContent = `${planDays}-Day ${intent.toUpperCase()} Circuit from ${city}`;
      }

      let relevantPlaces = [];
      if (intent === "jyotirlinga") {
        relevantPlaces = window.DEVYATRA_PLACES.filter((p) => p.category === "SACRED" && p.tradition && (p.tradition.includes("Shaivite") || p.tradition.includes("Jyotirlinga")));
      } else if (intent === "vaishnavite") {
        relevantPlaces = window.DEVYATRA_PLACES.filter((p) => p.category === "SACRED" && p.tradition && (p.tradition.includes("Vaishnavite") || p.tradition.includes("Divya Desam")));
      } else if (intent === "heritage") {
        relevantPlaces = window.DEVYATRA_PLACES.filter((p) => p.category === "HERITAGE" || p.category === "CAVES");
      } else {
        relevantPlaces = window.DEVYATRA_PLACES.filter((p) => p.category === "HILLS" || p.category === "WATERFALLS" || p.category === "LAKES" || p.category === "NATURE");
      }

      if (relevantPlaces.length === 0) {
        relevantPlaces = window.DEVYATRA_PLACES.slice(0, planDays);
      }

      const stops = relevantPlaces.slice(0, planDays);

      routeTimeline.innerHTML = stops.map((s, idx) => `
        <div class="route-stop-card">
          <span class="route-day-badge">DAY 0${idx + 1}</span>
          <div class="route-details">
            <h5 class="route-stop-title">${s.name}</h5>
            <p class="route-stop-desc">${(s.description || "").substring(0, 140)}...</p>
            <div class="route-stop-meta">
              <span>📍 ${s.state} (${(s.lat || 0).toFixed(2)}°N, ${(s.lng || 0).toFixed(2)}°E)</span>
              <span>⏰ ${(s.timings || "Standard visiting hours").substring(0, 30)}</span>
              <span>🛡️ ${s.verificationStatus || "VERIFIED"}</span>
            </div>
          </div>
        </div>
      `).join("");
    }

    if (generateBtn) {
      generateBtn.addEventListener("click", generateItinerary);
      generateItinerary();
    }
  }
  initDevYatraInteractive();

  /* ============================================================
     13. COMMAND PALETTE CONTROLLER (Cmd+K / Ctrl+K)
     ============================================================ */
  function initCommandPalette() {
    const paletteBackdrop = $("#command-palette");
    const cmdModal = paletteBackdrop ? $(".cmd-palette-modal", paletteBackdrop) : null;
    const cmdInput = $("#cmd-input");
    const cmdResults = $("#cmd-results");
    const cmdClearBtn = $("#cmd-clear-btn");
    const cmdCloseBtn = $("#cmd-close-btn");
    const cmdCount = $("#cmd-count");
    const cmdCuratedBanner = $("#cmd-curated-banner");
    const cmdInputKbd = $("#cmd-input-kbd");
    const triggerBtn = $("#cmd-trigger-btn");
    const cmdKeyBadge = $("#cmd-kbd-badge");

    // Dynamic OS Key Detection (Mac ⌘K vs Windows/Linux Ctrl K)
    const isMac = typeof navigator !== "undefined" && (
      (navigator.platform && navigator.platform.toUpperCase().includes("MAC")) ||
      (navigator.userAgent && navigator.userAgent.toUpperCase().includes("MAC"))
    );

    if (cmdKeyBadge) {
      cmdKeyBadge.innerHTML = isMac ? "<kbd>⌘</kbd><kbd>K</kbd>" : "<kbd>Ctrl</kbd><kbd>K</kbd>";
    }
    if (cmdInputKbd) {
      cmdInputKbd.textContent = isMac ? "⌘K" : "Ctrl K";
    }
    if (triggerBtn) {
      triggerBtn.setAttribute("title", isMac ? "Command Palette (⌘K)" : "Command Palette (Ctrl+K)");
      triggerBtn.setAttribute("aria-label", isMac ? "Open Command Palette (⌘K)" : "Open Command Palette (Ctrl+K)");
    }

    if (!paletteBackdrop || !cmdInput || !cmdResults) return;

    function updateInputPlaceholder() {
      cmdInput.setAttribute(
        "placeholder",
        window.innerWidth < 520
          ? "Search projects or commands..."
          : "Search projects, navigate, or run an action..."
      );
    }
    updateInputPlaceholder();
    window.addEventListener("resize", updateInputPlaceholder, { passive: true });

    const ICONS = {
      home: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 7.2 8 2.5l5.5 4.7V13.5a.8.8 0 0 1-.8.8H3.3a.8.8 0 0 1-.8-.8V7.2Z"/></svg>`,
      grid: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.2" y="2.2" width="4.8" height="4.8" rx="1"/><rect x="9" y="2.2" width="4.8" height="4.8" rx="1"/><rect x="2.2" y="9" width="4.8" height="4.8" rx="1"/><rect x="9" y="9" width="4.8" height="4.8" rx="1"/></svg>`,
      user: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="5.2" r="2.6"/><path d="M3 13.5c.8-2.4 2.7-3.5 5-3.5s4.2 1.1 5 3.5"/></svg>`,
      layers: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 2.2 5.5 3.1L8 8.4 2.5 5.3 8 2.2Z"/><path d="m2.5 8 5.5 3.1L13.5 8"/><path d="m2.5 10.7 5.5 3.1 5.5-3.1"/></svg>`,
      compass: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="m10.4 5.6-1.4 3.4-3.4 1.4 1.4-3.4 3.4-1.4Z"/></svg>`,
      mail: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3.5" width="12" height="9" rx="1.4"/><path d="m2.5 4.3 5.5 4 5.5-4"/></svg>`,
      shield: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2.1 13 4v3.8c0 3.1-2.1 5.3-5 6.1-2.9-.8-5-3-5-6.1V4l5-1.9Z"/><path d="m6 8.1 1.4 1.4 2.8-2.8"/></svg>`,
      orbit: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="2.2"/><ellipse cx="8" cy="8" rx="6" ry="2.6" transform="rotate(-25 8 8)"/></svg>`,
      check: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="2"/><path d="m5.3 8.2 1.8 1.8 3.6-3.8"/></svg>`,
      globe: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5h6M6 2.8v1.7m-1.5 0c0 2.5 1.8 4.4 3.8 5.2m-.3-5.2c-.5 2-1.8 3.8-3.6 5"/><path d="M9.5 13.2 11.4 8l1.9 5.2m-3.2-1.6h2.6"/></svg>`,
      map: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 3.6 6 2.3l4 1.4 3.5-1.4v10.1L10 13.7l-4-1.4-3.5 1.4V3.6Z"/><path d="M6 2.3v10M10 3.7v10"/></svg>`,
      terminal: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.8" width="12" height="10.4" rx="1.6"/><path d="m4.8 6.4 2.2 1.8-2.2 1.8M8.2 10h2.8"/></svg>`,
      eye: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.8 8s2.3-4.2 6.2-4.2S14.2 8 14.2 8s-2.3 4.2-6.2 4.2S1.8 8 1.8 8Z"/><circle cx="8" cy="8" r="1.8"/></svg>`,
      volume: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.8 6.4h2.5l3.3-2.7v8.6L5.3 9.6H2.8V6.4Z"/><path d="M11 5.6a3.4 3.4 0 0 1 0 4.8"/></svg>`,
      file: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 2.2h5.4L12.5 5.3v8.5a.8.8 0 0 1-.8.8H4a.8.8 0 0 1-.8-.8V3a.8.8 0 0 1 .8-.8Z"/><path d="M9.2 2.2v3.3h3.3M5.5 8.4h5M5.5 10.8h3.5"/></svg>`,
      zap: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.8 2 4 8.8h4L7.2 14 12 7.2H8L8.8 2Z"/></svg>`,
      code: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.6 5 2.4 8l3.2 3M10.4 5l3.2 3-3.2 3M8.9 3.6 7.1 12.4"/></svg>`,
      link: `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10"/></svg>`
    };

    const commands = [
      // 01 — NAVIGATION
      { group: "01 — NAVIGATION", tag: "Section", icon: ICONS.home, curated: false, title: "Home / Hero", desc: "Top of portfolio & identity statement", keywords: "hero home gokul karpurapu intro top", action: () => scrollToSection("hero") },
      { group: "01 — NAVIGATION", tag: "Section", icon: ICONS.grid, curated: true, title: "Selected Work", desc: "Explore all five independently engineered builds", keywords: "work projects builds products portfolio aheadguard", action: () => scrollToSection("work") },
      { group: "01 — NAVIGATION", tag: "Section", icon: ICONS.user, curated: true, title: "About", desc: "Background, mindset, education & philosophy", keywords: "about bio profile scaler bits pilani student", action: () => scrollToSection("about") },
      { group: "01 — NAVIGATION", tag: "Section", icon: ICONS.layers, curated: false, title: "Technical Stack", desc: "Frontend, backend systems, Canvas 2D, and AI models", keywords: "stack skills tech tools technologies languages frameworks", action: () => scrollToSection("stack") },
      { group: "01 — NAVIGATION", tag: "Section", icon: ICONS.compass, curated: false, title: "Journey", desc: "Timeline, Scaler, BITS Pilani & current focus", keywords: "journey timeline experience milestones history education", action: () => scrollToSection("journey") },
      { group: "01 — NAVIGATION", tag: "Section", icon: ICONS.mail, curated: true, title: "Contact", desc: "Email, GitHub, LinkedIn & internship inquiries", keywords: "contact email hire connect message linkedin github", action: () => scrollToSection("contact") },

      // 02 — PROJECTS
      { group: "02 — PROJECTS", tag: "Case Study", icon: ICONS.shield, curated: true, title: "AheadGuard AI", desc: "Evidence-first digital trust & recruitment safety platform", keywords: "aheadguard ahead ai digital trust cybersecurity scam fraud tinyfish sse neon case study", action: () => { closePalette(); openCaseStudy("aheadguard"); } },
      { group: "02 — PROJECTS", tag: "Case Study", icon: ICONS.orbit, curated: true, title: "VALTORA", desc: "Analytical AI co-founder for 12-module venture blueprints", keywords: "valtora startup venture market sizing cofounder groq llm case study", action: () => { closePalette(); openCaseStudy("valtora"); } },
      { group: "02 — PROJECTS", tag: "Case Study", icon: ICONS.check, curated: true, title: "LifeHub", desc: "Personal productivity OS for habits, focus & daily planning", keywords: "lifehub dashboard habits productivity finance calendar appwrite case study", action: () => { closePalette(); openCaseStudy("lifehub"); } },
      { group: "02 — PROJECTS", tag: "Case Study", icon: ICONS.globe, curated: true, title: "Teluguva", desc: "Bilingual English-to-Telugu OCR & voice accessibility tool", keywords: "teluguva telugu ocr tesseract translation audio speech accessibility case study", action: () => { closePalette(); openCaseStudy("teluguva"); } },
      { group: "02 — PROJECTS", tag: "Case Study", icon: ICONS.map, curated: true, title: "DevYatra / Templeora", desc: "Geospatial Indian heritage atlas & pilgrimage route planner", keywords: "devyatra templeora temple temples sacred atlas maps gis route planner case study", action: () => { closePalette(); openCaseStudy("devyatra"); } },
      { group: "02 — PROJECTS", tag: "Case Study", icon: ICONS.code, curated: true, title: "LaunchLens", desc: "Website quality intelligence platform across 6 audit engines", keywords: "launchlens website quality audit playwright lighthouse axe seo security mobile ci github action case study", action: () => { closePalette(); openCaseStudy("launchlens"); } },

      // 03 — INTERACTIVE TOOLS
      { group: "03 — INTERACTIVE TOOLS", tag: "CLI + AI", icon: ICONS.terminal, curated: true, title: "Developer Terminal", desc: "Open interactive CLI shell & grounded AI portfolio assistant", keywords: "terminal cli shell console command grounded ai assistant prompt", action: () => { closePalette(); if (window.openTerminal) window.openTerminal(lastTriggerEl); } },
      { group: "03 — INTERACTIVE TOOLS", tag: "Mode", icon: ICONS.eye, curated: false, title: "Toggle Experience Mode / Read Mode", desc: "Switch between full animated environment and calm Read Mode", keywords: "mode read experience toggle minimal motion theme switch", action: () => { closePalette(); if (window.toggleExperienceMode) window.toggleExperienceMode(); } },
      { group: "03 — INTERACTIVE TOOLS", tag: "Audio", icon: ICONS.volume, curated: false, title: "Toggle Sound Effects", desc: "Enable or mute procedural Web Audio interface haptics", keywords: "audio sound sfx mute volume web audio haptics", action: () => { closePalette(); if (window.GokulAudio) window.GokulAudio.toggle(); } },

      // 04 — QUICK ACTIONS
      { group: "04 — QUICK ACTIONS", tag: "Document", icon: ICONS.file, curated: true, title: "View Résumé", desc: "Open print & ATS-ready developer résumé", keywords: "resume cv pdf print credentials profile", action: () => { closePalette(); window.open("assets/resume/resume.html", "_blank", "noopener,noreferrer"); } },
      { group: "04 — QUICK ACTIONS", tag: "Overview", icon: ICONS.zap, curated: true, title: "Recruiter Quick Scan", desc: "30-second executive summary of credentials & builds", keywords: "recruiter scan 30s summary candidate hire overview", action: () => { closePalette(); if (window.openRecruiterModal) window.openRecruiterModal(); } },
      { group: "04 — QUICK ACTIONS", tag: "External", icon: ICONS.code, curated: false, title: "Open GitHub", desc: "github.com/gokul1599", keywords: "github git code repository repo source open source", action: () => { closePalette(); window.open("https://github.com/gokul1599", "_blank", "noopener,noreferrer"); } },
      { group: "04 — QUICK ACTIONS", tag: "External", icon: ICONS.link, curated: false, title: "Open LinkedIn", desc: "linkedin.com/in/gokul-karpurapu", keywords: "linkedin profile network career connect", action: () => { closePalette(); window.open("https://www.linkedin.com/in/gokul-karpurapu-8b234141b/", "_blank", "noopener,noreferrer"); } },
      { group: "04 — QUICK ACTIONS", tag: "External", icon: ICONS.link, curated: false, title: "Open X", desc: "x.com/gokul_k_12", keywords: "x twitter social profile posts", action: () => { closePalette(); window.open("https://x.com/gokul_k_12", "_blank", "noopener,noreferrer"); } },
      { group: "04 — QUICK ACTIONS", tag: "Email", icon: ICONS.mail, curated: false, title: "Send Email", desc: "gokulkarpurapu@gmail.com", keywords: "email mail send reach out contact get in touch", action: () => { closePalette(); window.location.href = "mailto:gokulkarpurapu@gmail.com"; } }
    ];

    let selectedIndex = 0;
    let filteredCommands = commands.filter((c) => c.curated);
    let lastTriggerEl = null;

    const backgroundNodes = ["#main-content", ".site-header", ".site-footer"];
    function setBackgroundInert(isInert) {
      backgroundNodes.forEach((sel) => {
        const el = $(sel);
        if (!el) return;
        if (isInert) el.setAttribute("inert", "");
        else el.removeAttribute("inert");
      });
    }

    function openPalette(triggerOverride = null) {
      lastTriggerEl = triggerOverride || document.activeElement || triggerBtn;
      updateInputPlaceholder();
      paletteBackdrop.classList.add("open");
      paletteBackdrop.setAttribute("aria-hidden", "false");
      setBackgroundInert(true);
      cmdInput.value = "";
      if (cmdClearBtn) cmdClearBtn.hidden = true;
      filterCommands("");
      ScrollLock.lock("command-palette");
      cmdInput.focus();
      window.requestAnimationFrame(() => cmdInput.focus());
    }

    function closePalette(restoreFocus = true) {
      if (!paletteBackdrop.classList.contains("open")) return;
      paletteBackdrop.classList.remove("open");
      paletteBackdrop.setAttribute("aria-hidden", "true");
      setBackgroundInert(false);
      ScrollLock.unlock("command-palette");
      if (restoreFocus && lastTriggerEl && typeof lastTriggerEl.focus === "function" && document.contains(lastTriggerEl)) {
        lastTriggerEl.focus();
      }
      lastTriggerEl = null;
    }

    window.openCommandPalette = openPalette;
    window.closeCommandPalette = closePalette;

    function scrollToSection(id) {
      const el = $(`#${id}`);
      closePalette(false);
      if (el) {
        const headerOffset = 76;
        const pos = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: pos - headerOffset, behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    }

    function syncActiveOptionUI() {
      const items = $$(".cmd-item", cmdResults);
      items.forEach((item, idx) => {
        const isActive = idx === selectedIndex;
        item.classList.toggle("active", isActive);
        item.setAttribute("aria-selected", String(isActive));
      });
      if (items[selectedIndex]) {
        cmdInput.setAttribute("aria-activedescendant", `cmd-option-${selectedIndex}`);
      } else {
        cmdInput.removeAttribute("aria-activedescendant");
      }
    }

    function renderResults() {
      const hasQuery = cmdInput.value.trim().length > 0;
      if (cmdCuratedBanner) cmdCuratedBanner.hidden = hasQuery;
      if (cmdCount) {
        cmdCount.textContent = hasQuery
          ? `${filteredCommands.length} ${filteredCommands.length === 1 ? "MATCH" : "MATCHES"}`
          : `${filteredCommands.length} CURATED · ${commands.length} TOTAL`;
      }

      if (filteredCommands.length === 0) {
        cmdInput.removeAttribute("aria-activedescendant");
        cmdResults.innerHTML = `
          <div class="cmd-empty">
            <strong>No matching commands or projects</strong>
            Try searching for AheadGuard, VALTORA, LifeHub, Teluguva, DevYatra, LaunchLens, Résumé, or Terminal.
          </div>
        `;
        return;
      }

      let html = "";
      let currentGroup = "";
      filteredCommands.forEach((cmd, idx) => {
        if (cmd.group !== currentGroup) {
          currentGroup = cmd.group;
          html += `<div class="cmd-group-label">${currentGroup}</div>`;
        }
        const isActive = idx === selectedIndex;
        html += `
          <div class="cmd-item ${isActive ? "active" : ""}" id="cmd-option-${idx}" data-cmd-idx="${idx}" role="option" aria-selected="${isActive}">
            <div class="cmd-item-left">
              <span class="cmd-item-icon">${cmd.icon}</span>
              <div class="cmd-item-info">
                <span class="cmd-item-title">${cmd.title}</span>
                <span class="cmd-item-desc">${cmd.desc}</span>
              </div>
            </div>
            <div class="cmd-item-right">
              <span class="cmd-item-tag">${cmd.tag}</span>
              <span class="cmd-item-arrow" aria-hidden="true">→</span>
            </div>
          </div>
        `;
      });
      cmdResults.innerHTML = html;
      cmdInput.setAttribute("aria-activedescendant", `cmd-option-${selectedIndex}`);
    }

    function filterCommands(query) {
      const q = query.trim().toLowerCase();
      if (cmdClearBtn) cmdClearBtn.hidden = q.length === 0;
      if (!q) {
        filteredCommands = commands.filter((c) => c.curated);
      } else {
        const score = (c) => {
          const t = c.title.toLowerCase();
          if (t === q) return 4;
          if (t.startsWith(q)) return 3;
          if (t.includes(q)) return 2;
          return 1;
        };
        filteredCommands = commands
          .filter((c) =>
            c.title.toLowerCase().includes(q) ||
            c.desc.toLowerCase().includes(q) ||
            c.group.toLowerCase().includes(q) ||
            c.tag.toLowerCase().includes(q) ||
            (c.keywords && c.keywords.toLowerCase().includes(q))
          )
          .sort((a, b) => score(b) - score(a));
      }
      selectedIndex = 0;
      renderResults();
    }

    function executeSelected(idx = selectedIndex) {
      if (idx >= 0 && idx < filteredCommands.length && filteredCommands[idx]) {
        filteredCommands[idx].action();
      }
    }

    function ensureActiveItemVisible() {
      const activeEl = $(".cmd-item.active", cmdResults);
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }

    // Event delegation on results list (zero per-item listeners)
    cmdResults.addEventListener("mousemove", (e) => {
      const item = e.target.closest(".cmd-item");
      if (!item) return;
      const idx = parseInt(item.getAttribute("data-cmd-idx") || "-1", 10);
      if (idx >= 0 && idx < filteredCommands.length && idx !== selectedIndex) {
        selectedIndex = idx;
        syncActiveOptionUI();
      }
    });

    cmdResults.addEventListener("click", (e) => {
      const item = e.target.closest(".cmd-item");
      if (!item) return;
      const idx = parseInt(item.getAttribute("data-cmd-idx") || "-1", 10);
      executeSelected(idx);
    });

    cmdInput.addEventListener("input", (e) => {
      filterCommands(e.target.value);
    });

    if (cmdClearBtn) {
      cmdClearBtn.addEventListener("click", () => {
        cmdInput.value = "";
        filterCommands("");
        cmdInput.focus();
      });
    }

    if (cmdCloseBtn) {
      cmdCloseBtn.addEventListener("click", () => closePalette(true));
    }

    // Modal-wide keyboard navigation & focus containment
    paletteBackdrop.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePalette(true);
        return;
      }

      if (e.key === "Tab" && cmdModal) {
        const focusables = $$("button:not([hidden]):not([disabled]), input:not([disabled])", cmdModal);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if (document.activeElement !== cmdInput) return;
      if (filteredCommands.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectedIndex = (selectedIndex + 1) % filteredCommands.length;
        syncActiveOptionUI();
        ensureActiveItemVisible();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectedIndex = (selectedIndex - 1 + filteredCommands.length) % filteredCommands.length;
        syncActiveOptionUI();
        ensureActiveItemVisible();
      } else if (e.key === "Enter") {
        e.preventDefault();
        executeSelected(selectedIndex);
      }
    });

    if (triggerBtn) {
      triggerBtn.addEventListener("click", () => openPalette(triggerBtn));
    }

    paletteBackdrop.addEventListener("click", (e) => {
      if (e.target === paletteBackdrop) closePalette(true);
    });

    window.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (paletteBackdrop.classList.contains("open")) {
          closePalette(true);
        } else {
          openPalette(document.activeElement);
        }
      }
    });
  }
  initCommandPalette();

  /* ============================================================
     14. EXPERIENCE MODE VS. READ MODE CONTROLLER
     ============================================================ */
  function initModeToggle() {
    const modeBtn = $("#mode-toggle-btn");
    const modeLabel = $("#mode-label");

    function applyMode(mode) {
      if (mode === "read") {
        isReadModeActive = true;
        document.documentElement.setAttribute("data-mode", "read");
        if (modeLabel) modeLabel.textContent = "READ MODE";
        try { localStorage.setItem("gl_mode", "read"); } catch (_) { /* Storage can be unavailable. */ }
      } else {
        isReadModeActive = false;
        document.documentElement.setAttribute("data-mode", "experience");
        if (modeLabel) modeLabel.textContent = "EXPERIENCE";
        try { localStorage.setItem("gl_mode", "experience"); } catch (_) { /* Keep the mode usable without persistence. */ }
      }
    }

    let savedMode = "experience";
    try { savedMode = localStorage.getItem("gl_mode") || savedMode; } catch (_) { /* Use the default when storage is blocked. */ }
    applyMode(savedMode);

    if (modeBtn) {
      modeBtn.addEventListener("click", () => {
        applyMode(isReadModeActive ? "experience" : "read");
      });
    }

    window.toggleExperienceMode = function () {
      applyMode(isReadModeActive ? "experience" : "read");
    };
  }
  initModeToggle();

  /* ============================================================
     15. RECRUITER 30-SECOND QUICK SCAN DRAWER
     ============================================================ */
  function initRecruiterQuickView() {
    const recruiterModal = $("#recruiter-modal");
    const quickBtn = $("#recruiter-quick-btn");
    const closeBtn = $("#recruiter-close-btn");

    function openRecruiterModal() {
      if (!recruiterModal) return;
      recruiterModal.classList.add("open");
      recruiterModal.setAttribute("aria-hidden", "false");
      ScrollLock.lock("recruiter-modal");
      if (closeBtn) {
        setTimeout(() => closeBtn.focus(), 50);
      }
    }

    function closeRecruiterModal() {
      if (!recruiterModal) return;
      recruiterModal.classList.remove("open");
      recruiterModal.setAttribute("aria-hidden", "true");
      ScrollLock.unlock("recruiter-modal");
    }

    window.openRecruiterModal = openRecruiterModal;
    window.closeRecruiterModal = closeRecruiterModal;

    if (quickBtn) quickBtn.addEventListener("click", openRecruiterModal);
    if (closeBtn) closeBtn.addEventListener("click", closeRecruiterModal);

    if (recruiterModal) {
      recruiterModal.addEventListener("click", (e) => {
        if (e.target === recruiterModal) closeRecruiterModal();
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && recruiterModal && recruiterModal.classList.contains("open")) {
        closeRecruiterModal();
      }
    });
  }
  initRecruiterQuickView();



  /* ============================================================
     16B. EMAIL COPY TO CLIPBOARD HANDLER
     ============================================================ */
  function initEmailCopy() {
    const btn = $("#btn-copy-email");
    if (!btn) return;

    btn.addEventListener("click", () => {
      const email = btn.getAttribute("data-email") || "gokulkarpurapu@gmail.com";
      const copyText = btn.querySelector(".copy-text");
      const copyFeedback = btn.querySelector(".copy-feedback");

      function showSuccess() {
        btn.classList.add("copied");
        if (copyText) copyText.style.display = "none";
        if (copyFeedback) copyFeedback.style.display = "inline";

        setTimeout(() => {
          btn.classList.remove("copied");
          if (copyText) copyText.style.display = "inline";
          if (copyFeedback) copyFeedback.style.display = "none";
        }, 2200);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showSuccess).catch(() => {
          fallbackCopy(email);
          showSuccess();
        });
      } else {
        fallbackCopy(email);
        showSuccess();
      }
    });

    function fallbackCopy(text) {
      const t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.position = "absolute";
      t.style.left = "-9999px";
      document.body.appendChild(t);
      t.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(t);
    }
  }
  initEmailCopy();

  /* ============================================================
     17. FLOATING BACK TO TOP BUTTON
     ============================================================ */
  function initBackToTop() {
    const btn = $("#back-to-top");
    if (!btn) return;

    window.addEventListener("scroll", () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      btn.classList.toggle("visible", scrollY > 500);
    }, { passive: true });

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }
  initBackToTop();

  /* ============================================================
     17. LOG INITIALIZATION STATUS
     ============================================================ */
  console.log("%cGOKUL LABS %cv9.0 — Living Digital Architecture Engine Active (04 Products)", 
    "color: #a3e635; font-weight: bold; font-family: monospace; font-size: 13px;",
    "color: #94a3b8; font-family: monospace; font-size: 11px;"
  );
})();
