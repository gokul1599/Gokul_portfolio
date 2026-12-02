# GOKUL LABS — Post-Deployment Verification Report

## A. Deployment
- **Production URL:** `https://gokul-labs.vercel.app/`
- **Deployment URL:** `https://gokul-labs-3kstowdvf-gokul1599.vercel.app/`
- **Deployment ID:** `dpl_GyPpVNRXzaxw2hZwhunQP2qBpVEe`
- **Vercel Project:** `gokul-labs` (`production`, `readyState: "READY"`)
- **Verification Date & Time:** `2026-12-02T05:14:50Z` – `2026-12-02T05:19:05Z` UTC (`2026-12-02 10:44–10:49 IST`)

---

## B. Production Routes (`https://gokul-labs.vercel.app`)
Measured directly via live HTTPS `fetch(..., { redirect: 'manual' })` against `https://gokul-labs.vercel.app`:

| Route / Asset | HTTP Status | Response Time | Redirect Target | Content-Type | Broken Assets |
|---|---:|---:|---|---|---:|
| `/` | `200` | `3207 ms` | — | `text/html; charset=utf-8` | `0` |
| `/work/aheadguard/` | `200` | `1017 ms` | — | `text/html; charset=utf-8` | `0` |
| `/work/valtora/` | `200` | `2139 ms` | — | `text/html; charset=utf-8` | `0` |
| `/work/lifehub/` | `200` | `502 ms` | — | `text/html; charset=utf-8` | `0` |
| `/work/teluguva/` | `200` | `826 ms` | — | `text/html; charset=utf-8` | `0` |
| `/work/devyatra/` | `200` | `201 ms` | — | `text/html; charset=utf-8` | `0` |
| `/privacy.html` | `308` | `726 ms` | `/privacy` | `text/plain` | — (`cleanUrls: true`) |
| `/sitemap.xml` | `200` | `422 ms` | — | `application/xml` | — |
| `/robots.txt` | `200` | `1342 ms` | — | `text/plain; charset=utf-8` | — |
| `/site.webmanifest` | `200` | `160 ms` | — | `application/manifest+json; charset=utf-8` | — |
| `/favicon.svg` | `200` | `427 ms` | — | `image/svg+xml` | — |
| `/assets/icons/favicon-32x32.png` | `200` | `502 ms` | — | `image/png` | — |
| `/assets/icons/favicon-16x16.png` | `200` | `303 ms` | — | `image/png` | — |
| `/assets/icons/apple-touch-icon.png` | `200` | `57 ms` | — | `image/png` | — |
| `/assets/og/gokul-labs-social.png` | `200` | `560 ms` | — | `image/png` | — |
| `/assets/resume/resume.html` | `308` | `68 ms` | `/assets/resume/resume` | `text/plain` | — (`cleanUrls: true`) |
| `/assets/resume/Gokul_Karpurapu_Resume_ATS.pdf` | `200` | `1779 ms` | — | `application/pdf` | — |

---

## C. Feature Verification (Live Production Browser)
Verified in real headless Google Chrome against `https://gokul-labs.vercel.app/` (`0` console errors, `0` CSP violations, `0` mixed-content requests):
- **Homepage & Typography:** Loaded `DM Mono`, `DM Sans`, and `Instrument Serif`; `VIEW WORK` (`#work`) and `VIEW RESUME` (`assets/resume/resume.html`) CTAs rendered cleanly above the `1440×900` fold.
- **Carousel:** Rendered all 5 projects starting at `01 / 05 — AheadGuard AI`; `#carousel-autoplay-btn` toggled `aria-pressed` (`"true"` on pause, `"false"` on resume).
- **Terminal & Live AI Assistant:** Clicking `#hero-terminal-btn` opened `#terminal-overlay` and moved focus to `#terminal-input`; live `POST https://gokul-labs.vercel.app/api/assistant` (`{"message":"What is AheadGuard AI?"}`) returned `HTTP 200` with `status: "success"`, `provider: "openrouter"`, `fallback: false`, `hasAnswer: true`; closing restored focus to `#hero-terminal-btn`.
- **Gesture System:** `Permissions-Policy` restricts `camera=(self)`; `navigator.mediaDevices.enumerateDevices()` detected `1` `videoinput` device on host without activating the camera or bypassing user consent.
- **Case Studies (All 5 Routes):** `/work/aheadguard/`, `/work/valtora/`, `/work/lifehub/`, `/work/teluguva/`, and `/work/devyatra/` all returned `200 OK` with `0` broken images, live product links, and GitHub repository links.
- **Contact & Privacy:** `mailto:gokulkarpurapu@gmail.com` and privacy page links present and reachable (`/privacy.html` redirects `308` to `/privacy`).
- **Mobile Navigation & Responsive Layout:** Checked in browser emulation (see Section D).

---

## D. Physical Device Verification
- **Physical Android Device:** **NOT TESTED** (`adb` CLI unavailable; no physical Android device connected).
- **Physical iPhone / iOS Device:** **NOT TESTED** (Windows host environment; no physical iOS device connected).
- **Browser Viewport Emulation Only (Verified on `https://gokul-labs.vercel.app/`):**
  - `390×844` (`overflow: false`, screenshot `prod-mobile-hero.png` inspected)
  - `360×800` (`overflow: false`)
  - `320×700` (`overflow: false`)

### Manual Physical Smartphone Checklist (Pending User Execution)
1. Open `https://gokul-labs.vercel.app/` on physical iOS Safari and Android Chrome over mobile data/Wi-Fi.
2. Test mobile menu drawer open/close and body scroll lock.
3. Verify hero headline, `VIEW WORK`, and `VIEW RESUME` tap targets with one hand.
4. Swipe through the 5-project carousel by touch and confirm autoplay pauses on touch without accidental clicks.
5. Open all 5 `/work/<slug>/` case studies, `resume.html`, `ATS PDF`, terminal, AI `ask` command, `mailto:` contact, and `/privacy` page.

---

## E. Webcam Verification
- **Live Physical Webcam Test:** **NOT PERFORMED** (camera was intentionally not activated without explicit user permission in headless CLI; fixture-based tests are **not** counted as live webcam proof).
- **Host Hardware Check:** `navigator.mediaDevices.enumerateDevices()` reported `1` `videoinput` device available for manual testing.
- **Note on Local Fixture Coverage (Pre-Deploy):** 21-landmark cursor, pinch-to-click, swipe, and two-finger scroll logic were previously verified via synthetic fixtures in `tests/e2e/browser-regression.js`.

### Manual Live Webcam Checklist (Pending User Execution on `https://gokul-labs.vercel.app/`)
1. Open **Tools → Gesture** and verify camera does not start before explicit consent.
2. Confirm browser camera permission prompt appears and permission-denied state shows clear retry guidance.
3. Verify MediaPipe Hands loads from `cdn.jsdelivr.net` with zero console/CSP errors.
4. Test index cursor, pinch-to-click, horizontal swipe, and two-finger vertical scroll (hand up = page down; hand down = page up).
5. Verify `STOP CAMERA`, `ESC`, and tab `visibilitychange` immediately stop all active camera tracks.

---

## F. Lighthouse & Performance Telemetry
- **Lighthouse CLI (`mobile` & `desktop`):** **UNAVAILABLE** (`lighthouse` CLI is not installed on this host). No Lighthouse scores are fabricated.
- **Measured Production Chrome Telemetry (`https://gokul-labs.vercel.app/`, `1440×900` cold load):**
  - `first-paint` / `first-contentful-paint`: `2,704 ms`
  - `domContentLoaded`: `4,952 ms` | `load`: `5,213 ms`
  - Total page transfer across `24` resources: `3,455 KB` (`jsTransferKB`: `73 KB`, `imgTransferKB`: `3,336 KB`).
- **Identified Performance Opportunity (Non-Blocking):** Project cover PNGs account for `3,336 KB` of the `3,455 KB` initial load; converting large PNG screenshots to WebP/AVIF (approved separately) would substantially reduce initial image transfer size and improve cold LCP/FCP.

---

## G. Google Search Console & Bing Discovery
- **Google Search Console (`https://search.google.com/search-console`):** **BLOCKED / AUTH_REQUIRED**
  - Browser subagent inspection confirmed no authenticated Google account is signed in (`search.google.com/search-console/welcome` redirected to `accounts.google.com`).
  - Property verification, `sitemap.xml` submission, and URL Inspection remain **pending user sign-in**.
  - **Do not assume indexing:** Google and Bing have **not** yet been confirmed to have indexed the site.
- **Manual Submission Steps for Owner:**
  1. Sign into [Google Search Console](https://search.google.com/search-console) and select/verify `https://gokul-labs.vercel.app/`.
  2. Submit `https://gokul-labs.vercel.app/sitemap.xml` under **Sitemaps** and run **URL Inspection** on `/` and the 5 `/work/<slug>/` routes.
  3. Import the verified property into [Bing Webmaster Tools](https://www.bing.com/webmasters) and submit `https://gokul-labs.vercel.app/sitemap.xml`.

---

## H. Security and SEO
- **Production Security Headers Verified on `https://gokul-labs.vercel.app/`:**
  - `Content-Security-Policy`: `default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self' https://cdn.jsdelivr.net; media-src 'self' blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`
  - `Strict-Transport-Security`: `max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options`: `nosniff`
  - `X-Frame-Options`: `DENY`
  - `Referrer-Policy`: `strict-origin-when-cross-origin`
  - `Permissions-Policy`: `camera=(self), microphone=(), geolocation=(), payment=(), usb=()`
- **HTTPS, Secrets & Privacy:** HTTPS enforced with `0` mixed-content requests; zero API keys/credentials in frontend assets or `/api/assistant` responses; `privacy.html` accurately documents camera gestures, `/api/assistant`, and `localStorage`.
- **SEO & Metadata:**
  - `canonical`: `https://gokul-labs.vercel.app/`
  - `og:image`: `https://gokul-labs.vercel.app/assets/og/gokul-labs-social.png` (`200 OK`, `image/png`)
  - `robots.txt`: allows `/`, disallows `/api/`, references `https://gokul-labs.vercel.app/sitemap.xml`.
  - `sitemap.xml`: valid XML, `7` unique HTTPS production URLs, zero localhost/staging URLs.

---

## I. Outstanding Issues
- **Critical Blockers:** None.
- **High-Priority Issues:** None.
- **Minor Issues (Documented, Do Not Auto-Modify Live Site):**
  1. `imgTransferKB` is `3,336 KB` on cold load (PNG cover images could be converted to WebP/AVIF in a future optimization).
  2. `vercel.json` `cleanUrls: true` issues `308` redirects on `/privacy.html` → `/privacy` and `/assets/resume/resume.html` → `/assets/resume/resume`; `sitemap.xml` currently lists `/privacy.html`.
- **Manual Checks Pending:**
  1. Google Search Console & Bing Webmaster Tools authentication + `sitemap.xml` submission.
  2. Lighthouse CLI / Chrome DevTools audit (mobile & desktop) against `https://gokul-labs.vercel.app/`.
  3. Physical smartphone testing (iOS Safari, Android Chrome) and live physical webcam MediaPipe gesture testing.

---

## J. Final Assessment
**POST-LAUNCH VERIFICATION PASSED WITH DOCUMENTED LIMITATIONS.**

`https://gokul-labs.vercel.app/` (`dpl_GyPpVNRXzaxw2hZwhunQP2qBpVEe`) serves all routes, case studies, icons, résumé files, security headers, and live OpenRouter-backed `/api/assistant` responses cleanly with zero console errors, zero CSP errors, zero broken images, and zero mobile viewport overflow. Post-launch manual steps (Google Search Console sign-in/submission, Lighthouse CLI, physical smartphone testing, and live physical webcam testing) remain pending user execution.
