# LIVE-bengalvets.org — 54th Veterinary Reunion website

Website of **The 54th Reunion of Past & Present Students** of Bengal Veterinary College (C.U.) & Faculty of Veterinary & Animal Sciences (BCKV & WBUAFS) — Sunday, 10th January 2027, WBUAFS Campus, Belgachia, Kolkata.

Live: https://bengalvets.org

## How to change text
All words, names, fees, links live in **`src/content.ts`**. Edit it on GitHub (pencil icon) → Commit. Cloudflare Pages rebuilds and publishes in about 1 minute.

- Registration link: `registrationUrl` (empty = "opens shortly" pop-up with WhatsApp help)
- Theme song: `themeSongUrl` (mp3 link)
- Programme times: `programme` list
- Sponsor logos: put `public/sponsors/<ID>.webp` (ID from the sponsor database, e.g. C008). It shows next to the name in the top band and the sponsor carousels.
- Videos: `videos` list (first one is shown as Featured). Thumbnails are saved in `public/img/` so YouTube loads only on click.
- Photos: `gallery` list (images in `public/img/`, use .webp)
- Policy pages (needed by the payment gateway): text in `src/pages.tsx`; pages: /about-us, /contact-us, /terms-and-conditions, /privacy-policy, /refund-and-cancellation-policy, /shipping-and-delivery-policy, /disclaimer

## Security
`public/_headers` sets strict security headers (CSP, HSTS preload, X-Frame-Options, Permissions-Policy, COOP/CORP). Fonts are self-hosted, no third-party scripts, no tracking cookies.

## Tech
React 18 + TypeScript + Vite 5 + Tailwind CSS 3 + framer-motion. Static site, no backend, no API keys.

## Hosting (Cloudflare Pages)
- Build command: `npm run build`
- Output folder: `dist`
- Custom domain: bengalvets.org (SSL by Cloudflare, auto-renew)

## Local
```
npm install
npm run dev
```
