import type { APIRoute } from 'astro';
import { site, offices } from '../data/site';
import { visas } from '../data/visas';
import { ociServices } from '../data/oci';
import { packages } from '../data/packages';
import { guides } from '../data/guides';

// A plain-text summary for AI assistants and search tools (llmstxt.org format).
export const GET: APIRoute = ({ site: siteUrl }) => {
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  const u = (p: string) => new URL(base + p, siteUrl).href;
  const lines = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `Founder: ${site.founder}. Office: ${offices.map((o) => `${o.city}, ${o.country}`).join(' and ')}, serving travellers worldwide. ${site.openingNote}. Contact by WhatsApp or phone on ${site.phoneDisplay.replace(/\u00A0/g, ' ')}. No payments are taken on the website. Krish Consultancy is a private service, independent of any government.`,
    '',
    '## Services',
    `- [Flight bookings](${u('flights/')}): flights from Nairobi, Ahmedabad and worldwide, priced on WhatsApp before booking`,
    `- [Visa help](${u('visas/')}): ${visas.map((v) => v.country).join(', ')}`,
    `- [OCI services](${u('oci/')}): for applicants in Kenya, prepared for the High Commission of India, Nairobi`,
    `- [Holiday packages](${u('packages/')}): ${packages.map((p) => p.name).join(', ')}`,
    '',
    '## Visa pages',
    ...visas.map((v) => `- [${v.country} visa help](${u(`visas/${v.slug}/`)})`),
    '',
    '## OCI pages',
    ...ociServices.map((s) => `- [OCI: ${s.name}](${u(`oci/${s.slug}/`)}): ${s.short}`),
    '',
    '## Guides',
    ...guides.map((g) => `- [${g.title}](${u(`guides/${g.slug}/`)}): ${g.summary}`),
    '',
    '## Office',
    ...offices.map((o) => `- [${o.city}, ${o.country}](${u(`offices/${o.slug}/`)})`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
