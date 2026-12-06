# Krish Consultancy website

The website for **Krish Consultancy**: flight bookings, visa help, OCI services and holiday packages from an office in Nairobi, Kenya, for travellers anywhere in the world. Founder: Dhruv Patel.

Every form on the site writes a ready-to-send WhatsApp message. The website stores nothing and takes no payments.

## Look and feel

**Logo: the client's gold K with a peacock feather** (redrawn in December 2026 to follow the K the client sent, kept in `scripts/logo/reference-k.jpg`). The K is a high-contrast gold capital in the manner of a Roman inscription, measured from that image: a heavy stem, a hairline arm with a large bracket under its serif, and a leg that leaves the arm and ends in a broad foot. A peacock feather (mor pankh: Krish, for Krishna, who wears one in his hair) lies across it: the eye sits on the stem, gold with a ring of teal, then blue round a dark heart with a notch at its foot; the strands rise round the eye like a flame and sweep back along the quill, which runs down across the leg. The strands were traced from the client's image, so they follow its lines. "Krish Consultancy" is set beside or under the mark in Plus Jakarta Sans Regular, tracked open as in the client's image, in gold.

**Flags under the name**, as the client asked (like Vin Consultancy's logo): six flags in a row as wide as the name: Kenya first, where the firm is based (the client asked for Kenya in place of the UAE), then Canada, the USA, the UK, Australia and India, countries on the visa pages. The flags are a strip of their own, not part of the mark. Most countries refuse national flags in a registered trademark (Paris Convention, Article 6ter), so **register the mark and the name without the flags**, using the no-flags files.

- Versions: the logo with flags (mark above the name) on navy and on light, with PNGs; a wide logo (mark beside the name, flags under it) on navy and on light; the logo without flags on navy and on light, for the trademark application; the logo in one colour; the mark alone on navy, on light and in one colour; the flag strip alone; a round seal (KRISH CONSULTANCY over the top, NAIROBI · WORLDWIDE along the bottom, the mark in the middle) in gold, navy and as a red rubber stamp; and an app icon.
- On the site the mark and the flag strip are drawn once per page and reused with `<use>`; the name is live text, so screen readers read "Krish Consultancy" and the flags are hidden from them. The header and footer use the logo on navy; the quote form uses the light version without flags. The website's mark (under about 120px tall) has fewer, broader strands, and the favicons fewer still with a plainer eye. The A380's tail, the favicons and the app icon use the mark.
- All the files, the colours and the rules are on the brand sheet at [`/brand/`](https://mannp6903.github.io/Krish-Consultancy/brand/) (`public/brand/`, not linked from the menus, not indexed).
- Everything is made by `npm run logo` (`scripts/make-logo.mjs`): the SVG and PNG files, `src/data/logo.json` (the mark and the flag strip, drawn on each page once and reused with `<use>`), the favicons, the app icons and the share image `public/og.jpg`. The mark is drawn in `scripts/logo/mark.mjs`, the flags are in `scripts/logo/flags/` and the lettering in the files is stored as outlines in `scripts/logo/type.json`, so no file needs a font. Only if the lettering changes, rebuild it with `node scripts/logo/make-type.mjs` (needs Python with fontTools, brotli and uharfbuzz). The feather's strands are stored in `scripts/logo/feather.json`, traced from the client's image by `python3 scripts/logo/make-feather.py` (needs numpy, scipy and Pillow): it finds the strands by colour, follows the direction they run and draws evenly spaced lines along them, three times over (for logo files, the website and favicons). Run it only if the K, the eye or the quill in `mark.mjs` moves.
- The old logo is kept for reference in `docs/brand/original-logo-mark.png`.

**The layout follows the client's reference, Vin Consultancy** (December 2026), for its structure only: a thin information bar over a navy header, a photo or animated banner under it, light bands alternating with navy ones, square gold buttons, a gold line-and-dots divider under each title, a contact rail on the left edge and a four-column footer. No text, photograph, logo or colour was taken from that site. The words, the photographs and the colours (the navy `#0b2940` and gold `#e2b65c` of the logo) are Krish Consultancy's own, and only the services Krish Consultancy offers are on it: flights, visas for six countries, OCI, holidays (Dubai, Vietnam or a trip of your own) and the guides.

**The home page hero: an A380 in Krish colours.** As the client asked, the home page opens on a double-deck A380 cruising over a sea of clouds at sunset (a clear night with stars and a moon in dark mode). The plane is drawn for this site in Krish navy with a gold cheatline and the gold K on the tail; it carries no airline's livery, name or logo. Three banks of cloud drift past at different speeds, the plane rides the air and its beacon and strobe lights blink. As the page scrolls, the plane climbs away to the upper right. On phones the plane flies in the copy, right under the headline, so it is in view as soon as the page opens; from 760px wide it sits over the sky to the right of the text. A pause button in the corner stops all of it (WCAG 2.2.2), the scene stops while it is off screen, and with reduced motion it stands still. It is all SVG and CSS (`src/components/SkyHero.astro`, `src/components/A380.astro`); the clouds are drawn at build time from a fixed seed, so nothing extra loads.

**Colours:** navy and gold from the logo. Light mode uses white and pale grey pages; the header, the navy bands and the footer stay navy in both modes, and the gold stays gold.

**Dark mode:** the pages turn a deep blue-black, the cards a lifted navy and the text warm ivory, and the sky turns to night. The site follows the device's light or dark setting until the visitor uses the switch: a moon or sun button in the header on wide screens, and a "Dark mode" switch in the phone menu. The choice is kept in the browser (`localStorage`, key `kc-theme`) and applied by a small script in the page head before anything is drawn, so the page never flashes the wrong theme. Without JavaScript the site shows light mode. All the colours are tokens in `src/styles/global.css`: `--navy`, `--navy-2` and `--deep` are surfaces that stay navy, `--ink` is text that follows the theme, and the dark values are in the `:root[data-theme='dark']` block.

**Type:**
- [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) by Tokotype, an Indonesian type foundry, for headings, labels, buttons and the logo: a clean, modern geometric sans, set heavy and slightly tight for headlines. Its comma, full stop, colon and semicolon sit far from the letter before, so the site loads a 1 KB copy of just those four marks moved 0.08 em closer (`src/assets/fonts/kc-punct.woff2`, made by `scripts/make-punct.py`).
- [Inter](https://github.com/rsms/inter) for reading text and form fields: plain and very legible at small sizes.
- [IBM Plex Mono](https://github.com/IBM/plex) only for airport codes.

All three are open-source (SIL Open Font License) and served from the site itself. The heading and text fonts are preloaded, so text does not reflow when they arrive.

**Header and menus.** The information bar (Nairobi, the phone number, opening days, Instagram and WhatsApp) shows from 900px wide. The header rides over the banner; once you scroll past it, the header slides back in as a solid navy bar. The Services menu opens on hover or click, with a line on each service (a click straight after hovering keeps it open rather than shutting it). Below 1080px a Menu button opens a navy panel from the right with the same links, the four services with their icons, the Dark mode switch and the WhatsApp and Call buttons. It is a native `<dialog>` (in `src/layouts/Base.astro`) opened with `show()`, not `showModal()`: a modal dialog makes the browser restyle the whole page as it opens, which made the menu stutter on slower phones, so the panel instead covers the page, keeps keyboard focus inside itself and pauses the sky animation underneath. Escape, the Close button, a tap outside it, the phone's back gesture or widening the window closes it, and focus goes back to the Menu button.

**Page transition: the feather sweep.** When a visitor follows a link to another page of the site, the logo's peacock feather sweeps across the screen from left to right with a navy curtain behind it; the new page then opens under the curtain, which slides away to the right with a thin gold edge. The whole thing takes about a second, runs on the graphics card (only `transform` moves), and held 60 frames a second on a phone slowed six times. The feather is the logo's own, written to `src/assets/feather.svg` by `npm run logo`; the code is the last block of `src/styles/global.css` and the end of the script in `src/layouts/Base.astro`. The next page is fetched while the feather flies (speculation rules and a prefetch hint), so the wait does not get longer. It is skipped for links that open in a new tab or another site, phone and WhatsApp links, links within the same page, file downloads and the brand sheet, and when the visitor prefers reduced motion. Coming back with the browser's Back button shows the page as it was, without the curtain. The new page knows to play its half from a note kept for a few seconds in `sessionStorage` (key `kc-swipe`). On phones and tablets a bar with WhatsApp and Call stays at the foot of the screen; on wide screens the contact rail (call, WhatsApp, Instagram) sits on the left edge.

**Buttons:** square and in capitals: gold for the main action, navy or outline for the second choice. On hover they fill from the left.

**The home page, section by section**

1. **Hero:** the A380 scene, the headline, and the WhatsApp and Call buttons.
2. **Who we are:** the Nairobi photo with a "7 days a week, on WhatsApp" badge, a short introduction and a link to About us.
3. **Feature band:** three photo cards (fares compared, every visa form checked, OCI applications prepared) over a navy statement.
4. **Four services:** flight bookings, visa help, OCI services and holiday packages; each card fills navy on hover.
5. **Quote banner:** a gold call to action beside a photograph cut on the diagonal, then three counters (6 countries, 7 days a week, 4 services) that count up once.
6. **Holidays:** Dubai Essential, Vietnam Highlights and your own trip.
7. **Visa countries:** Canada, the USA, the UK, Australia, the UAE and India as photo tiles with their flags.
8. **Why travellers choose us:** six reasons beside a photograph of the Maasai Mara.
9. **What travellers say:** shown only once real reviews are added to `src/data/site.ts`.
10. **Tell us about your trip:** the quote form (Flights, Visa, OCI and Holidays tabs, each writing its own WhatsApp message) beside WhatsApp, call, office and Instagram.
11. **Questions before you book:** an accordion with the first answer open.
12. **Guides:** the three newest, with their dates on gold tags.

Inner pages open on a photo banner under the header, with the title, a gold divider, the lead and the breadcrumb trail, and their enquiry forms in cards.

**Scroll animation.** As they come into view, sections rise, slide in from the side or zoom in gently, and cards in a row follow one after another; the counters count up once. Each block animates once and then stays put. It is one small IntersectionObserver in `src/layouts/Base.astro` and CSS keyframes, and the hover effects on cards and buttons are separate from it. Without JavaScript, or with reduced motion turned on, every page shows whole and still.

**Design review.** The earlier designs were checked against three open-source design rule sets, [Impeccable](https://github.com/pbakaus/impeccable), [Taste Skill](https://github.com/Leonxlnx/taste-skill) and [Hallmark](https://github.com/Nutlope/hallmark). The client then asked for a site that animates as you scroll, like the reference, so the section reveals are a deliberate choice: each plays once, lasts under a second, and switches off with reduced motion.

**Removed in December 2026** with the passport concept: the security-print patterns and `scripts/make-patterns.mjs`, the cover rosette (`src/scripts/rosette.ts`), the coded strips, the stamps (`Stamp.astro`), the example chat (`BookingChat.astro`), the route map on the home page (`RouteExplorer.astro`) and the old `BrandMark.astro`. The UAE flag left the logo strip for Kenya's (`scripts/logo/flags/ke.svg`); the UAE visa page stays.

## What's on the site (28 pages)

| Section | Pages |
| --- | --- |
| Home | A380 hero, who we are, feature band, four services, quote banner with counters, holidays, visa countries, why us, quote form and contacts, FAQ, latest guides |
| Flights | Quote form, what we check, popular routes, group bookings |
| Visas | Overview plus Canada, USA, UK, Australia, UAE and India |
| OCI | Overview plus new card, new passport update, address or occupation change, personal details change (based on the High Commission of India, Nairobi pages) |
| Holidays | Dubai Essential, Vietnam Highlights, and a "plan a trip" form |
| Guides | OCI card in Kenya, OCI after a new passport, visa document checklist, US visa from Kenya (booking, interview waivers, urgent appointments) |
| About, Contact, Office | About and contact pages, the Nairobi office page; each shows the office beside the Worldwide card |
| Legal | Privacy policy, terms and refunds, 404 page |
| For search and AI | `sitemap-index.xml`, `robots.txt`, `llms.txt`, Open Graph image, schema.org data (TravelAgency, Service, FAQPage, HowTo, Article, BreadcrumbList, TouristTrip) |

## Before launch: fill in the real details

**The full checklist, with boxes to tick, is in [`docs/OWNER-INPUTS.md`](docs/OWNER-INPUTS.md).** Everything Dhruv needs to change lives in `src/data/`. Empty values are hidden on the site, so nothing made-up is ever shown.

- `src/data/site.ts`: email, Google rating, licence numbers (TICO, TRA, GSTIN), proof numbers, office street addresses, local phone and WhatsApp numbers per office, Google Maps links.
- `src/data/packages.ts`: "from" prices, number of nights, day-by-day plans.
- `src/data/visas.ts` and `src/data/oci.ts`: services offered. OCI facts and the OCI links were checked against the High Commission of India, Nairobi, on 3 December 2026 and again on 6 December 2026. That second check added the High Commission's notice of 3 November 2026: the USD 25 late passport-update fee is waived for fresh applications made from 1 November to 31 December 2026 (`ociLateFeeWaiver` in `src/data/oci.ts`, shown only on builds made before the end of 2026, so a rebuild in 2027 drops it), the six-to-seven-week processing time, and the OCI Services portal's rule that a spouse qualifies only after at least two years of registered marriage. Each visa country has its own `checkedOn` date, shown only once every official link for that country has been opened. All nine visa links for the six countries were opened and read on 4 December 2026, so every visa page and the visas overview show that date. That check added two State Department rules to the USA page (book the interview where you live or hold citizenship; F-1 applicants set social media to public) and India's online e-Arrival card to the India page. On 6 December 2026 the e-Arrival card was corrected to mandatory (Indian Visa Online), the Canada page gained the provincial attestation letter most study permit applicants need (IRCC), and the US guide was checked against the US Embassy in Kenya again. Re-check everything every few months.
- `astro.config.mjs` or the `SITE_URL` environment variable: the real domain.

**Please review with Dhruv:** the FAQ answers on the home page, the privacy policy (document deletion promise) and the terms page. They describe how the business should work and need his approval.

**Licensing:** if the business sells travel to people in Ontario (the +1 437 number), Ontario law requires TICO registration, and the registration number must appear on the website.

## Run it

```bash
npm install
npm run dev      # local preview at http://localhost:4321
npm run build    # builds the site into dist/
npm run check    # checks every internal link in dist/
npm run logo     # rebuilds the logo files, favicons and share image
```

Requires Node 22.

## Hosting

The build is plain static files in `dist/`, so it works on any static host for free: Cloudflare Pages, Netlify, Vercel, or GitHub Pages.

**Live now on GitHub Pages: https://mannp6903.github.io/Krish-Consultancy/** (no custom domain yet). GitHub serves whatever is on the `gh-pages` branch, which holds only the built files. To publish a change:

```bash
SITE_URL=https://mannp6903.github.io BASE_PATH=/Krish-Consultancy/ npm run build
BASE_PATH=/Krish-Consultancy/ npm run check
git worktree add ../krish-pages gh-pages     # first time only
find ../krish-pages -mindepth 1 -maxdepth 1 ! -name .git ! -name .nojekyll -exec rm -rf {} +
cp -a dist/. ../krish-pages/
cd ../krish-pages && git add -A && git commit -m "Publish" && git push
```

GitHub redeploys within a minute or two. When a domain is bought: set it in repo Settings > Pages > Custom domain, then build with `SITE_URL=https://<domain>` and no `BASE_PATH`.

## Quality checks

- Bug hunt, information audit and the feather transition (6 December 2026): every page loaded at 360, 390, 768, 1024, 1366 and 1920px in light and dark mode (336 loads): no script errors or warnings, no failed requests, no sideways scrolling, no broken images, no duplicate ids, valid JSON-LD. html-validate on all 28 pages: no errors after the fixes (block content in links now in `div`s, inputs typed, a list label that hid a card link's text removed). The quote form's four tabs, the enquiry form, the Services menu (mouse, keyboard and touch), the theme switch and the phone menu were driven in a browser. The transition was tested on desktop and a phone, from the header and the phone menu, under `/Krish-Consultancy/`, with reduced motion, with Back, on the 404 page, and at six times CPU slowdown (no frame over 17 ms). `npm run check` on the GitHub Pages build: 0 broken links across 1,482 internal links and assets on 29 HTML files. axe-core 4 at 390px and 1280px: 0 issues on all 29 in light and in dark mode, and 0 with the phone menu open. Lighthouse 12 (mobile, gzip) on the home page: Performance 98, Accessibility, Best practices and SEO 100; largest paint 2.3 s, layout shift 0, blocking time 10 ms.
- The client's K logo (5 December 2026): `npm run check` on the GitHub Pages build, 0 broken links across 1,454 internal links and assets on 29 HTML files. axe-core 4 (WCAG 2.2 A/AA and best practices) at 390px and 1280px: 0 issues on all 29 in light mode and again in dark mode, and 0 with the phone menu open. Lighthouse 12 (mobile, served with gzip): Performance 98 on the home page and 99 on `/flights/`; Accessibility, Best practices and SEO 100 on both; largest paint 1.8 to 2.3 s, layout shift 0, blocking time 0 ms. The full logo was laid over the client's image to check the K and the feather; the website-size mark was checked in a browser at 44, 64, 120 and 240px on navy and ivory; header, footer, quote form, A380 tail, phone menu (at 320, 360 and 390px; on phones 360px wide or less the menu's Close button shows only its cross so the wider name fits) and the brand sheet were checked in screenshots in light and dark mode.

Earlier checks:

- The Vin-style layout and the A380 hero (5 December 2026): `npm run check` on the GitHub Pages build, 0 broken links across 1,454 internal links and assets on 29 HTML files (the site and the brand sheet). axe-core 4 (WCAG 2.2 A/AA and best practices) at 390px and 1280px: 0 issues on all 29 in light mode and again in dark mode, and 0 with the phone menu open at 320, 390 and 768px in both modes, with and without reduced motion. Every page was scrolled top to bottom at 1366px and 390px and no block was left hidden by the scroll animation; with reduced motion nothing animates and nothing is hidden. Lighthouse 12 (mobile, served with gzip): Performance 98 on the home page with the A380 scene, 99 on `/flights/` and 100 on `/about/`; Accessibility and Best practices 100 on all three, and SEO 100 on `/flights/` and `/about/` (the home page's 92 comes from the test server, which cannot serve `robots.txt` at the address the site lives under); largest paint 1.8 to 2.3 s, layout shift 0, blocking time 0 ms. Screenshots: the whole home page at 1366px and 390px in light and dark mode and at 768px in light, the hero at 1024px, seven inner pages at 1366px, and the Services menu, the sticky header and the phone menu in both modes.
- `npm run build`: 29 HTML files (28 pages and the 404). The build stops if any title is outside 30 to 65 characters or any description outside 70 to 165.
- `npm run check` on the GitHub Pages build, after the new logo: 0 broken internal links across 1,415 links and assets on 30 HTML files (the 29 pages and the brand sheet), srcset entries included.
- axe-core 4 (WCAG 2.2 A/AA and best practices) at 390px and 1280px: 0 issues on all 30 HTML files, rechecked after the peacock-feather logo and the new fonts.
- Lighthouse 12 (mobile), served with gzip as Cloudflare Pages, Netlify and GitHub Pages do, after the peacock-feather logo and the Plus Jakarta Sans and Inter fonts: home page Performance 98, `/flights/` 99, `/about/` 99; Accessibility, Best practices and SEO 100 on all three. Largest paint 1.9 to 2.3 s on the throttled mobile test (both fonts are preloaded, which costs a little here but keeps text from reflowing), layout shift 0 and blocking time 0 ms on all three.
- Dark mode (5 December 2026): axe-core 0 issues on all 29 HTML files at 390px and 1280px in dark mode and again in light mode, and with the phone menu open in dark mode. The switch was tested with mouse, Enter and Space, across page loads, and with the device set to dark but the visitor's saved choice light. The header fits without overlap from 960 to 1280px. Light mode was compared pixel by pixel with the previous build on six pages at 390px and 1280px: unchanged below the header.
- The passport phone menu (5 December 2026): axe-core 0 issues with the menu open at 320, 390 and 768px, with and without reduced motion; keyboard order checked (Close, the eight entries, WhatsApp, Call), and Escape, a tap on the dark area and resizing to desktop all close it and return focus to the Menu button.
- The gold K logo with the flag strip (5 December 2026): `npm run check` 0 broken links across 1,376 internal links and assets on 29 HTML files (the site and the brand sheet); axe-core 0 issues on all 29 and with the phone menu open; header, footer, quote sticker, chat avatar and phone menu checked in screenshots at 1440, 1280, 390 and 320px.
- [taste-skill](https://github.com/Leonxlnx/taste-skill) checker on the home page at 1440 to 390px, on the passport design (since replaced). Fixed: service photos that were upscaled (each landscape photo is cropped into a portrait frame, so the page now asks for the width the crop needs) and the small teal labels, now 6:1. Kept on purpose, because they are the concept: tilted stamps that overlap the sticker edges, the service stamps landing once as they come into view, and the example chat playing once. Kept as the client's choices: its one-section-per-screen layout, the real phone number and forms that hand off to WhatsApp. False positives: the two-line logo lockup read as a wrapping nav link, the gold words in the headline read as a second sentence, the hover check on the service stickers (they lift 2px and the photo zooms, confirmed in a browser) and the keyboard-focus warning on the Return / One way switch (the visible pill shows a 3px ring).
- Every visa page's official links were opened and read on 4 December 2026; the OCI links on 3 December 2026.

## Built with open-source tools

- [Astro](https://astro.build) (MIT): static site builder
- [@astrojs/sitemap](https://github.com/withastro/astro) (MIT)
- [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [Inter](https://github.com/rsms/inter) and [IBM Plex Mono](https://github.com/IBM/plex) fonts via Fontsource (SIL Open Font Licence); the logo lettering is outlined from Plus Jakarta Sans, and `kc-punct.woff2` is a modified subset of it, renamed KC Punct as the licence asks
- [sharp](https://sharp.pixelplumbing.com) (Apache-2.0): renders the favicons, app icons and share image
- [fontTools](https://github.com/fonttools/fonttools) (MIT) and [uharfbuzz](https://github.com/harfbuzz/uharfbuzz) (Apache-2.0): outline the logo lettering (only when it changes)
- [NumPy](https://numpy.org) and [SciPy](https://scipy.org) (BSD) and [Pillow](https://python-pillow.org) (MIT-CMU): trace the logo's feather strands from the client's image (only when the mark moves)
- [world-atlas](https://github.com/topojson/world-atlas), [d3-geo](https://github.com/d3/d3-geo) and [topojson-client](https://github.com/topojson/topojson-client) (ISC): build the dotted world map; nothing loads from a map service
- [flag-icons](https://github.com/lipis/flag-icons) (MIT): country flags in `public/flags/` and the logo's flag strip (`scripts/logo/flags/`, with its licence)
- Plane icon from [Lucide](https://lucide.dev) (ISC). Other icons were drawn for this site.

## Photos

13 photos from [Unsplash](https://unsplash.com), free for commercial use under the [Unsplash License](https://unsplash.com/license). They are stored as resized WebP files in `public/images/`, and their sources are listed in `src/data/photos.ts`. The airline lettering on the plane photograph's tail (used on the About and Guides banners) was removed so the photo does not suggest a partnership. Swap in real photos of Dhruv, the team and the Nairobi office whenever they are ready: replace the files and keep the names.

## Design references

The structure follows patterns from 14 leading travel, tour and visa sites, reviewed in December 2026: Flight Centre Canada, Atlys, iVisa, VisaHQ, Veena World, Thomas Cook India, SOTC, Kesari Tours, Pickyourtrail, Thrillophilia, Intrepid Travel, Audley Travel, Bonfire Adventures and Pollman's. The main lessons applied: show prices or clearly explain them, show proof (licences, reviews), give each visa and OCI service its own page with documents and fees, state clearly that this is not a government office, and make talking to a person the main action.
