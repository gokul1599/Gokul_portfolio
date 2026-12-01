# REFERENCE VISUAL BLUEPRINT — `https://www.avivashishta.com/`

**Captured**: 2026-12-01  
**Source**: Live inspection via headless Chrome CDP across 6 viewports (`1440×900`, `1366×768`, `1024×768`, `768×1024`, `390×844`, `360×800`)  
**Evidence**: `scratch/screenshots/avi_blueprint/avi_blueprint_data.json` and `avi-hero-*.png`

---

## 1. Design Tokens (Measured from Live DOM & Computed Styles)

| Token | Measured Value | Usage |
|---|---|---|
| `--bg-paper` | `#F3F3F1` (`rgb(243, 243, 241)`) | Global page background across all viewports |
| `--ink-primary` | `#111111` (`rgb(17, 17, 17)`) | Headings, active nav links, primary copy |
| `--ink-muted` | `#767676` (estimated from screenshot) | Slash-separated inactive nav links, micro-labels |
| `--surface-card` | `#FFFFFF` | Elevated cards, clean surfaces |
| `--border-hairline` | `rgba(17, 17, 17, 0.10)` | Fine dividers and card borders |
| `--underline-blue` | `#2563EB` | Interactive editorial underline `01` |
| `--underline-red` | `#DC2626` | Interactive editorial underline `02` |
| `--underline-amber` | `#F59E0B` | Interactive editorial underline `03` |
| `--underline-ink` | `#111111` | Interactive editorial underline `04` |
| `--font-serif` | `"Instrument Serif", Georgia, serif` | Brand mark, hero statement, section headings, KPI numerals |
| `--font-sans` | `GeistSans` (`"DM Sans", system-ui, sans-serif`) | Body copy, UI labels |
| `--font-mono` | `"DM Mono", ui-monospace, monospace` | Uppercase micro-labels (`VIEWS`, `FOLLOWERS`, `READERS`, `01`–`04`) |

---

## 2. Typography Scale (Exact Computed Measurements)

| Viewport | `h1` Font Size | `h1` Line Height | `h1` Weight | `body` Font Size |
|---|---|---|---|---|
| `1440×900` | `51.84px` | `57.024px` (`1.10`) | `400` | `16px` |
| `1366×768` | `49.176px` | `54.09px` (`1.10`) | `400` | `16px` |
| `1024×768` | `36.864px` | `40.55px` (`1.10`) | `400` | `16px` |
| `768×1024` | `32px` | `35.2px` (`1.10`) | `400` | `16px` |
| `390×844` | `31.2px` | `34.94px` (`1.12`) | `400` | `16px` |
| `360×800` | `28.8px` | `32.26px` (`1.12`) | `400` | `16px` |

---

## 3. Section-by-Section Layout Map

1. **Minimal Editorial Top Header** (`height: ~56px`, transparent on `#F3F3F1`, zero floating pill):
   - **Left**: `Instrument Serif` wordmark (`Gokul Labs.` on desktop, `Gokul.` on mobile) + slash-separated links (`/ Work / About / Stack / Journey / Contact`).
   - **Right**: Slash-separated mode/action switcher (`Experience / Read` + `Tools / Resume ↗`).
2. **Hero Stage Container** (`margin: 0 18px`, `border-radius: 18px`, `height: ~68vh` desktop / `~58vh` mobile):
   - Rounded atmospheric stage featuring an interactive **3D / Perspective Curved Orbital Showcase** of GOKUL LABS's 5 live products (`AheadGuard AI`, `VALTORA`, `LifeHub`, `Teluguva`, `DevYatra`) alongside the interactive 3D Crystal Core (`#webgl-canvas`), with pointer drag-to-orbit and hover focus.
3. **Hero Editorial Statement & Fact Strip** (below the stage, `display: flex; justify-content: space-between; align-items: flex-end`):
   - **Left**: `Instrument Serif` display statement (`I build intelligent experiences.`) with Gokul's exact supporting copy and interactive colored-underline links (`View Work` `01`, `Resume` `02`, `Terminal` `03`, `Contact` `04`).
   - **Right**: 3 `Instrument Serif` large tabular figures (`05` `LIVE PRODUCTS`, `02` `CS PROGRAMS`, `2026` `SHIPPED`).
4. **Content Sections (`#work`, `#lab`, `#about`, `#stack`, `#journey`, `#contact`, Footer)**:
   - Unified `#F3F3F1` paper canvas, clean `#FFFFFF` cards with `1px solid rgba(17,17,17,0.10)` borders, `Instrument Serif` headings, `DM Sans` body copy, and `DM Mono` metadata. Zero dark boxes, zero neon glows, zero extra floating constellations or dual-theme clutter.

---

## 4. Reference-to-GOKUL LABS Mapping

| Avi Reference Element | GOKUL LABS Reconstruction |
|---|---|
| `Avi Vashishta. / Build / Brand / Learn` | `Gokul Labs. / Work / About / Stack / Journey / Contact` |
| `Human / Agent` | `Experience / Read` + `Tools` + `Resume ↗` |
| Rounded sky stage + curved 3D card ring | Rounded atmospheric hero stage + curved 3D orbital showcase of Gokul's 5 products + 3D Crystal |
| `Instrument Serif` statement with colored underlines + `01`–`04` | Gokul's exact `I build intelligent experiences.` + supporting copy + colored-underline CTAs (`View Work` `01`, `Resume` `02`, `Terminal` `03`, `GitHub` `04`) |
| 3 large serif stat columns (`VIEWS`, `FOLLOWERS`, `READERS`) | 3 factual serif columns (`05 LIVE PRODUCTS`, `02 CS PROGRAMS`, `2026 SHIPPED`) |
| Clean `#F3F3F1` paper + `Instrument Serif` + `#FFFFFF` cards | Applied consistently across `#work`, `#lab`, `#about`, `#stack`, `#journey`, `#contact`, and all 5 `work/*/index.html` case studies |
