# Security checklist: krishconsultancy.org

What the site is: plain static pages on GitHub Pages, built by Astro. No server code, no logins, no admin area, no
user accounts, no passwords, no database, no payments, no cookies and no outside scripts, so there is nothing to
authenticate and no roles to separate. The forms only open WhatsApp with a written message; nothing is stored or sent
anywhere else. The same checks as mannpatel.me, adapted to a host that cannot send headers. Full audit:
docs/security-audit-dec-2026.md.

To report a problem: the Contact page, as `/.well-known/security.txt` says.

## In place
- No secrets in the repository or its history (all 87 commits on all 11 branches scanned, 18 Dec 2026); `.env*`
  ignored. GitHub secret scanning and push protection are on. Public by design: the business phone and WhatsApp
  number. None of Mann's personal details are in the repository.
- Content Security Policy on every page, in a `<meta>` tag (GitHub Pages cannot send headers) placed first in
  `<head>`, so it covers the whole page: scripts, styles, fonts and pictures only from this site; inline scripts
  only by their exact SHA-256 fingerprint (no `unsafe-inline`, no `unsafe-eval`); no plugins, frames or workers;
  forms post only to the site; `<base>` locked; Trusted Types required; `http:` upgraded to `https:`
  (astro.config.mjs, src/lib/inline-scripts.ts). The brand sheet `/brand/` runs no scripts at all.
- No framing by other sites: hosts that read `public/_headers` send `X-Frame-Options: DENY` and
  `frame-ancestors 'none'`; on GitHub Pages the head script hides a framed page and tries to take the visitor to
  the real address.
- Referrer policy `strict-origin-when-cross-origin` on every page; `public/_headers` also carries HSTS (one year,
  subdomains included), `nosniff`, Permissions-Policy (camera, microphone, location, payment, USB and Topics off)
  and COOP for a future host that reads it.
- Search data (JSON-LD) written with `<` escaped, so no text in it can end its `<script>` element.
- Forms: length limits on every field; visitor text is only ever URL-encoded into a `wa.me` link, never put into
  the page.
- `/.well-known/security.txt` (RFC 9116), rebuilt with a fresh expiry date on every deploy and on the 1st of each
  month.
- The deploy runs `npm run check:security` (scripts/check-security.mjs) after the build: one policy per page, first
  in `<head>`, safe defaults, every inline script fingerprinted, no inline event handlers or `javascript:` links,
  scripts and stylesheets only from the site, the no-framing guard first, no source maps, source, notes, settings or
  dotfiles published, security.txt in date. Any problem stops the deploy.
- Dependabot opens weekly pull requests for npm and GitHub Actions updates (.github/dependabot.yml). `npm audit`:
  0 vulnerabilities on 18 Dec 2026. The workflow has only the permissions Pages needs and does not keep its token.
  Its first round (19 Dec 2026: Astro 7.5.1 and four other packages, checkout v7, setup-node v7, deploy-pages v5)
  was tested and merged together. `actions/upload-pages-artifact` stays on v3: from v4 it leaves dot-folders out of
  the upload, which would take `/.well-known/security.txt` off the site, so Dependabot is told not to propose it.

## Still to do by hand
- **GitHub → Settings → Pages: set "Source" to "GitHub Actions"** (most important). It is set to "Deploy from a
  branch" (seen 18 Dec 2026), so on every push to `main` GitHub also runs its own "pages build and deployment" job,
  which tries to publish the raw repository with Jekyll. It fails today only by accident (Jekyll cannot read the
  `.astro` files); if it ever built, the repository's source code, README and docs would replace the website. With
  "GitHub Actions" chosen, only the real deploy (`.github/workflows/deploy-pages.yml`) runs. Never add a `.nojekyll`
  file to the repository root while the branch setting is on: it would let that build succeed.
- **GitHub → Settings → Advanced Security: turn on Dependabot alerts and Dependabot security updates.** Security
  updates are off (checked 18 Dec 2026); the alerts setting could not be read from here.
- **GitHub → Settings → Pages: check that "Enforce HTTPS" is ticked** for krishconsultancy.org, so `http://`
  addresses are sent to `https://` (it could not be tested from the audit sandbox). Already working on 18 Dec 2026:
  https://www.krishconsultancy.org and the old github.io address both redirect to https://krishconsultancy.org/.
- **Email DNS, so nobody can send email as @krishconsultancy.org** (visa agencies are often impersonated in scams).
  While the domain sends no email, add: TXT at the root `v=spf1 -all`; TXT at `_dmarc`
  `v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s`; and the "null MX" `MX 0 .`. Once hello@krishconsultancy.org is
  set up, replace them with the email provider's SPF and DKIM records and a DMARC policy that starts at `p=none`.
  Check first that no email is in use on the domain; these records stop all of it.
- Optional, DNS: a CAA record `0 issue "letsencrypt.org"`, so only the certificate authority GitHub Pages uses can
  issue certificates for the domain.
- Optional, hosting: GitHub Pages cannot send real headers (HSTS, `nosniff`, `X-Frame-Options`, Permissions-Policy).
  Moving to Cloudflare Pages (build `npm run build`, output `dist`) sends all of `public/_headers` as it is, as
  mannpatel.me gets on Cloudflare. Not urgent: with no logins, forms or outside scripts, what those headers add here
  is small.
- After this work is merged into `main` and deployed: open the site with the browser console open and check there are no Content Security
  Policy errors; send one test message from each form. Scan at securityheaders.com (on GitHub Pages it will list
  the headers the host cannot send; that is expected) and at ssllabs.com/ssltest.
- Keep the repository public unless the GitHub account is on a paid plan: GitHub Pages needs a public repository on
  the Free plan. The repository holds no secrets or private details (scanned 18 Dec 2026).

## Monthly
- Review and merge Dependabot pull requests (each one publishes the site after the build, link check and security
  check pass); run `npm audit`, `npm run build`, `npm run check` and `npm run check:security`.
- After any change that adds an inline script: fingerprint it like the others (src/lib/inline-scripts.ts and
  `Astro.csp.insertScriptHash` in src/layouts/Base.astro), or the security check stops the deploy.
