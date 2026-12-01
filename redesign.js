/**
 * GOKUL LABS — Reference-Accurate Interaction Controller
 * Handles:
 *  - Minimal Editorial Tools Popover (#tools-toggle-btn / #tools-popover)
 *  - Pointer-responsive 3D Orbital Ring inside Hero Stage
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    // 1. Tools Popover Toggle
    const toolsBtn = document.getElementById('tools-toggle-btn');
    const toolsPopover = document.getElementById('tools-popover');

    if (toolsBtn && toolsPopover) {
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

    // 2. Subtle Pointer Parallax on Hero Orbital Ring
    const stage = document.querySelector('.avi-hero-stage');
    const ring = document.querySelector('.orbital-ring');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (stage && ring && !reduced) {
      stage.addEventListener('pointermove', (e) => {
        if (window.innerWidth < 960) return;
        const rect = stage.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        ring.style.transform = `rotateY(${nx * 8}deg) rotateX(${-ny * 4}deg)`;
      });
      stage.addEventListener('pointerleave', () => {
        ring.style.transform = '';
      });
    }
  });
})();
