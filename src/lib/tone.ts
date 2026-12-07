// Each service has a colour of its own (global.css, "Section colours"): it runs
// through the section's pages and tints the sunset in their banners. Home and
// the company pages (About, Contact, the office, the policies) keep the gold.
export type Tone = 'brand' | 'flights' | 'visas' | 'oci' | 'holidays' | 'guides';

const sections: [prefix: string, tone: Tone][] = [
  ['flights/', 'flights'],
  ['visas/', 'visas'],
  ['oci/', 'oci'],
  ['packages/', 'holidays'],
  ['guides/', 'guides'],
];

/** The colour of a page or link, from its path inside the site (`visas/canada/`, with or without a leading slash). */
export const toneFor = (path: string): Tone =>
  sections.find(([prefix]) => path.replace(/^\//, '').startsWith(prefix))?.[1] ?? 'brand';
