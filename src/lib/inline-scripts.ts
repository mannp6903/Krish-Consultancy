// The few scripts written into the page itself rather than loaded from a
// file. They are kept here as text so that each goes into the page exactly
// as written and its fingerprint (a SHA-256 hash) goes into the page's
// Content Security Policy (astro.config.mjs): the browser runs an inline
// script only when it matches one of these fingerprints, so a script slipped
// into the page by anyone else is refused.
import { createHash } from 'node:crypto';

// In <head>, before anything is drawn. First, no framing: when another site
// shows this page inside a frame (to borrow its look for a scam, or to lay
// invisible buttons over it), the page hides itself and tries to take the
// visitor to the real address. Hosts that send headers do this with
// X-Frame-Options and frame-ancestors (public/_headers); GitHub Pages cannot
// send headers, so here the page does it itself (security audit, 18 December
// 2026). Then: mark that scripts run, pick the theme (the visitor's choice
// from the dark mode switch, else light), and, when this page was opened by
// the feather sweep from another page of the site in the last few seconds,
// start under its navy curtain.
export const themeScript = `(function(){var d=document.documentElement,t,s;if(top!==self){d.style.display='none';try{top.location.replace(location.href)}catch(e){}return}d.classList.add('js');try{t=localStorage.getItem('kc-theme')}catch(e){}if(t!=='dark')t='light';d.setAttribute('data-theme',t);try{s=JSON.parse(sessionStorage.getItem('kc-swipe')||'null');sessionStorage.removeItem('kc-swipe');if(s&&Date.now()-s.t<8000&&s.to.replace(/\\/$/,'')===location.pathname.replace(/\\/$/,'')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)d.classList.add('kc-arrive')}catch(e){}})()`;

// Right after the quote card's form (QuotePass.astro), as soon as it is
// parsed and before the plane can move: the plane waits at the start of its
// path until it is asked to fly.
export const passScript = `(function(form){var svg=form&&form.querySelector('[data-flightpath]');if(svg)svg.pauseAnimations();})(document.currentScript.previousElementSibling);`;

/** The fingerprint the policy lists for a script, e.g. 'sha256-…'. */
export const cspHash = (code: string) => `sha256-${createHash('sha256').update(code, 'utf8').digest('base64')}` as const;
