# Krish Consultancy website

The website for **Krish Consultancy**: flight bookings, visa help, OCI services and holiday packages from Nairobi, Kenya and Anand, Gujarat. Founder: Dhruv Patel.

Every form on the site writes a ready-to-send WhatsApp message. The website stores nothing and takes no payments.

## Look and feel

**Logo:** the real Krish Consultancy mark (the gold "K" with the peacock feather), taken from the brand's own header and keyed off its navy ground (`public/logo-mark.webp`). It is drawn for a dark ground, so the header and footer are always navy. Favicons, the app icon and the share image (`public/og.jpg`) are made from the same mark. Swap in the original logo file when Dhruv sends it.

**Colours come from the logo:** the navy ground, the gold of the "K" and the teal of the peacock feather, on a warm ivory page colour like ticket card stock. Red appears only on the "Cleared for takeoff" stamp, the brand's own tagline.

**Type:** [Anek](https://github.com/EkType/Anek) by Ek Type, an Indian type foundry. Headings use a slightly wide cut at a medium weight with tight spacing; body text uses the normal width. Anek also has Gujarati and Devanagari versions for future Gujarati and Hindi pages. Cinzel sets the "Krish Consultancy" wordmark and the tagline at the top of the footer, as on the logo.

**Buttons:** one gold button for the main action and one outline button for the second choice, everywhere. Each screen has one main action.

**The home page (redesigned December 2026), screen by screen**

1. **Hero:** the plane photograph fills the first screen, the headline sits on its dark lower left, and the boarding-pass quote form is docked along the bottom, whole above the fold on a 1440x900 laptop. Its Flights, Visa, OCI and Holidays tabs each write their own WhatsApp message, sent to the Nairobi or Anand desk.
2. **What we help with:** four photo cards, one per service.
3. **Routes:** the dotted world map, opening on Toronto.
4. **Holiday packages:** two tickets with a perforated stub.
5. **How a booking works:** the three steps beside an example WhatsApp chat on a phone. It is labelled as an example and shows no prices.
6. **Talk to Dhruv Patel and the team:** the one WhatsApp and call button pair, and the two offices.
7. **Questions before you book:** every answer open, beside the six visa countries and the date their official links were last checked.

No photograph is used twice on the home page.

**Motion, in three places only**

- **The hero's entrance, once on load:** the headline rises line by line, then the lead, the facts and the pass follow; the plane crosses the pass and the "Cleared for takeoff" stamp lands.
- **Two moments that play once:** the example chat plays message by message when it comes into view, lighting each step as it goes; the first route flies when the map comes into view.
- **Hover and press:** buttons step up 1px and sink when pressed, linked cards lift 2px, photographs inside links zoom to 1.03, card arrows nudge 3px. Desktop pointers only.

Nothing fades in as you scroll, nothing loops, and all motion switches off for people who turn off motion on their device. Without JavaScript every page reads whole.

**Design review.** The site was checked against three open-source design rule sets, [Impeccable](https://github.com/pbakaus/impeccable), [Taste Skill](https://github.com/Leonxlnx/taste-skill) and [Hallmark](https://github.com/Nutlope/hallmark), and these patterns were removed: scroll fade-ins on every section, 3D card tilt, an auto-rotating "Now boarding" board, a scrolling ticker, a map that cycled on its own, frosted-glass chips, dot patterns, a glowing headline shadow, a second accent colour, icon tiles and eyebrow labels above headings, coloured stripes on fact boxes, swipe carousels on phones, competing WhatsApp buttons in every section, and stock lines such as "not a call centre".

## What's on the site (28 pages)

| Section | Pages |
| --- | --- |
| Home | Boarding-pass quote form, services, route map, packages, how booking works (example chat), talk to the team and offices, FAQ |
| Flights | Quote form, what we check, popular routes, group bookings |
| Visas | Overview plus Canada, USA, UK, Australia, UAE and India |
| OCI | Overview plus new card, new passport update, address or occupation change, personal details change (based on the High Commission of India, Nairobi pages) |
| Holidays | Dubai Essential, Vietnam Highlights, and a "plan a trip" form |
| Guides | OCI card in Kenya, OCI after a new passport, visa document checklist, US visa from Kenya (booking, interview waivers, urgent appointments) |
| About, Contact, Offices | About, contact, Nairobi and Anand office pages |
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

## Quality checks (4 December 2026, after the redesign)

- `npm run build`: 29 HTML files (28 pages and the 404). The build stops if any title is outside 30 to 65 characters or any description outside 70 to 165.
- `npm run check`: 0 broken internal links across 1,448 links and assets, srcset entries included.
- axe-core 4 (WCAG 2.2 A/AA and best practices) at 390px and 1280px: 0 issues on all 29 HTML files except one false positive: on the home page at 1280px axe reads the header text as sitting on the pale page colour. It sits on the dark hero photo; measured on screenshots against the brightest pixel behind each word, the header text is 6.4:1 or better at 1024, 1280 and 1440px.
- Lighthouse 12 (mobile), served with gzip as Cloudflare Pages, Netlify and GitHub Pages do: home page Performance 98, `/flights/` 99, `/visas/usa/` 99; Accessibility, Best practices and SEO 100 on all three. Largest paint 1.8 to 2.0 s, layout shift 0 on the home page and 0.04 or less elsewhere, no blocking time.
- [taste-skill](https://github.com/Leonxlnx/taste-skill) checker on the home page at 1440 to 390px. Fixed in the redesign: the quote form cut off at the fold, competing button styles, uneven card heading sizes, repeated photographs, text-only sections and headings off the page's left line. Not adopted on purpose: its one-section-per-screen layout system, and its rules against real phone numbers, the tilted "Cleared for takeoff" stamp and forms that hand off to WhatsApp, because those are the client's real number, brand mark and chosen channel. Its keyboard-focus warning on the Return / One way switch is a false positive: the visible pill shows a 3px ring.
- Every visa page's official links were opened and read on 4 December 2026; the OCI links on 3 December 2026.

## Built with open-source tools

- [Astro](https://astro.build) (MIT): static site builder
- [@astrojs/sitemap](https://github.com/withastro/astro) (MIT)
- [Anek Latin](https://github.com/EkType/Anek) and [Cinzel](https://fonts.google.com/specimen/Cinzel) fonts via Fontsource (SIL Open Font Licence)
- [world-atlas](https://github.com/topojson/world-atlas), [d3-geo](https://github.com/d3/d3-geo) and [topojson-client](https://github.com/topojson/topojson-client) (ISC): build the dotted world map; nothing loads from a map service
- [flag-icons](https://github.com/lipis/flag-icons) (MIT): country flags in `public/flags/`
- Plane icon from [Lucide](https://lucide.dev) (ISC). Other icons were drawn for this site.

## Photos

14 photos from [Unsplash](https://unsplash.com), free for commercial use under the [Unsplash License](https://unsplash.com/license). They are stored as resized WebP files in `public/images/`, and their sources are listed in `src/data/photos.ts`. The airline lettering on the hero plane's tail was removed so the photo does not suggest a partnership. Swap in real photos of Dhruv, the team and both offices whenever they are ready: replace the files and keep the names.

## Design references

The structure follows patterns from 14 leading travel, tour and visa sites, reviewed in December 2026: Flight Centre Canada, Atlys, iVisa, VisaHQ, Veena World, Thomas Cook India, SOTC, Kesari Tours, Pickyourtrail, Thrillophilia, Intrepid Travel, Audley Travel, Bonfire Adventures and Pollman's. The main lessons applied: show prices or clearly explain them, show proof (licences, reviews), give each visa and OCI service its own page with documents and fees, state clearly that this is not a government office, and make talking to a person the main action.
