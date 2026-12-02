// ---------------------------------------------------------------------------
// Krish Consultancy: business facts in one place.
//
// Anything left empty ('' or null) is hidden on the site automatically, so the
// website never shows a made-up number. Fill these in as Dhruv confirms them.
// ---------------------------------------------------------------------------

import type { PhotoName } from './photos';

export type Office = {
  slug: string;
  photo: PhotoName;
  city: string;
  region: string;
  country: string;
  countryCode: 'KE' | 'IN';
  /** Nearest airport code, used as the default "From" in the quote form. */
  airport: string;
  /** Street address. Leave '' until confirmed; the page then asks people to WhatsApp for directions. */
  street: string;
  postalCode: string;
  hours: string;
  phoneDisplay: string;
  /** Digits only, with country code, for tel: and WhatsApp links. */
  phoneDigits: string;
  whatsappDigits: string;
  /** Google Maps link for the office. Leave '' until the Google Business Profile exists. */
  mapUrl: string;
  currency: string;
  intro: string;
};

export type Licence = { label: string; number: string; url?: string };

export const site = {
  name: 'Krish Consultancy',
  tagline: 'Your dreams are cleared for takeoff',
  description:
    'Flight bookings, visa help, OCI services and holiday packages from Nairobi and Anand. Handled personally, with the full price confirmed before you pay.',
  founder: 'Dhruv Patel',
  instagram: 'krishconsultancy1423',
  email: '', // TODO: e.g. hello@krishconsultancy.com
  // Shared number used until each office has its own local line.
  phoneDisplay: '+1 437 366 0458',
  phoneDigits: '14373660458',
  whatsappDigits: '14373660458',
  openingNote: 'Open 7 days a week',

  /** Google rating, shown only when filled. Example: { value: 4.9, count: 37, url: 'https://g.page/...' } */
  googleRating: null as null | { value: number; count: number; url: string },

  /** Registration and licence numbers, shown in the footer of every page when filled.
   *  Examples: { label: 'TICO Reg.', number: '50012345' }, { label: 'TRA Licence', number: '...' }, { label: 'GSTIN', number: '...' } */
  licences: [] as Licence[],

  /** Hard proof, shown on the home and about pages only when filled. */
  proof: {
    yearsInBusiness: null as null | number,
    travellersHelped: null as null | number,
    ociApplicationsPrepared: null as null | number,
  },

  servedCountries: [
    { code: 'au', name: 'Australia' },
    { code: 'us', name: 'United States' },
    { code: 'ca', name: 'Canada' },
    { code: 'gb', name: 'United Kingdom' },
    { code: 'in', name: 'India' },
  ],
};

export const offices: Office[] = [
  {
    slug: 'nairobi',
    photo: 'nairobi',
    city: 'Nairobi',
    region: 'Nairobi County',
    country: 'Kenya',
    countryCode: 'KE',
    airport: 'NBO',
    street: '', // TODO
    postalCode: '',
    hours: 'Open 7 days a week',
    phoneDisplay: site.phoneDisplay, // TODO: local +254 number
    phoneDigits: site.phoneDigits,
    whatsappDigits: site.whatsappDigits,
    mapUrl: '',
    currency: 'KES',
    intro:
      'Our Nairobi desk books flights out of Jomo Kenyatta International, prepares OCI applications for the High Commission of India in Gigiri, and handles visas for Australia, the USA, Canada, the UK, the UAE and India.',
  },
  {
    slug: 'anand',
    photo: 'ahmedabad',
    city: 'Anand',
    region: 'Gujarat',
    country: 'India',
    countryCode: 'IN',
    airport: 'AMD',
    street: '', // TODO
    postalCode: '',
    hours: 'Open 7 days a week',
    phoneDisplay: site.phoneDisplay, // TODO: local +91 number
    phoneDigits: site.phoneDigits,
    whatsappDigits: site.whatsappDigits,
    mapUrl: '',
    currency: 'INR',
    intro:
      'Our Anand desk helps families across Gujarat with flights from Ahmedabad and Vadodara, visitor and student visas for Australia, the USA, Canada and the UK, and trips to see relatives in Kenya.',
  },
];

export const nav = [
  { href: 'flights/', label: 'Flights' },
  { href: 'visas/', label: 'Visas' },
  { href: 'oci/', label: 'OCI' },
  { href: 'packages/', label: 'Holidays' },
  { href: 'guides/', label: 'Guides' },
  { href: 'about/', label: 'About' },
  { href: 'contact/', label: 'Contact' },
];
