# GOKUL LABS — Repository Cleanup Report

**Workspace:** `C:\Users\gokul\OneDrive\Documents\gokul-labs-premium`  
**Baseline HEAD:** `b61e8b9` (`main`)  

---

## 1. Before vs. After Summary
| Metric | Before | After | Delta |
|---|---:|---:|---:|
| **Total Files** | `328` | `104` | `-224` net (`227` removed, `3` CI/test files added before reports) |
| **Total Image Assets** | `165` | `32` | `-133` unused/duplicate images |
| **Exact SHA-256 Duplicate Groups** | `34`+ (parity copies + 3× `hero-bg` copies) | `0` | **All duplicates eliminated** |
| **Total Storage Footprint** | `104,716.0 KB` (`~102.3 MB`) | `6,651.5 KB` (`~6.5 MB`) | **`-98,064.5 KB` (`-93.6%`)** |

---

## 2. Deletion Manifest (All Verified Unused / Duplicate Files)
1. **Triple-Duplicate Legacy Hero Background (`5,160.0 KB`, SHA-256 `2cc38150...`):**
   - `ChatGPT Image Sep 18, 2026, 01_15_18 PM.png` (`1,720.0 KB`) — unused root export.
   - `assets/hero-bg.png` (`1,720.0 KB`) — replaced by Canvas 2D warm editorial sky backdrop.
   - `assets/hero-exact.png` (`1,720.0 KB`) — exact byte-for-byte duplicate of `hero-bg.png`.
2. **Removed Crystal Core & Audio Legacy Assets (`1,328.7 KB`):**
   - `assets/audio/gokul-intro.wav` (`715.0 KB`) — zero references in `audio-fx.js` or HTML/JS.
   - `assets/crystal-fallback.svg` (`2.2 KB`) — leftover from removed Crystal Core.
   - `vendor/three.min.js` (`589.3 KB`) — unused Three.js bundle after Crystal Core removal.
   - `cinematic-scene.js` (`22.2 KB`) — unused Three.js scene script; zero HTML `<script>` references.
3. **Unreferenced Historical Parity Artifacts & Scratch Scripts (`91,585.1 KB`):**
   - `artifacts/` (`70` files, `45,062.2 KB`) — old visual-parity before/after PNGs.
   - `scratch/` (`150` files, `46,522.9 KB`) — temporary parity loops, debug `.cjs`/`.js`/`.py` scripts, and intermediate screenshots.

---

## 3. Retained Assets & Justification
- **`assets/projects/*` (`.webp` + `.png` fallbacks, `20` files):** Used on `index.html` (`<picture>`) and all 5 `work/*/index.html` case studies.
- **`assets/gokul-portrait.webp` + `.jpg` (`2` files):** Used in `#about` (`<picture>`).
- **`assets/icons/*` (`5` files) + `favicon.svg` + `assets/og/gokul-labs-social.png`:** Favicons, Apple Touch Icon, Web App Manifest icons, and OG/Twitter social card.
- **`assets/resume/*` (`7` files):** `resume.html`, `Gokul_Karpurapu_Resume_ATS.pdf`, `Gokul_Karpurapu_Resume_Premium.pdf`, `Gokul_Karpurapu_Resume.docx`, and `backgrounds/*.svg` (all referenced in `resume.html` / `index.html`).
- **Historical Reports (`*_REPORT.md`, `*_AUDIT.md`, `AUDIT.md`, `DESIGN-NOTES.md`):** Preserved in GitHub for audit history and excluded from production deployment via `.vercelignore`.
