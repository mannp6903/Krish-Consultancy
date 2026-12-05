# Krish Consultancy website

The website for **Krish Consultancy**: flight bookings, visa help, OCI services and holiday packages from an office in Nairobi, Kenya, for travellers anywhere in the world. Founder: Dhruv Patel.

Every form on the site writes a ready-to-send WhatsApp message. The website stores nothing and takes no payments.

## Look and feel

**Logo: a gold K with the world in the feather's eye** (new in December 2026, based on the client's reference: a gold serif K with a peacock feather across it). The K is drawn for the brand, not taken from a font: a high-contrast gold capital in the manner of a Roman inscription, with a heavy stem, a hairline arm and a leg that sweeps out into a pointed tail. A peacock feather (mor pankh: Krish, for Krishna, who wears one in his hair) sweeps across it from the quill at the foot of the leg to the eye beside the stem. The dark heart of the eye is a small globe drawn in gold lines, its axis tilted, which makes the familiar sign this firm's own: visas, OCI and flights for travellers anywhere in the world, from Nairobi. "Krish Consultancy" is set beside or under the mark in Plus Jakarta Sans, in gold.

**Flags under the name**, as the client asked (like Vin Consultancy's logo): the flags of the six countries on the visa pages, Canada, the USA, the UK, Australia, the UAE and India, in a row as wide as the name. The flags are a strip of their own, not part of the mark. Most countries refuse national flags in a registered trademark (Paris Convention, Article 6ter), so **register the mark and the name without the flags**, using the no-flags files.

- Versions: the logo with flags (mark above the name) on navy and on light, with PNGs; a wide logo (mark beside the name, flags under it) on navy and on light; the logo without flags on navy and on light, for the trademark application; the logo in one colour; the mark alone on navy, on light and in one colour; the flag strip alone; a round seal (KRISH CONSULTANCY over the top, NAIROBI · WORLDWIDE along the bottom, the mark in the middle) in gold, navy and as a red rubber stamp; and an app icon.
- On the site the mark and the flag strip are drawn once per page and reused with `<use>`; the name is live text, so screen readers read "Krish Consultancy" and the flags are hidden from them. The header and footer use the logo on navy; the quote sticker uses the light version without flags. Small sizes (the favicons) use a simpler drawing of the feather with fewer strands and a bigger eye. The chat avatar, the phone menu's cover crest and watermark, the favicons and the app icon use the mark.
- All the files, the colours and the rules are on the brand sheet at [`/brand/`](https://mannp6903.github.io/Krish-Consultancy/brand/) (`public/brand/`, not linked from the menus, not indexed).
- Everything is made by `npm run logo` (`scripts/make-logo.mjs`): the SVG and PNG files, `src/data/logo.json` (the mark and the flag strip, drawn on each page once and reused with `<use>`), the favicons, the app icons and the share image `public/og.jpg`. The mark is drawn in `scripts/logo/mark.mjs`, the flags are in `scripts/logo/flags/` and the lettering in the files is stored as outlines in `scripts/logo/type.json`, so no file needs a font. Only if the lettering changes, rebuild it with `node scripts/logo/make-type.mjs` (needs Python with fontTools, brotli and uharfbuzz).
- The old logo is kept for reference in `docs/brand/original-logo-mark.png`.

**The idea: the website is a passport.** The home page opens on a navy leather cover with a gold security-print rosette that engraves itself on load. The quote form is a visa sticker; the services are visa stickers that are stamped as they come into view; the pages are ivory paper with faint security print; each home section carries a page number; and every page ends with the coded strip from the foot of a passport's photo page. Nothing copies a real passport: there is no country, emblem or government name anywhere, and the footer still says the business is independent of any government.

**Colours come from the logo:** the navy ground (the cover), the gold of the quill (foil and rosette) and the teal of the peacock feather (security print and links), on warm ivory paper. The four stamps are teal, red, navy and brown, like real border-desk ink.

**Dark mode** (December 2026): the passport at night. The pages turn a deep blue-black with the security print in faint teal and rose, the stickers and cards a lifted navy, the text warm ivory; the cover, header, footer and bands stay navy leather and the gold stays gold. The stamps are lighter inks, and the quote sticker uses the logo version for dark grounds. The site follows the device's light or dark setting until the visitor uses the switch: a moon or sun button in the header from 960px wide, and a "Dark mode" switch in the phone menu. The choice is kept in the browser (`localStorage`, key `kc-theme`) and applied by a small script in the page head before anything is drawn, so the page never flashes the wrong theme. Without JavaScript the site shows light mode. All the colours are tokens in `src/styles/global.css`: `--navy` and `--navy-2` are surfaces that stay navy, `--ink` is text that follows the theme, and the dark values are in the `:root[data-theme='dark']` block. The dark security print is `paper-dark.svg` and `sticker-dark.svg`, made by `scripts/make-patterns.mjs`.

**Type:**
- [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) by Tokotype, an Indonesian type foundry, for headings, labels, buttons and the logo: a clean, modern geometric sans, set heavy and slightly tight for headlines. Its comma, full stop, colon and semicolon sit far from the letter before, so the site loads a 1 KB copy of just those four marks moved 0.08 em closer (`src/assets/fonts/kc-punct.woff2`, made by `scripts/make-punct.py`).
- [Inter](https://github.com/rsms/inter) for reading text and form fields: plain and very legible at small sizes.
- [IBM Plex Mono](https://github.com/IBM/plex) only for codes: airport codes and the coded strips.

All three are open-source (SIL Open Font License) and served from the site itself. The heading and text fonts are preloaded, so text does not reflow when they arrive.

**Security print:** the paper and sticker patterns are fine wave lines generated by `scripts/make-patterns.mjs` (about 4 KB each, gzipped). The cover rosette is drawn in code on a canvas (`src/scripts/rosette.ts`), so it costs almost nothing to load.

**The phone menu is a passport too.** Below 960px the Menu button slides a small passport in from the right: a leather spine with a gold stitch, then the navy cover with the mark in a foil ring swings open onto an ivory Contents page. Each entry has a page number, a dotted leader, a three-letter code and a one-line note. The page you are on gets a red YOU ARE HERE stamp, and below the list are the WhatsApp and Call buttons, the opening hours and a coded strip. On closing, the cover snaps shut as the passport slides away. With reduced motion turned on, the menu simply appears, open. It is a native `<dialog>` (in `src/layouts/Base.astro`), so the rest of the page is locked while it is open; Escape, the Close button, a tap on the dark area or widening the window to desktop size closes it, and focus goes back to the Menu button.

**Buttons:** one gold button for the main action and one outline button for the second choice, everywhere. Each screen has one main action.

**The home page (December 2026), screen by screen**

1. **Cover:** the headline on navy leather, the office, hours and phone details printed like a passport's data page, and the quote form as a visa sticker over the gold rosette, all above the fold on a 1440x900 laptop. Its Flights, Visa, OCI and Holidays tabs each write their own WhatsApp message, sent to the Nairobi desk. The coded strip at the foot of the sticker rewrites itself as you type (your name, route, dates with real check digits, travellers and cabin).
2. **What we help with (page 02):** four visa stickers, one per service, each with a photo, what it covers, which desk handles it, and its own stamp.
3. **Routes (page 03):** the dotted world map, opening on Toronto.
4. **Holiday packages (page 04):** two tickets with a perforated stub.
5. **How a booking works (page 05):** the three steps, numbered with small round stamps, beside an example WhatsApp chat on a phone. It is labelled as an example and shows no prices.
6. **Talk to Dhruv Patel and the team (page 06):** the one WhatsApp and call button pair, the Nairobi office, and a Worldwide card (the dotted world map with Nairobi marked in gold) for people who live anywhere else.
7. **Questions before you book (page 07):** every answer open, beside the six visa countries and the date their official links were last checked.

No photograph is used twice on the home page. Inner pages keep their photo banners, with headings in Plus Jakarta Sans and their enquiry forms printed as stickers.

**Motion, in three places only**

- **The cover's entrance, once on load:** the headline rises line by line and the gold words catch the light, the details and the sticker follow, the rosette engraves itself behind the sticker, the plane crosses the sticker and the "Cleared for takeoff" stamp lands, all within about two seconds.
- **Moments that play once:** the four service stickers are stamped one after another when they come into view; the example chat plays message by message, lighting each step as it goes; the first route flies when the map comes into view.
- **Hover and press:** buttons step up 1px and sink when pressed, linked cards lift 2px, photographs inside links zoom to 1.03, card arrows nudge 3px. Desktop pointers only.

Nothing fades in as you scroll, nothing loops, and all motion switches off for people who turn off motion on their device. Without JavaScript every page reads whole: the stamps simply sit on the stickers.

**Design review.** The site was checked against three open-source design rule sets, [Impeccable](https://github.com/pbakaus/impeccable), [Taste Skill](https://github.com/Leonxlnx/taste-skill) and [Hallmark](https://github.com/Nutlope/hallmark), and these patterns were removed: scroll fade-ins on every section, 3D card tilt, an auto-rotating "Now boarding" board, a scrolling ticker, a map that cycled on its own, frosted-glass chips, dot patterns, a glowing headline shadow, a second accent colour, icon tiles, coloured stripes on fact boxes, swipe carousels on phones, competing WhatsApp buttons in every section, and stock lines such as "not a call centre". The small labels above home page headings are passport page numbers, part of the concept, not generic eyebrow labels.

## What's on the site (28 pages)

| Section | Pages |
| --- | --- |
| Home | Passport cover with the visa-sticker quote form, stamped service stickers, route map, packages, how booking works (example chat), talk to the team and offices, FAQ |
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
- `src/data/visas.ts` and `src/data/oci.ts`: services offered. OCI facts and all four OCI links were checked against the High Commission of India, Nairobi, on 3 December 2026. Each visa country has its own `checkedOn` date, shown only once every official link for that country has been opened. All nine visa links for the six countries were opened and read on 4 December 2026, so every visa page and the visas overview show that date. That check added two State Department rules to the USA page (book the interview where you live or hold citizenship; F-1 applicants set social media to public) and India's online e-Arrival card to the India page. Re-check everything every few months.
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

## Quality checks (4 December 2026, after the passport redesign)

- `npm run build`: 29 HTML files (28 pages and the 404). The build stops if any title is outside 30 to 65 characters or any description outside 70 to 165.
- `npm run check` on the GitHub Pages build, after the new logo: 0 broken internal links across 1,415 links and assets on 30 HTML files (the 29 pages and the brand sheet), srcset entries included.
- axe-core 4 (WCAG 2.2 A/AA and best practices) at 390px and 1280px: 0 issues on all 30 HTML files, rechecked after the peacock-feather logo and the new fonts. The decorative coded strips are kept at 4.5:1 contrast or better too.
- Lighthouse 12 (mobile), served with gzip as Cloudflare Pages, Netlify and GitHub Pages do, after the peacock-feather logo and the Plus Jakarta Sans and Inter fonts: home page Performance 98, `/flights/` 99, `/about/` 99; Accessibility, Best practices and SEO 100 on all three. Largest paint 1.9 to 2.3 s on the throttled mobile test (both fonts are preloaded, which costs a little here but keeps text from reflowing), layout shift 0 and blocking time 0 ms on all three.
- Dark mode (5 December 2026): axe-core 0 issues on all 29 HTML files at 390px and 1280px in dark mode and again in light mode, and with the phone menu open in dark mode. The switch was tested with mouse, Enter and Space, across page loads, and with the device set to dark but the visitor's saved choice light. The header fits without overlap from 960 to 1280px. Light mode was compared pixel by pixel with the previous build on six pages at 390px and 1280px: unchanged below the header.
- The passport phone menu (5 December 2026): axe-core 0 issues with the menu open at 320, 390 and 768px, with and without reduced motion; keyboard order checked (Close, the eight entries, WhatsApp, Call), and Escape, a tap on the dark area and resizing to desktop all close it and return focus to the Menu button.
- The gold K logo with the flag strip (5 December 2026): `npm run check` 0 broken links across 1,376 internal links and assets on 29 HTML files (the site and the brand sheet); axe-core 0 issues on all 29 and with the phone menu open; header, footer, quote sticker, chat avatar and phone menu checked in screenshots at 1440, 1280, 390 and 320px.
- The coded strip on the quote sticker was tested on all four tabs; its date check digits follow the passport rule (weights 7, 3, 1).
- [taste-skill](https://github.com/Leonxlnx/taste-skill) checker on the home page at 1440 to 390px, after the passport redesign. Fixed: service photos that were upscaled (each landscape photo is cropped into a portrait frame, so the page now asks for the width the crop needs) and the small teal labels, now 6:1. Kept on purpose, because they are the concept: tilted stamps that overlap the sticker edges, the service stamps landing once as they come into view, and the example chat playing once. Kept as the client's choices: its one-section-per-screen layout, the real phone number and forms that hand off to WhatsApp. False positives: the two-line logo lockup read as a wrapping nav link, the gold words in the headline read as a second sentence, the hover check on the service stickers (they lift 2px and the photo zooms, confirmed in a browser) and the keyboard-focus warning on the Return / One way switch (the visible pill shows a 3px ring).
- Every visa page's official links were opened and read on 4 December 2026; the OCI links on 3 December 2026.

## Built with open-source tools

- [Astro](https://astro.build) (MIT): static site builder
- [@astrojs/sitemap](https://github.com/withastro/astro) (MIT)
- [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [Inter](https://github.com/rsms/inter) and [IBM Plex Mono](https://github.com/IBM/plex) fonts via Fontsource (SIL Open Font Licence); the logo lettering is outlined from Plus Jakarta Sans, and `kc-punct.woff2` is a modified subset of it, renamed KC Punct as the licence asks
- [sharp](https://sharp.pixelplumbing.com) (Apache-2.0): renders the favicons, app icons and share image
- [fontTools](https://github.com/fonttools/fonttools) (MIT) and [uharfbuzz](https://github.com/harfbuzz/uharfbuzz) (Apache-2.0): outline the logo lettering (only when it changes)
- [world-atlas](https://github.com/topojson/world-atlas), [d3-geo](https://github.com/d3/d3-geo) and [topojson-client](https://github.com/topojson/topojson-client) (ISC): build the dotted world map; nothing loads from a map service
- [flag-icons](https://github.com/lipis/flag-icons) (MIT): country flags in `public/flags/` and the logo's flag strip (`scripts/logo/flags/`, with its licence)
- Plane icon from [Lucide](https://lucide.dev) (ISC). Other icons were drawn for this site.

## Photos

13 photos from [Unsplash](https://unsplash.com), free for commercial use under the [Unsplash License](https://unsplash.com/license). They are stored as resized WebP files in `public/images/`, and their sources are listed in `src/data/photos.ts`. The airline lettering on the plane photograph's tail (used on the About and Guides banners) was removed so the photo does not suggest a partnership. Swap in real photos of Dhruv, the team and the Nairobi office whenever they are ready: replace the files and keep the names.

## Design references

The structure follows patterns from 14 leading travel, tour and visa sites, reviewed in December 2026: Flight Centre Canada, Atlys, iVisa, VisaHQ, Veena World, Thomas Cook India, SOTC, Kesari Tours, Pickyourtrail, Thrillophilia, Intrepid Travel, Audley Travel, Bonfire Adventures and Pollman's. The main lessons applied: show prices or clearly explain them, show proof (licences, reviews), give each visa and OCI service its own page with documents and fees, state clearly that this is not a government office, and make talking to a person the main action.
