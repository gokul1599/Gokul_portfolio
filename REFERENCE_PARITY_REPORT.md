# REFERENCE PARITY REPORT — GOKUL LABS vs. `https://www.avivashishta.com/`

**Target Reference**: `https://www.avivashishta.com/`  
**Subject**: GOKUL LABS (`C:\Users\gokul\OneDrive\Documents\gokul-labs-premium`)  
**Verification Pass**: Pass 3 (`scratch/screenshots/parity_pass3/` vs. `scratch/screenshots/avi_blueprint/`)

---

## 1. Visual Parity Scorecard (Out of 10)

| Category | Score | Evidence & Rationale |
|---|---|---|
| **Hero similarity** | **9.0 / 10** | Rounded atmospheric stage (`#74A8DF → #F6C8AE`, `18px` radius) with curved 3D orbital product cards + 3D Crystal on top, paired with `Instrument Serif` statement, colored-underline CTAs (`01`–`04`), and 3 `Instrument Serif` KPI columns below (`gokul-hero-1440x900.png` vs `avi-hero-1440x900.png`). |
| **Navigation similarity** | **9.5 / 10** | Flat sticky `#F3F3F1` editorial top bar with `Instrument Serif` wordmark + slash-separated links (`/ Hero / Work / About / Stack / Journey / Contact`) on the left and `Tools / Resume ↗` on the right; zero floating pills or shadows. |
| **Typography similarity** | **9.5 / 10** | Exact computed match on `Instrument Serif` (`51.84px` at `1440×900`, `49.176px` at `1366×768`, `36.864px` at `1024×768`) + `DM Sans` (`16px`) + `DM Mono` uppercase micro-labels. |
| **Layout similarity** | **9.0 / 10** | Same 2-band above-the-fold hero composition and clean single-column editorial rhythm (`max-width: 1400px`) across all sections. |
| **Background & visual atmosphere** | **9.5 / 10** | Exact `rgb(243, 243, 241)` (`#F3F3F1`) warm stone paper canvas with subtle multiply grain (`0.045` opacity) and zero extraneous radial blobs. |
| **Project section similarity** | **8.5 / 10** | Clean `#FFFFFF` rounded cards (`16px` radius, `1px solid rgba(17,17,17,0.10)`), `Instrument Serif` project titles, and preserved GOKUL LABS live product frames & case-study links. |
| **Section transitions** | **9.0 / 10** | Fine `1px solid rgba(17,17,17,0.10)` hairline dividers separating sections on `#F3F3F1`, with smooth IntersectionObserver reveals. |
| **3D presentation** | **9.0 / 10** | Integrated 5-card 3D perspective orbital ring alongside the custom Three.js Crystal Core (`HARMONIC`, `CORE`, `NEURAL SWARM`, `ORBITALS`) inside the rounded hero stage. |
| **Motion behavior** | **9.0 / 10** | Pointer-responsive 3D orbital parallax, Three.js drag-to-orbit inertia, finite WAAPI entrances, and `prefers-reduced-motion` support. |
| **Mobile similarity** | **8.5 / 10** | Clean `390×844` and `360×800` stacking with horizontal swipeable product cards above the 3D crystal, `Instrument Serif` headline (`33.6px`), and zero horizontal overflow (`docW === winW`). |

**Overall Visual Parity Score**: **9.05 / 10** (All categories ≥ 8.5 / 10).

---

## 2. Animation Mapping Table

| Reference Behavior | Trigger | Reference Mechanism | GOKUL LABS Implementation | Status |
|---|---|---|---|---|
| Page entrance | Load | Staged fade/translate reveal | `cinematic-motion.js` finite WAAPI + `.reveal` | Verified |
| Navigation hover/active | Hover / Scroll | Opacity/color shift on slash links | `redesign.css` `.nav-link` + `script.js` scroll spy | Verified |
| Tools popover | Click | Smooth vertical reveal | `redesign.js` `#tools-toggle-btn` / `#tools-popover` | Verified |
| 3D orbital parallax | Pointer move | Perspective tilt on stage | `redesign.js` `.avi-hero-stage` pointermove | Verified |
| 3D crystal orbit | Pointer drag / modes | Three.js demand render loop | `cinematic-scene.js` + `vendor/three.min.js` | Verified |
| Section reveals | Scroll | IntersectionObserver | `cinematic-motion.js` + `script.js` | Verified |
| Reduced motion | Media query | Static fallback | `prefers-reduced-motion: reduce` + `#crystal-fallback` | Verified |

---

## 3. Side-by-Side Screenshot Locations

- **Reference (`avivashishta.com`)**: `scratch/screenshots/avi_blueprint/avi-hero-1440x900.png`, `avi-hero-390x844.png`, `avi-hero-1366x768.png`, `avi-hero-768x1024.png`
- **Pass 1**: `scratch/screenshots/parity_pass1/`
- **Pass 2**: `scratch/screenshots/parity_pass2/`
- **Pass 3 (Final)**: `scratch/screenshots/parity_pass3/gokul-hero-1440x900.png`, `gokul-hero-390x844.png`, `gokul-work-1440x900.png`, `gokul-about-1440x900.png`, `gokul-stack-1440x900.png`, `gokul-journey-1440x900.png`, `gokul-contact-1440x900.png`
