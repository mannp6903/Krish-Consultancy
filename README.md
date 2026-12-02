# Krish Consultancy website

The website for **Krish Consultancy**: flight bookings, visa help, OCI services and holiday packages from Nairobi, Kenya and Anand, Gujarat. Founder: Dhruv Patel.

Every form on the site writes a ready-to-send WhatsApp message. The website stores nothing and takes no payments.

## Look and feel

- **Home hero:** full-screen photo of a plane climbing through sunset clouds, a see-through header that turns solid as you scroll, and a split-flap "Now boarding" board that cycles through destinations.
- **Boarding-pass quote form:** shaped like a real ticket with a stub, a plane that flies along the dashed route between the airport codes, example codes that rotate in the empty "To" field, and a "Cleared for takeoff" stamp (the brand's slogan).
- **Destination gallery:** Dubai, London, Toronto, Ha Long Bay, New York, Sydney, the Maldives and the Maasai Mara. Each tile asks for fares on WhatsApp. On phones it becomes a swipeable carousel.
- **Photo banners** on every service, visa, OCI, package and office page; photo cards for services and visa countries.
- **Motion:** gentle photo zoom, sections that slide in as you scroll, hover lifts on cards. Everything still works without motion for people who turn it off in their phone settings.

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
- Lighthouse (mobile): home and Canada visa pages 100 in all four categories; holidays page Performance 95, others 100
- 0 broken internal links

## Built with open-source tools

- [Astro](https://astro.build) (MIT): static site builder
- [@astrojs/sitemap](https://github.com/withastro/astro) (MIT)
- [Overpass](https://overpassfont.org) and [Cinzel](https://fonts.google.com/specimen/Cinzel) fonts via Fontsource (SIL Open Font Licence)
- [flag-icons](https://github.com/lipis/flag-icons) (MIT): country flags in `public/flags/`
- Plane icon from [Lucide](https://lucide.dev) (ISC). Other icons were drawn for this site.

## Photos

14 photos from [Unsplash](https://unsplash.com), free for commercial use under the [Unsplash License](https://unsplash.com/license). They are stored as resized WebP files in `public/images/`, and their sources are listed in `src/data/photos.ts`. The airline lettering on the hero plane's tail was removed so the photo does not suggest a partnership. Swap in real photos of Dhruv, the team and both offices whenever they are ready: replace the files and keep the names.

## Design references

The structure follows patterns from 14 leading travel, tour and visa sites, reviewed in December 2026: Flight Centre Canada, Atlys, iVisa, VisaHQ, Veena World, Thomas Cook India, SOTC, Kesari Tours, Pickyourtrail, Thrillophilia, Intrepid Travel, Audley Travel, Bonfire Adventures and Pollman's. The main lessons applied: show prices or clearly explain them, show proof (licences, reviews), give each visa and OCI service its own page with documents and fees, state clearly that this is not a government office, and make talking to a person the main action.
