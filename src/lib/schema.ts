import { url } from './url';

/**
 * Search data (JSON-LD) as text for a <script type="application/ld+json">.
 * Every "<" is written as \u003c, which JSON reads as the same character, so
 * no text in the data (a "</script>" or "<!--") can end the element early and
 * turn the rest into page markup. Today's data has no "<": the pages come out
 * byte for byte the same (security audit, 18 December 2026).
 */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

/** schema.org Service for a service page, provided by the agency defined in Base.astro (#org). */
export function serviceSchema(
  site: URL | undefined,
  path: string,
  s: { name: string; serviceType: string; description: string; areaServed?: string[] },
) {
  const root = site ?? new URL('https://krishconsultancy.org');
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.name,
    serviceType: s.serviceType,
    description: s.description,
    url: new URL(url(path), root).href,
    provider: { '@id': new URL(`${url('')}#org`, root).href },
    areaServed: s.areaServed ?? ['Kenya', 'India'],
  };
}
