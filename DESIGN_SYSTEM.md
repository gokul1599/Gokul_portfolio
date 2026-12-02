# GOKUL LABS — Editorial Design System

## 1. Color Tokens (WCAG 2.2 AA)
- `--bg-paper`: `#F3F3F1` (Warm stone editorial canvas)
- `--bg-surface`: `#FFFFFF` (Elevated media cards, Now surface, tools popover)
- `--bg-surface-soft`: `#EAEAE6` (Secondary pills & hover surfaces)
- `--ink-primary`: `#111111` (Headings, primary copy, active navigation)
- `--ink-secondary`: `#3D3D3D` (Body copy, descriptions)
- `--ink-muted`: `#595959` (Mono kickers, indices, labels — >= 6.3:1 on `#F3F3F1`)
- `--border-hairline`: `rgba(17, 17, 17, 0.11)`
- `--border-strong`: `rgba(17, 17, 17, 0.24)`
- Editorial underline accents: `--underline-blue: #2563EB`, `--underline-red: #DC2626`, `--underline-amber: #D97706`, `--underline-ink: #111111`
- Scoped dark-surface tokens (`.terminal-overlay`, `.terminal-window`): `#FFFFFF`, `#F1F5F9`, `#CBD5E1`

## 2. Typography
- **Display & Editorial Headings:** `"Instrument Serif", Georgia, serif` (weight `400`, italic emphasis via `.heading-italic`)
- **Body Copy:** `"DM Sans", system-ui, sans-serif` (`16px` base, `1.6` line-height)
- **Technical Metadata & Labels:** `"DM Mono", monospace` (`0.64rem`–`0.74rem`, uppercase, `0.08em`–`0.14em` tracking)

## 3. Layout, Grid & Radii
- Max container width: `1392px` (`28px` horizontal padding desktop, `16px` mobile)
- Hero panoramic stage: `border-radius: 20px`, `height: clamp(470px, 60vh, 610px)` desktop
- Work gallery: 12-column asymmetric grid (`7 + 5` featured row, `4 + 4 + 4` secondary row, `28px` gap, `16px` card radius)
- Responsive breakpoints tested: `1440×900`, `1366×768`, `1024×768`, `768×1024`, `390×844`, `360×800`, `320×700`

## 4. Motion, Scroll & Accessibility
- **Unified Motion Tokens (`redesign.css`, `cinematic-motion.js`):** `--motion-fast: 150ms`, `--motion-std: 240ms`, `--motion-reveal: 560ms`, `--motion-stagger: 65ms`, `--ease-editorial: cubic-bezier(0.22, 1, 0.36, 1)`.
- **Hero & Scroll Reveals (`cinematic-motion.js`):** Brief coordinated hero entrance (`.avi-hero-stage`, `.hero-headline`, `.hero-kpi-strip`, `.hero-subtext`, `.hero-cta-group`) and `IntersectionObserver` section/staggered card reveals (`.selected-index`, `.work-header-row`, `.work-gallery-card`, `.about-editorial-grid`, `.now-col`, `.learn-header`, `.contact-editorial-top`, `.ai-discovery-card`, `.built-with-card`) using Web Animations API so content remains visible if JS fails.
- **Scroll & Navigation (`redesign.js`):** Slim `2.5px` top `.scroll-progress-bar` (`transform: scaleX(...)` via `requestAnimationFrame`), `IntersectionObserver`-driven active top navigation (`aria-current="location"`), `scroll-margin-top: 88px`, and sticky `.cs-toc` table of contents + staggered `.cs-screenshot-frame` / `.cs-arch-card` / `.cs-pipeline-node` / `.cs-decision-card` reveals across all 5 case studies.
- **Carousel & Reduced Motion:** Smooth concave 3D perspective carousel interpolation (`lerp 0.12`), automatic 5-project rotation with Pause/Play, hover/focus/drag/touch pause, and `prefers-reduced-motion: reduce` / `Read` mode (`data-mode="read"`) support disabling parallax, scroll progress, reveal animations, and autoplay.
- **Media & Privacy:** `<picture>` WebP sources with PNG/JPG fallbacks (`11/11` homepage images active when scrolled, `-83.3%` asset footprint reduction) and explicit `width`/`height` dimensions; zero camera, microphone, or location access (`Permissions-Policy: camera=(), microphone=(), geolocation=()`).
