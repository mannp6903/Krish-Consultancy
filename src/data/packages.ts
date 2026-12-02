// Holiday packages. Set fromPrice once Dhruv confirms it; until then the page
// says the price is quoted for your dates instead of inventing one.
// Add a day-by-day plan to `days` and it appears on the package page.

export type Package = {
  slug: string;
  name: string;
  destination: string;
  routeFrom: string;
  routeTo: string;
  art: 'dubai' | 'vietnam';
  summary: string;
  highlights: string[];
  includes: string[];
  excludes: string[];
  nights: number | null;
  fromPrice: null | { amount: number; currency: string; per: string };
  days: { title: string; detail: string }[];
};

export const packages: Package[] = [
  {
    slug: 'dubai-essential',
    name: 'Dubai Essential',
    destination: 'Dubai, UAE',
    routeFrom: 'NBO',
    routeTo: 'DXB',
    art: 'dubai',
    summary:
      'The classic Dubai trip: the Burj Khalifa, the old souks, the marina and an evening in the desert, with flights, hotel and visa taken care of.',
    highlights: ['Burj Khalifa', 'Gold and spice souks', 'Dubai Marina', 'Desert evening'],
    includes: ['Return flights', 'Hotel stay', 'UAE tourist visa', 'Selected meals'],
    excludes: ['Travel insurance', 'Personal shopping and spending money'],
    nights: null,
    fromPrice: null,
    days: [],
  },
  {
    slug: 'vietnam-highlights',
    name: 'Vietnam Highlights',
    destination: 'Vietnam',
    routeFrom: 'NBO',
    routeTo: 'VN',
    art: 'vietnam',
    summary:
      'Ha Long Bay, lantern-lit Hoi An and the best of Vietnam in one complete tour, with a guide, transfers and most meals included.',
    highlights: ['Ha Long Bay', 'Hoi An old town', 'Guided sightseeing'],
    includes: ['Flights', 'Vietnam visa', '4-star hotels', 'Breakfast and dinner', 'Sightseeing with a tour guide', 'Airport and hotel transfers'],
    excludes: ['Travel insurance', 'Lunches', 'Personal spending'],
    nights: null,
    fromPrice: null,
    days: [],
  },
];
