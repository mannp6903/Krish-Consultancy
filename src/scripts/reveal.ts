// Scroll reveals: as each block comes on screen it rises into place, the photos
// open like a curtain and settle from close up, and the flags pop. Blocks that
// come on screen together follow one another, top to bottom and left to right.
//
// Only what is still below the screen once the page has painted is held back,
// so nothing the visitor can already see ever disappears, and the banners (and
// the headline, the page's largest paint) are never touched. Reading pages
// (guides, privacy, terms) stay still. Without JavaScript, with reduced motion,
// or in print, everything simply shows (the CSS is under "Scroll reveals").

type Kind = 'up' | 'photo';

const targets: [string, Kind][] = [
  // standalone photos: the curtain
  [':is(.intro__media, .why__media, .gallery) > .photo', 'photo'],
  // headings and their lines, one after the other
  [':is(.section-head, .intro__copy, .faq-aside, .cta, .founder .prose, .form-col) > *', 'up'],
  ['main section > .wrap > :is(h2, .btn), .contact-band__form > h2, .split > :first-child > :is(h2, .facts, .sources, .chips)', 'up'],
  // cards and list items, in turn
  [':is(.svc-index, .flow, .photo-cards, .visa-board, .why__list, .dated, .country-cards, .services, .steps, .guide-list, .checklist, .contact-band__list, .tickets, .dest-grid, .offices) > *', 'up'],
  ['.faq > details, .notice, .founder__portrait, .split__aside > *, .prose > :is(h2, .btn)', 'up'],
  // the footer: the sign-off (its plane takes off as it rises), then the columns
  ['.footer__signoff > *, .footer__grid > *', 'up'],
];

export function reveal(): void {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const found = new Map<HTMLElement, Kind>();
  for (const [selector, kind] of targets) {
    for (const el of document.querySelectorAll<HTMLElement>(selector)) {
      if (!found.has(el) && !el.closest('.article, .sky, .photo-hero, .pass')) found.set(el, kind);
    }
  }
  // a block inside a block that rises would rise twice: only the outer one does
  const ups = [...found].filter(([, kind]) => kind === 'up').map(([el]) => el);
  for (const el of ups) if (ups.some((other) => other !== el && other.contains(el))) found.delete(el);

  // The observer's first report on each block says where it is, without
  // making the browser lay the page out again. What is still below the screen
  // is held back; the rest is left alone. The last stretch of the page is
  // left alone too: scrolled to the very end, it could never reach the point
  // where it would be shown. Held blocks are shown as they arrive, in turn,
  // top to bottom and left to right; one reached by a jump down the page (and
  // so above the screen when next reported) is shown in place.
  const fold = window.innerHeight;
  const seen = new WeakSet<Element>();
  const io = new IntersectionObserver((entries) => {
    let end = 0;
    const coming: IntersectionObserverEntry[] = [];
    for (const e of entries) {
      const el = e.target as HTMLElement;
      if (!seen.has(el)) {
        seen.add(el);
        end ||= document.documentElement.scrollHeight - window.scrollY - 140;
        const { top } = e.boundingClientRect;
        if (top > fold && top < end) el.dataset.rv = found.get(el);
        else io.unobserve(el);
      } else if (e.isIntersecting || e.boundingClientRect.bottom < 0) coming.push(e);
    }
    coming
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left)
      .forEach((e, i) => {
        const el = e.target as HTMLElement;
        if (e.isIntersecting) el.style.setProperty('--rv-d', `${Math.min(i, 6) * 0.08}s`);
        else el.classList.add('rv-now');
        el.classList.add('is-in');
        io.unobserve(el);
      });
  }, { rootMargin: '0px 0px -8% 0px' });

  for (const el of found.keys()) io.observe(el);
}
