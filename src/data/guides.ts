export const guides = [
  {
    slug: 'oci-card-kenya',
    title: 'Applying for an OCI card in Kenya: who qualifies and what to bring',
    seoTitle: 'OCI card in Kenya: who qualifies and what to bring',
    summary: 'The five ways to qualify, the documents for each, the photo rules and the in-person appointment at the High Commission in Gigiri.',
    published: '2026-12-02',
    updated: '2026-12-06',
  },
  {
    slug: 'oci-new-passport',
    title: 'Got a new passport? Update your OCI within three months',
    seoTitle: 'Got a new passport? Update your OCI within three months',
    summary: 'Updating within three months is free and needs no visit. After that there is a fee and a trip to the High Commission.',
    published: '2026-12-02',
    updated: '2026-12-06',
  },
  {
    slug: 'visa-document-checklist',
    title: 'The visa documents almost every embassy asks for',
    seoTitle: 'The visa documents almost every embassy asks for',
    summary: 'Passport, photos, money, ties to home and a clear plan: what each one proves, and how to avoid the gaps that cause refusals.',
    published: '2026-12-02',
  },
  {
    slug: 'us-visa-kenya',
    title: 'Applying for a US visa from Kenya: where to book, interview waivers and urgent appointments',
    seoTitle: 'US visa from Kenya: where to book and interview waivers',
    summary: 'Book in the country where you live, when a renewal can skip the interview, and which reasons can win an earlier appointment at the US Embassy in Nairobi.',
    published: '2026-12-04',
    updated: '2026-12-06',
  },
];

export function articleSchema(slug: string, siteUrl: URL, base: string) {
  const g = guides.find((x) => x.slug === slug)!;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.title,
    description: g.summary,
    datePublished: g.published,
    dateModified: g.updated ?? g.published,
    mainEntityOfPage: new URL(`${base}guides/${slug}/`, siteUrl).href,
    author: { '@type': 'Organization', name: 'Krish Consultancy' },
    publisher: { '@type': 'Organization', name: 'Krish Consultancy' },
  };
}
