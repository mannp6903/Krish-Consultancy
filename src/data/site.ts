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
  /** The client's slogan, in the capitals of their artwork (Slogan.astro sets it). */
  tagline: 'Your Dreams Are Cleared For Takeoff',
  description:
    'Flight bookings, visa help, OCI services and holiday packages from Krish Consultancy in Nairobi, Kenya, for travellers anywhere in the world.',
  founder: 'Dhruv Patel',
  instagram: 'krishconsultancy1423',
  email: '', // TODO: e.g. hello@krishconsultancy.org
  /** No-break spaces, so the number never splits across two lines. */
  phoneDisplay: '+1\u00A0437\u00A0366\u00A00458',
  phoneDigits: '14373660458',
  whatsappDigits: '14373660458',
  openingNote: 'Open 7 days a week',
  /** The words on every WhatsApp button that starts a conversation (the forms keep their own send buttons). */
  waLabel: 'Get a quote on WhatsApp',
  /** Who built the website, credited at the foot of every page. */
  builtBy: { name: 'Mann Patel', url: 'https://mannpatel.me' },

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
    photo: 'nairobi-park',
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
      'Our Nairobi desk books flights out of Jomo Kenyatta International, prepares OCI applications for the High Commission of India in Gigiri, and handles visas for Canada, the USA, the UK, Australia, Kenya and India.',
  },
];

/** Testimonials, shown on the home page only when filled, and only with the
 *  client's permission. Example: { name: 'Asha K.', trip: 'UK visitor visa', text: '...' } */
export const testimonials: { name: string; trip: string; text: string }[] = [];

// The four services, in the order they appear in the header's Services menu,
// the phone menu, the home page and the footer.
export const services = [
  { href: 'flights/', label: 'Flights', title: 'Flight bookings', icon: 'plane', note: 'Fares from Nairobi and anywhere' },
  { href: 'visas/', label: 'Visas', title: 'Visa help', icon: 'passport', note: 'Canada, US, UK, Australia, Kenya, India' },
  { href: 'oci/', label: 'OCI', title: 'OCI services', icon: 'card', note: 'New cards and passport updates' },
  { href: 'packages/', label: 'Holidays', title: 'Holiday packages', icon: 'suitcase', note: 'Dubai, Vietnam or your own dates' },
] as const;

// The main menu. Services opens the list above.
export const nav = [
  { href: '', label: 'Home' },
  { href: 'about/', label: 'About us' },
  { label: 'Services', children: services },
  { href: 'guides/', label: 'Guides' },
  { href: 'contact/', label: 'Contact' },
] as const;
