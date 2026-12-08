# Status after first Phase 1 slice

## Implemented and tested (automated, in a sandbox)
- Payload builders: URL (blocks javascript:/data:/file:), text, email, phone, SMS, Wi-Fi (escaped), vCard 3.0, WhatsApp, 6 social networks, location, calendar event. 18 unit tests.
- Vector SVG renderer: 3 dot styles, 3 corner styles, colours, transparent background, margin, error correction, centred logo (forces ECC H), box frame with text. Inputs validated with Zod; frame text and colours cannot inject markup.
- Decode tests: exported SVGs rasterised with resvg and decoded with jsQR for every style, custom colours, Wi-Fi, vCard and logo variants.
- Readability warnings: contrast, inverted colours, transparent background, large logo, small quiet zone, long payload.
- Locale routing for all 15 locales with cookie-remembered choice, Arabic RTL `dir`, English fallback merge, missing-key check.
- SEO: canonical, hreflang (complete locales only), noindex for locales without reviewed translations, sitemap, robots, breadcrumb and FAQ JSON-LD, security headers. `next build` produced 79 static pages.
- Smoke test of the production server: `/` redirects by browser language, `/de` is noindex, `/ar` is `dir="rtl"`, unknown paths return 404.

## Written but not yet verified in a real browser
- The generator UI itself (tabs, form, preview, PNG/SVG download, logo upload). It type-checks and builds, but no Playwright run has happened.

## Not started
Firebase Auth and project config, dashboard, dynamic QR, redirects, analytics, FCM/PWA, payments, bulk, admin, PDF/JPEG export, frames beyond a plain box, remaining ~22 SEO pages, legal pages, cookie consent, ESLint, Playwright, App Check, real security rules.

## Translations
Only `en` and `el` exist. Greek is machine-drafted by Claude and **needs native-speaker review**. The other 13 locales are routable but fall back to English and are `noindex` until translated and reviewed (`src/config/locales.ts`).

## Needs from you
- GitHub write access: nothing has been pushed. The repo was confirmed empty; this work exists only as a local git repo in the sandbox.
- A new Firebase project (dev/staging) and approval before any billing or deploy.
- Brand name and domain when decided.
