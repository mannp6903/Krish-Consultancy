# Krish Consultancy website

The website for **Krish Consultancy**: flight bookings, visa help, OCI services and holiday packages from Nairobi, Kenya and Anand, Gujarat. Founder: Dhruv Patel.

Every form on the site writes a ready-to-send WhatsApp message. The website stores nothing and takes no payments.

## Look and feel

**Theme: "Peacock and marigold."** Deep peacock teal from the brand's peacock-feather K, marigold from Gujarat's garlands and the Kenyan sunset, and a bandhani pink (Gujarati tie-dye) for the "Cleared for takeoff" stamp. Dark sections carry a subtle bandhani dot pattern.

**Type:** [Anek](https://github.com/EkType/Anek) by Ek Type, an Indian type foundry. Headlines use its wide cut for a bold travel-poster feel; body text uses the normal width. Anek also has Gujarati and Devanagari versions for future Gujarati and Hindi pages. Cinzel is kept only for the Krish Consultancy wordmark.

**Interactive pieces**

- **Home hero:** full-screen photo of a plane climbing through sunset clouds, a see-through header that turns solid on scroll, and a split-flap "Now boarding" board cycling through destinations.
- **Quote pass with tabs:** Flights, Visa, OCI and Holidays, each writing its own WhatsApp message. Shaped like a boarding pass with a stub; a plane flies the route between the airport codes, example codes rotate in the empty "To" field, the visa tab shows the chosen country's flag, and the stamp lands on load.
- **Route explorer:** a dotted world map (generated at build time from Natural Earth data) with routes from Nairobi and Anand. Pick a destination to draw its route, fly a plane along it and see a photo card with a one-tap fare request. It cycles on its own until someone interacts.
- **Departures ticker:** a marigold strip of routes scrolling under the services.
- **Photography:** banners on every service, visa, OCI, package and office page; photo cards for services, visa countries and packages; a destination gallery on the holidays page.
- **Motion:** gentle photo zoom, sections that slide in, 3D tilt on cards for mouse users, and swipeable rows on phones. All animation switches off for people who turn it off in their phone settings.

## What's on the site (27 pages)

| Section | Pages |
| --- | --- |
| Home | Boarding-pass flight quote, services, packages, how booking works, offices, FAQ |
| Flights | Quote form, what we check, popular routes, group bookings |
| Visas | Overview plus Canada, USA, UK, Australia, UAE and India |
| OCI | Overview plus new card, new passport update, address or occupation change, personal details change (based on the High Commission of India, Nairobi pages) |
| Holidays | Dubai Essential, Vietnam Highlights, and a "plan a trip" form |
| Guides | OCI card in Kenya, OCI after a new passport, visa document checklist |
| About, Contact, Offices | About, contact, Nairobi and Anand office pages |
| Legal | Privacy policy, terms and refunds, 404 page |
| For search and AI | `sitemap-index.xml`, `robots.txt`, `llms.txt`, Open Graph image, schema.org data (TravelAgency, FAQPage, HowTo, Article, BreadcrumbList, TouristTrip) |

## Before launch: fill in the real details

Everything Dhruv needs to change lives in `src/data/`. Empty values are hidden on the site, so nothing made-up is ever shown.

- `src/data/site.ts`: email, Google rating, licence numbers (TICO, TRA, GSTIN), proof numbers, office street addresses, local phone and WhatsApp numbers per office, Google Maps links.
- `src/data/packages.ts`: "from" prices, number of nights, day-by-day plans.
- `src/data/visas.ts` and `src/data/oci.ts`: services offered. OCI facts were checked against the High Commission of India, Nairobi, on 2 December 2026. Re-check them every few months.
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

The build is plain static files in `dist/`, so it works on any static host for free: Cloudflare Pages, Netlify, Vercel, or GitHub Pages (see `.github/workflows/deploy-pages.yml`; enable Pages in the repo settings first).

## Quality checks at handover (2 December 2026)

- axe-core (WCAG 2.1 A/AA and best practices): 0 issues on all 27 HTML pages
- Lighthouse (mobile): home page 100 in all four categories; Canada visa page Performance 98, others 100
- 0 broken internal links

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
