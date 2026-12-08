# QR code SaaS (working name: QRlytic)

Multilingual QR code platform. **Phase 1 foundation is in progress**; see `docs/STATUS.md` for exactly what is built, tested and still pending.

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000 (redirects to /en or the browser's language)
npm run check      # typecheck + translation check + tests
npm run build
```

## Layout
- `src/config/` brand, locales, SEO tool pages. Change the brand in `brand.ts` only.
- `src/lib/qr/` payload builders, design schema, SVG renderer, readability checks, browser export.
- `src/components/` generator UI, header, language switcher.
- `messages/` translation dictionaries (`en` is the source; others fall back to it).
- `scripts/check-translations.ts` fails when a locale has missing or extra keys.
- `firebase.json`, `firestore.rules`, `storage.rules`: deny-all placeholders plus emulator ports. No Firebase project is connected.

Never point this app at any other product's Firebase project.
