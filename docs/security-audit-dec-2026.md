# Security audit, 18 December 2026

The same audit as mannpatel.me's (6 December 2026), done for krishconsultancy.org. Scope: the whole repository, all
87 commits on all 11 branches, the built output (`dist/`, what visitors can download), the dependency tree, the
deploy workflow, the repository's GitHub security settings and the live site over HTTPS ("Live site" below).

The attack surface is small: static pages on GitHub Pages, and two forms that only open WhatsApp. There are no
logins, admin pages, user roles, passwords, database, payments, cookies or outside scripts, so the authentication,
access-control, password, session and database items of a usual checklist have nothing to apply to. The main
difference from mannpatel.me is the host: GitHub Pages cannot send response headers, so what mannpatel.me does with
headers on Cloudflare is done here inside the pages, where that is possible.

## Findings and what changed

| # | Finding | Severity | Change |
| --- | --- | --- | --- |
| 1 | Any site could show the pages inside a frame: GitHub Pages cannot send `X-Frame-Options` or `frame-ancestors`, and a `<meta>` policy cannot carry them. A copy of the agency's look inside another page is a ready-made visa scam, and invisible buttons laid over it are clickjacking | Medium | The head script (already fingerprinted in the policy) hides a framed page and tries to take the visitor to the real address (src/lib/inline-scripts.ts). Tested from another origin: a plain frame and a sandboxed frame both came up blank; Chrome refuses the jump to the real address without a click, so hiding is what protects. A frame that also forbids scripts still shows the page; only real headers close that (Cloudflare Pages, below) |
| 2 | The Content Security Policy `<meta>` tag came last in `<head>`. A `<meta>` policy governs only what follows it, so the theme script, the speculation rules and any script added to `<head>` later (an analytics tag, say) ran outside the policy | Medium (no hole today: everything above it was the site's own) | After the build the tag is moved right after `<meta charset>` (`cspFirst` in astro.config.mjs), so the policy covers the whole page, like mannpatel.me's header. The security check fails the deploy if it is anywhere else |
| 3 | The brand sheet (`/brand/`, hand-written in `public/`, so not built by Astro) had no policy and no referrer policy | Low | A strict policy of its own: `default-src 'none'`, pictures from the site, its inline styles only; no scripts at all. Referrer policy added |
| 4 | JSON-LD written with plain `JSON.stringify` inside `<script>`: data containing `</script>` would end the element and turn the rest into page markup | Low (all data is the site's own) | `<` written as `\u003c` (`jsonLd()` in src/lib/schema.ts); the pages are byte for byte the same today. mannpatel.me finding 9 |
| 5 | Nothing checked the built pages before they went live: a new inline script without its fingerprint (silently refused by browsers), an inline `onclick`, a script from another site or a source map would have been published unnoticed | Low | scripts/check-security.mjs, run by the deploy workflow after the link check (`npm run check:security`). Tested against seven deliberately broken builds (an unfingerprinted script, an inline handler, the policy moved down, a script from another site, a source map, the framing guard removed, the brand sheet's styles blocked): it caught each one |
| 6 | No Dependabot version updates; Dependabot security updates off in the repository settings | Low | .github/dependabot.yml: weekly pull requests for npm and GitHub Actions (mannpatel.me's settings). The settings switch is left for the owner |
| 7 | `public/_headers` behind mannpatel.me's: HSTS for this host only; Permissions-Policy without `browsing-topics=()` | Info (GitHub Pages ignores the file) | Same as mannpatel.me: HSTS one year with subdomains (not `preload`), Topics API off |
| 8 | No security checklist in the repository | Info | SECURITY.md, as on mannpatel.me |
| 9 | GitHub Pages "Source" is set to "Deploy from a branch", so every push to `main` also starts GitHub's own Jekyll job on the raw repository. It has failed on every push since 12 December, only because Jekyll cannot read the `.astro` files; if it ever built, the repository's source code, README and docs would replace the website | Medium (nothing published today; found after the merge on 18 December) | Left for the owner: Settings > Pages > Source: "GitHub Actions" (a setting this sandbox cannot reach). Never add a `.nojekyll` file while the branch setting is on |

## Checked and fine

- **Secrets:** no API keys, tokens, private keys, webhook addresses or `.env` files in any commit on any branch
  (patterns for AWS, GitHub, Google, Stripe, Slack, Resend, OpenAI-style keys, private key blocks and
  `key/secret/token/password = …` assignments, plus every file ever added). The only contact details in the history
  are the business phone (+1 437 366 0458) and `hello@krishconsultancy.org/.com` as examples. None of Mann's personal
  email, phone or address. GitHub secret scanning and push protection are on.
- **Dependencies:** `npm audit` 0 vulnerabilities. The `css-what` override from 16 December still holds.
- **Exposed files:** `dist/` holds no source maps, `sourceMappingURL` comments, dotfiles (other than
  `.well-known/security.txt`), source code, Markdown, settings or package files. GitHub Pages serves only `dist/`
  (deployed by Actions), never the repository itself.
- **XSS:** every `set:html` takes fixed data from the code (icons, logo, the site's own scripts and search data).
  Visitor text from both forms is only URL-encoded into a `wa.me` link: tested with `<script>`, `&`, `"`, `?` and
  `#`, which all arrived as plain message text. No URL parameter or `#hash` is read. The page-change animation
  follows same-origin links only. Trusted Types are required by the policy.
- **Browser test with the policy in force** (Chromium, 18 December 2026): all 29 pages in light and in dark mode
  (58 loads), scrolled to the end: 0 policy violations, 0 script errors or warnings, 0 failed requests; the head
  script ran and set the theme on every page. The dark mode switch, the feather page change and both WhatsApp forms
  worked with no violations.
- **Deploy:** the workflow has only `contents: read`, `pages: write` and `id-token: write`; its checkout does not keep
  the token. The `gh-pages` branch is no longer published.
- **Sub-folder build** (`BASE_PATH=/Krish-Consultancy/`): link check and security check pass too.

## Live site (18 December 2026, before this audit's changes were published)

- https://krishconsultancy.org answers 200 from GitHub Pages. The old address, mannp6903.github.io/Krish-Consultancy/,
  and https://www.krishconsultancy.org both redirect (301) to https://krishconsultancy.org/.
- As expected on GitHub Pages: no `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options` or
  `Permissions-Policy` headers (the host cannot send them; finding 1 and SECURITY.md cover what is done instead).
  GitHub Pages also sends `Access-Control-Allow-Origin: *` on every response, which cannot be changed there; it
  exposes nothing, because every page is public and the site has no cookies, logins or private data.
- `/.well-known/security.txt` is served (200, `text/plain`) and expires on 17 December 2027.
- `/.git/config`, `/package.json` and `/README.md` return 404: only the built site is published.
- The live pages still have the policy at the end of `<head>` and no framing guard: findings 1 to 5 go live when
  this work is merged into `main`.
- Plain `http://` could not be tested from the audit sandbox (its proxy carries HTTPS only), so "Enforce HTTPS"
  stays on the owner's list.

## Left for the owner (settings this repository can't change)

See SECURITY.md → "Still to do by hand": the Pages "Source" setting (finding 9), Dependabot alerts and security
updates, Enforce HTTPS, the email DNS
records that stop anyone sending mail as the domain, an optional CAA record, and optionally
Cloudflare Pages for real headers.
