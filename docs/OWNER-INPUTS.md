# Krish Consultancy: what we still need before launch

The website is built, checked and ready to host. Everything below is a fact only Dhruv (or Mann) can confirm. Empty values stay hidden on the site, so nothing made-up is ever shown; each item appears on the site as soon as it is filled in.

Tick each box as it is done.

## 1. Business details (`src/data/site.ts`)

- [ ] **Business email**, e.g. hello@krishconsultancy.org (shown in the footer, contact page and schema)
- [ ] **Nairobi office:** street address, postcode, local +254 phone and WhatsApp numbers
- [ ] **Opening hours** for the office, if "Open 7 days a week" should show times
- [ ] **Google Maps link** for the office (once the Google Business Profile exists, see section 6)
- [ ] **Licence and registration numbers** shown in every footer:
  - Kenya: Tourism Regulatory Authority (TRA) licence, if held
  - Ontario: **TICO registration is required by law** if the business sells travel to people in Ontario (the +1 437 number suggests it may). The number must appear on the website.
- [ ] **Proof numbers**, only if they are true and can be backed up: years in business, travellers helped, OCI applications prepared
- [ ] **Google rating** (value, review count, link) once there are reviews

## 2. Holiday packages (`src/data/packages.ts`)

- [ ] Dubai Essential: "from" price and currency, number of nights, day-by-day plan
- [ ] Vietnam Highlights: "from" price and currency, number of nights, day-by-day plan
- [ ] Any other packages Dhruv sells (each one becomes its own page)

## 3. Photos and logo (`public/`)

- [ ] **The original logo file** (SVG or a large PNG). The current one was cut from the brand's header.
- [ ] Photos of **Dhruv**, the **team** and **the Nairobi office** (inside and the front door). They replace the stock photos on the About, Contact and office pages: keep the file names in `public/images/`.
- [ ] **The Emirates A380 in the home page hero.** It is a real photo of an Emirates plane, as asked, with the airline's livery and tail flag. These are Emirates' trademarks: showing the plane is fine as a picture of the aircraft people fly, but the site must never say or suggest that Krish Consultancy is Emirates' partner or official agent. If Emirates ever asks for it to come down, `scripts/a380/make-a380.py` makes the plane from any side-on photo (see the README).

## 4. Text Dhruv must approve

These describe how the business works, so they need his word before launch:

- [ ] The five **FAQ answers** on the home page (`src/pages/index.astro`)
- [ ] The **privacy policy**, including the promise to delete documents after the trip (`src/pages/privacy.astro`)
- [ ] The **terms and refunds** page (`src/pages/terms.astro`)
- [ ] The new **US visa from Kenya guide** (`src/pages/guides/us-visa-kenya.astro`): every rule in it comes from the US Embassy Nairobi page, but he should be happy to be quoted on it

## 5. Domain and hosting

- [ ] Confirm the domain (the site uses **krishconsultancy.org**). If it is different, change `site` in `astro.config.mjs` or set the `SITE_URL` environment variable.
- [ ] Pick a free host. All of these work with the files in `dist/`:
  - **GitHub Pages:** repo Settings > Pages > Source: "GitHub Actions", then run the "Deploy to GitHub Pages" workflow from the Actions tab
- [ ] **Switch GitHub Pages to "GitHub Actions"** (repo Settings > Pages > Source). On 18 December 2026 it was still "Deploy from a branch": GitHub then also tries to publish the raw repository with Jekyll on every push, which fails today but would replace the website with the source code if it ever built (SECURITY.md)
  - **Cloudflare Pages** or **Netlify:** connect the repo, build command `npm run build`, output folder `dist`
- [ ] Point the domain's DNS at the host and turn on HTTPS
- [ ] On GitHub Pages, tick **Enforce HTTPS** (Settings > Pages) once the domain shows there. On Cloudflare Pages or Netlify nothing more is needed: they read `public/_headers`, which adds the security headers GitHub Pages cannot send (no framing by other sites, HSTS, no camera or location access)
- [x] **www.krishconsultancy.org** redirects to https://krishconsultancy.org/ over HTTPS (checked 18 December 2026)
- [ ] Turn on **Dependabot alerts and Dependabot security updates** (repo Settings > Advanced Security), so GitHub warns when one of the site's build tools has a known hole (security updates were off on 18 December 2026; weekly version updates are already set up in `.github/dependabot.yml`)
- [ ] **Stop anyone sending email as @krishconsultancy.org** (visa agencies are a common target of scam emails). While the domain sends no email, add these DNS records: TXT at the root `v=spf1 -all`, TXT at `_dmarc` `v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s`, and `MX 0 .`. When a business email is set up, replace them with the provider's records (SECURITY.md has the details)
- [ ] After the next deploy, open the site with the browser console open (no Content Security Policy errors), send one test message from each form, and scan the site at securityheaders.com and ssllabs.com/ssltest. The full list is in **SECURITY.md**

## 6. The week after launch

- [ ] **Google Search Console:** verify the domain and submit `https://krishconsultancy.org/sitemap-index.xml`
- [ ] **Bing Webmaster Tools:** import from Search Console (this also feeds ChatGPT and Copilot search)
- [ ] **Google Business Profile** for the Nairobi office, using exactly the same name, address and phone as the website, with the service area set to worldwide; then paste the Maps link into `src/data/site.ts`
- [ ] Add the website link to the **Instagram bio** (@krishconsultancy1423)
- [ ] Ask the first happy customers for a Google review

## 7. Every three months

- [ ] Re-open every official link on the visa pages, the OCI pages and the US visa guide, and update the `checkedOn` dates (`src/data/visas.ts`, `src/data/oci.ts`, `src/pages/guides/us-visa-kenya.astro`). Last full check: **4 December 2026** for visas and the US guide, **6 December 2026** for OCI and India (the US guide's embassy rules and the Canada study permit rule were also re-read that day).
- [ ] **In early January 2027, check that the OCI late-fee notice has gone.** The OCI pages mention the High Commission's one-time waiver of the late passport-update fee, which ends on 31 December 2026; a build made after that date leaves the note out by itself. Since 16 December 2026 the site rebuilds itself early on the 1st of every month (the schedule in `.github/workflows/deploy-pages.yml`), so on 1 January 2027 the note goes and the footer's year turns to 2027 with no commit. If the OCI pages still show it, publish again by hand: Actions tab > Deploy to GitHub Pages > Run workflow. (GitHub pauses the monthly run in a repository with no commits for 60 days and sends an email; one click on the Actions tab turns it back on.)
