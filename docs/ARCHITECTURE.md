# Architecture (Phase 1)
- Next.js App Router, `[locale]` segment, `next-intl` with `localePrefix: always`. Pages are statically generated.
- Static QR codes are generated entirely in the browser; no Firestore reads or writes.
- Renderer builds one SVG from the QR matrix (`qrcode` package). PNG is rasterised from that SVG on a canvas; SVG is the print-grade export.
- Untrusted values (colours, logo data URL, frame text) are validated or escaped before entering SVG. The preview uses an `<img>` data URL so SVG scripts cannot run in the page.
- Future dynamic QR redirects live under `/s/*`, which the locale middleware skips.
