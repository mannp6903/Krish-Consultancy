import { url } from './url';

/** schema.org Service for a service page, provided by the agency defined in Base.astro (#org). */
export function serviceSchema(
  site: URL | undefined,
  path: string,
  s: { name: string; serviceType: string; description: string; areaServed?: string[] },
) {
  const root = site ?? new URL('https://krishconsultancy.com');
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
