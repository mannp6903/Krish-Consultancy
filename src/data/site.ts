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
  intro: string;
};

export type Licence = { label: string; number: string; url?: string };

export const site = {
  name: 'Krish Consultancy',
  tagline: 'Your dreams are cleared for takeoff',
  description:
    'Flight bookings, visa help, OCI services and holiday packages from Krish Consultancy in Nairobi, Kenya, for travellers anywhere in the world.',
  founder: 'Dhruv Patel',
  instagram: 'krishconsultancy1423',
  email: '', // TODO: e.g. hello@krishconsultancy.com
  phoneDisplay: '+1 437 366 0458',
  phoneDigits: '14373660458',
  whatsappDigits: '14373660458',
  openingNote: 'Open 7 days a week',

  /** Google rating, shown only when filled. Example: { value: 4.9, count: 37, url: 'https://g.page/...' } */
  googleRating: null as null | { value: number; count: number; url: string },

  /** Registration and licence numbers, shown in the footer of every page when filled.
   *  Examples: { label: 'TICO Reg.', number: '50012345' }, { label: 'TRA Licence', number: '...' } */
  licences: [] as Licence[],

  /** Hard proof, shown on the home and about pages only when filled. */
  proof: {
    yearsInBusiness: null as null | number,
    travellersHelped: null as null | number,
    ociApplicationsPrepared: null as null | number,
  },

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
    intro:
      'Our Nairobi desk books flights out of Jomo Kenyatta International, prepares OCI applications for the High Commission of India in Gigiri, and handles visas for Australia, the USA, Canada, the UK, the UAE and India.',
  },
];

// note and code are for the phone menu, laid out as a passport's contents page:
// a line under each name, and a three-letter code like a desk or airport code.
export const nav = [
  { href: 'flights/', label: 'Flights', note: 'Fares from Nairobi and anywhere', code: 'FLT' },
  { href: 'visas/', label: 'Visas', note: 'Canada, US, UK, Australia, UAE, India', code: 'VSA' },
  { href: 'oci/', label: 'OCI', note: 'New cards and passport updates', code: 'OCI' },
  { href: 'packages/', label: 'Holidays', note: 'Dubai, Vietnam or your own dates', code: 'HOL' },
  { href: 'guides/', label: 'Guides', note: 'OCI and visa how-tos', code: 'GDE' },
  { href: 'about/', label: 'About', note: `${site.founder} and the team`, code: 'ABT' },
  { href: 'contact/', label: 'Contact', note: 'WhatsApp, call or visit', code: 'CNT' },
];
