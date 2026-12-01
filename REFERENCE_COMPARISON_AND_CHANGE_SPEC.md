# GOKUL LABS — Reference Comparison & Structural Change Spec

**Target:** `https://gokul-labs.vercel.app/` (local workspace `gokul-labs-premium`)  
**Visual Reference:** `https://www.avivashishta.com/`  

---

## Structural Diagnosis (Before vs. After Reconstruction)

| Section | Previous Implementation | Reconstructed Implementation |
|---|---|---|
| **Header & IA** | 6-item navigation (`Hero / Work / About / Stack / Journey / Contact`) with floating header pill and lime active underline. | Reference-accurate `GOKUL LABS. / Build / About / Learn` on a flat hairline-bordered `#F3F3F1` bar, paired with `Experience / Read · Tools / Resume ↗` on the right. |
| **Hero Stage** | Flat CSS gradient, 5 small black text-led tiles in a straight row, Crystal Core sitting separately on the right. | Rounded panoramic stage (`20px` radius) with procedural Canvas2D sky & billowing golden-peach cumulus clouds (`#hero-sky-canvas`), concave 3D perspective carousel (`#hero-orbital-ring`) showcasing genuine live screenshots of all 5 projects, and the Three.js Crystal Core integrated delicately behind the center arc with 4-mode selector pill (`HARMONIC`, `CORE`, `NEURAL SWARM`, `ORBITALS`). |
| **Hero Editorial Footer** | Single-line headline (`I build intelligent experiences.`), separate metadata strip, and pill CTA buttons. | Oversized multi-line `Instrument Serif` statement with colored underlines (`#2563EB`, `#DC2626`, `#D97706`, `#111111`) and superscript mono indices (`01`–`04`), paired with right-aligned KPIs (`05 LIVE PRODUCTS`, `02 CS PROGRAMS`, `2026 SHIPPED`) and compact sub-bar CTAs. |
| **Work Gallery (`#work`)** | 5 repeated large split-layout white panels. | Asymmetric 12-column editorial media gallery (`7 + 5` top row, `4 + 4 + 4` bottom row) showcasing genuine live screenshots for AheadGuard AI, VALTORA, LifeHub, Teluguva, and DevYatra with hover zoom, hairline borders, and direct case-study links. |
| **About & Now (`#about`)** | Portrait card on left, text with excess empty space below, and a heavy dark Now slab. | Full-width `7 + 5` editorial split (narrative + `BUILD → LEARN → REPEAT` philosophy on left; portrait + hairline Education & Focus table on right) followed by a light 4-column hairline `#now` surface. |
| **Learn (`#learn`)** | 4 tall cards with oversized rounded skill pills (`#stack`) + separate `#journey` timeline. | Cohesive `#learn` destination containing a 4-row hairline technical index (`#stack`) and a chronological editorial index (`#journey`), preserving `#stack` and `#journey` anchor links. |
| **Contact (`#contact`)** | Centered white card. | Wide editorial closing section with 2-line `Instrument Serif` headline, right-aligned action pills, and a 5-column hairline channels strip (`DIRECT EMAIL` + Copy, `LINKEDIN`, `GITHUB`, `X`, `RESUME`). |
