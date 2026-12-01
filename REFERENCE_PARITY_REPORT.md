# REFERENCE PARITY REPORT — GOKUL LABS vs. `https://www.avivashishta.com/`

**Target Reference**: `https://www.avivashishta.com/`  
**Subject**: GOKUL LABS (`github.com/gokul1599/Gokul_portfolio`)  
**Visual Evidence**: `artifacts/visual-parity/` (`reference/`, `gokul-before/`, `gokul-after/`, `desktop/`, `tablet/`, `mobile/`)

---

## 1. Visual Parity & Contrast Improvements Completed

- **Unified Atmospheric Hero Stage (`.avi-hero-stage`)**: Removed the split dark-grey container around `.hero-artifact-hud` so the Three.js Crystal Core floats directly on the unified `#6EA3DC → #F6C8AE` sky-to-peach canvas alongside the 5 curved 3D perspective product cards.
- **WCAG 2.2 AA Contrast Repair (`tests/visual/contrast-audit.js`)**:
  - Darkened `--ink-muted` from `#767676` (`4.09:1`) to `#595959` (`6.3:1` on `#F3F3F1`, `7.0:1` on `#FFFFFF`).
  - Eliminated black-on-dark text bugs in `.now-col`, `.work-statement-banner`, `.doctrine-next-anchor`, and case-study `.risk-tier-card` / `.cs-*` surfaces.
  - Scoped dark-surface tokens explicitly to `.project-browser-frame` and `.terminal-overlay` / `.terminal-window`.
  - Removed legacy `#a3e635` lime-green leaks on light surfaces.
  - Verified **1541 / 1541** visible text elements pass WCAG 2.2 AA (`0` failures across all 6 routes and the open terminal).

---

## 2. Section-by-Section Comparison

| Area | Reference (`avivashishta.com`) | GOKUL LABS (`gokul-after/`) |
|---|---|---|
| **Navigation** | Flat sticky `#F3F3F1` bar, `Instrument Serif` wordmark + slash links | Matches: `GOKUL LABS / Hero / Work / About / Stack / Journey / Contact` + `Tools / Resume ↗` |
| **Hero Stage** | Full-width rounded sky-to-peach stage with curved 3D cards | Matches: unified rounded `#6EA3DC → #F6C8AE` stage with 5 curved 3D product cards + transparent 3D Crystal |
| **Typography** | `Instrument Serif` (`51.84px` at `1440×900`) + sans + mono | Exact match (`51.84px` `Instrument Serif`, `16px` `DM Sans`, `DM Mono`) |
| **Hero Footer** | Serif statement with colored underlines + 3 serif stat columns | Matches: `I build intelligent experiences.` + colored-underline CTAs (`01`–`04`) + 3 factual KPI columns |
| **Sections & Case Studies** | Clean `#F3F3F1` paper + `#FFFFFF` surfaces | Matches across `#work`, `#lab`, `#about`, `#stack`, `#journey`, `#contact`, and all 5 `work/*/index.html` routes |
| **Responsive** | Clean mobile stacking, zero overflow | Verified `0` horizontal overflow across `1440×900`, `1366×768`, `1024×768`, `768×1024`, `390×844`, `360×800`, `320×700` |
