# Krish Consultancy: what we still need before launch

The website is built, checked and ready to host. Everything below is a fact only Dhruv (or Mann) can confirm. Empty values stay hidden on the site, so nothing made-up is ever shown; each item appears on the site as soon as it is filled in.

Tick each box as it is done.

## 1. Business details (`src/data/site.ts`)

- [ ] **Business email**, e.g. hello@krishconsultancy.com (shown in the footer, contact page and schema)
- [ ] **Nairobi office:** street address, postcode, local +254 phone and WhatsApp numbers
- [ ] **Anand office:** street address, PIN code, local +91 phone and WhatsApp numbers
- [ ] **Opening hours** for each office, if "Open 7 days a week" should show times
- [ ] **Google Maps link** for each office (once the Google Business Profiles exist, see section 6)
- [ ] **Licence and registration numbers** shown in every footer:
  - Kenya: Tourism Regulatory Authority (TRA) licence, if held
  - India: GSTIN, if registered
  - Ontario: **TICO registration is required by law** if the business sells travel to people in Ontario (the +1 437 number suggests it may). The number must appear on the website.
- [ ] **Proof numbers**, only if they are true and can be backed up: years in business, travellers helped, OCI applications prepared
- [ ] **Google rating** (value, review count, link) once there are reviews

## 2. Holiday packages (`src/data/packages.ts`)

- [ ] Dubai Essential: "from" price and currency, number of nights, day-by-day plan
- [ ] Vietnam Highlights: "from" price and currency, number of nights, day-by-day plan
- [ ] Any other packages Dhruv sells (each one becomes its own page)

## 3. Photos and logo (`public/`)

- [ ] **The original logo file** (SVG or a large PNG). The current one was cut from the brand's header.
- [ ] Photos of **Dhruv**, the **team** and **both offices** (inside and the front door). They replace the stock photos on the About, Contact and office pages: keep the file names in `public/images/`.

## 4. Text Dhruv must approve

These describe how the business works, so they need his word before launch:

- [ ] The five **FAQ answers** on the home page (`src/pages/index.astro`)
- [ ] The **privacy policy**, including the promise to delete documents after the trip (`src/pages/privacy.astro`)
- [ ] The **terms and refunds** page (`src/pages/terms.astro`)
- [ ] The new **US visa from Kenya guide** (`src/pages/guides/us-visa-kenya.astro`): every rule in it comes from the US Embassy Nairobi page, but he should be happy to be quoted on it

## 5. Domain and hosting

- [ ] Confirm the domain (the site assumes **krishconsultancy.com**). If it is different, change `site` in `astro.config.mjs` or set the `SITE_URL` environment variable.
- [ ] Pick a free host. All of these work with the files in `dist/`:
  - **GitHub Pages:** repo Settings > Pages > Source: "GitHub Actions", then run the "Deploy to GitHub Pages" workflow from the Actions tab
  - **Cloudflare Pages** or **Netlify:** connect the repo, build command `npm run build`, output folder `dist`
- [ ] Point the domain's DNS at the host and turn on HTTPS

## 6. The week after launch

- [ ] **Google Search Console:** verify the domain and submit `https://krishconsultancy.com/sitemap-index.xml`
- [ ] **Bing Webmaster Tools:** import from Search Console (this also feeds ChatGPT and Copilot search)
- [ ] **Google Business Profile** for the Nairobi office and the Anand office, using exactly the same name, address and phone as the website; then paste each Maps link into `src/data/site.ts`
- [ ] Add the website link to the **Instagram bio** (@krishconsultancy1423)
- [ ] Ask the first happy customers for a Google review

## 7. Every three months

- [ ] Re-open every official link on the visa pages, the OCI pages and the US visa guide, and update the `checkedOn` dates (`src/data/visas.ts`, `src/data/oci.ts`, `src/pages/guides/us-visa-kenya.astro`). Last full check: **4 December 2026** for visas and the US guide, **3 December 2026** for OCI.
