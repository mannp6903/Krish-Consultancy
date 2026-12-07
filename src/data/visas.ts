// Visa services by destination. Facts here are general and stable; anything
// that changes often (fees, processing times) is linked to the official source
// instead of copied, so the site never shows an out-of-date number.

import type { PhotoName } from './photos';


export type Visa = {
  slug: string;
  photo: PhotoName;
  route: string;
  country: string;
  /** How the government is named in a sentence: 'Only the Canadian government decides'. */
  government: string;
  flag: string;
  summary: string;
  /** Search result description, 70 to 165 characters. */
  seoDescription: string;
  types: { name: string; who: string }[];
  documents: string[];
  extraSteps: string[];
  official: { label: string; url: string }[];
  /** The date every official link for this country was last opened and checked,
   *  e.g. '3 December 2026'. Leave '' until all of them have been checked; the date is then hidden. */
  checkedOn: string;
};

const commonDocs = [
  'Passport valid for your whole trip, with blank pages',
  'Recent passport photos to the embassy’s size rules',
  'Bank statements for the last few months showing you can pay for the trip',
  'Proof of ties at home: employment letter, business registration or school letter',
  'Your travel plan: flight reservation and where you will stay',
];

export const visas: Visa[] = [
  {
    slug: 'canada',
    seoDescription:
      'Canada visitor visa, Super Visa and study permit help from Nairobi and worldwide: document checklist, forms, biometrics booking and the official IRCC links.',
    photo: 'toronto',
    route: 'YYZ',
    country: 'Canada',
    government: 'Canadian government',
    flag: 'ca',
    summary:
      'Visitor visas for family visits and holidays, study permits for students, and the Super Visa for parents and grandparents of Canadian citizens and permanent residents.',
    types: [
      { name: 'Visitor visa', who: 'Holidays, family visits, short business trips' },
      { name: 'Super Visa', who: 'Parents and grandparents staying longer with family' },
      { name: 'Study permit', who: 'Students with a letter of acceptance from a Canadian school; most also need a provincial attestation letter' },
    ],
    documents: [
      ...commonDocs,
      'Invitation letter from the family you are visiting, with their status in Canada',
      'Travel history: previous visas and entry stamps',
    ],
    extraSteps: ['Most applicants give fingerprints and a photo (biometrics) at a visa application centre.'],
    official: [
      { label: 'Visit Canada (IRCC)', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html' },
      { label: 'Study permit documents (IRCC)', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents.html' },
    ],
    checkedOn: '4 December 2026',
  },
  {
    slug: 'usa',
    seoDescription:
      'US B1/B2 visitor and F-1 student visa help from Nairobi and worldwide: the DS-160 form, document checklist, interview preparation and official links.',
    photo: 'new-york',
    route: 'JFK',
    country: 'United States',
    government: 'US government',
    flag: 'us',
    summary:
      'B1/B2 visitor visas for tourism, family and business, and F-1 student visas, including help preparing the DS-160 form and getting ready for the embassy interview.',
    types: [
      { name: 'B1/B2 visitor visa', who: 'Tourism, family visits, business meetings' },
      { name: 'F-1 student visa', who: 'Students with an I-20 from a US school' },
    ],
    documents: [...commonDocs, 'DS-160 confirmation page', 'Interview appointment confirmation'],
    extraSteps: [
      'Most applicants attend an in-person interview at the US Embassy.',
      'Book the interview in the country where you live or hold citizenship. The State Department says applying anywhere else makes the visa harder to get, and the fee is not refunded.',
      'F-1 student applicants are asked to set all their social media accounts to public.',
    ],
    official: [
      { label: 'US visas (State Department)', url: 'https://travel.state.gov/content/travel/en/us-visas.html' },
      { label: 'US Embassy in Kenya', url: 'https://ke.usembassy.gov/visas/' },
    ],
    checkedOn: '4 December 2026',
  },
  {
    slug: 'uk',
    seoDescription:
      'UK Standard Visitor and Student visa help from Nairobi and worldwide: the online form, document checklist, biometrics appointment and GOV.UK links.',
    photo: 'london',
    route: 'LHR',
    country: 'United Kingdom',
    government: 'UK government',
    flag: 'gb',
    summary:
      'Standard Visitor visas for holidays, family visits and business, and Student visas, with the online form, document bundle and appointment handled for you.',
    types: [
      { name: 'Standard Visitor visa', who: 'Holidays, family visits, business, short courses' },
      { name: 'Student visa', who: 'Students with a confirmation of acceptance (CAS)' },
    ],
    documents: [...commonDocs, 'Invitation letter and a copy of your host’s UK status, if visiting family'],
    extraSteps: ['Applicants give biometrics at a visa application centre.'],
    official: [
      { label: 'Check if you need a UK visa (GOV.UK)', url: 'https://www.gov.uk/check-uk-visa' },
      { label: 'Standard Visitor visa (GOV.UK)', url: 'https://www.gov.uk/standard-visitor' },
    ],
    checkedOn: '4 December 2026',
  },
  {
    slug: 'australia',
    seoDescription:
      'Australia visitor (subclass 600) and student (subclass 500) visa help from Nairobi and worldwide: document checklist, online lodging and official links.',
    photo: 'sydney',
    route: 'SYD',
    country: 'Australia',
    government: 'Australian government',
    flag: 'au',
    summary:
      'Visitor visas for holidays and family visits, and Student visas, prepared and lodged online with a complete, well-organised set of documents.',
    types: [
      { name: 'Visitor visa (subclass 600)', who: 'Holidays, family visits, business visits' },
      { name: 'Student visa (subclass 500)', who: 'Students with a confirmation of enrolment (CoE)' },
    ],
    documents: [...commonDocs, 'Invitation letter from family in Australia, if visiting them'],
    extraSteps: ['Some applicants are asked for biometrics or a health check after lodging.'],
    official: [{ label: 'Visa finder (Home Affairs)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-finder' }],
    checkedOn: '4 December 2026',
  },
  {
    slug: 'kenya',
    seoDescription:
      'Kenya eTA help for visitors from anywhere: holidays, safaris, family visits, business and medical trips, the documents you need and the official eTA portal.',
    photo: 'nairobi',
    route: 'NBO',
    country: 'Kenya',
    government: 'Kenyan government',
    flag: 'ke',
    summary:
      'Coming to Kenya for a holiday, a safari, family, business or treatment? Every visitor needs an approved Electronic Travel Authorisation (eTA) before the journey starts, unless their passport is exempt.',
    types: [
      { name: 'Electronic Travel Authorisation (eTA)', who: 'Holidays and safaris, family visits, business trips, conferences and medical treatment' },
    ],
    documents: [
      'Passport valid for at least six months, with at least one blank page',
      'A selfie or passport-type photo',
      'Your travel plan: arrival and departure flights',
      'Your hotel booking confirmation',
      'Visiting family: an invitation letter from your host, with a copy of their ID, passport, alien card or entry permit',
      'Business: an invitation letter from the company and a copy of its registration',
      'Medical treatment: a referral letter from the hospital',
      'A credit or debit card for the government fee',
    ],
    extraSteps: [
      'Every visitor needs an approved eTA before the journey starts, infants and children included. Exempt: citizens of Burundi, the DR Congo, Rwanda, South Sudan, Tanzania and Uganda for up to 180 days, and nationals of most other African countries and some others for up to 60 or 90 days. The official list says which passports.',
      'Applications are usually processed in three working days but can take longer. The Kenyan government recommends applying at least two weeks before you travel.',
      'An eTA is permission to travel, not a promise of entry: the immigration officer decides when you arrive in Kenya.',
    ],
    official: [
      { label: 'Kenya eTA: how to apply and who is exempt', url: 'https://etakenya.go.ke/how-to-apply' },
      { label: 'Kenya eTA: general information', url: 'https://etakenya.go.ke/general-information' },
    ],
    checkedOn: '7 December 2026',
  },
  {
    slug: 'india',
    seoDescription:
      'Indian e-Visa help for Kenyans and other eligible passport holders: e-Tourist, e-Business and e-Medical visas, the documents and the official portal.',
    photo: 'taj-mahal',
    route: 'DEL',
    country: 'India',
    government: 'Indian government',
    flag: 'in',
    summary:
      'Indian e-Visas for Kenyans and other eligible passport holders visiting family, travelling or doing business. If you are of Indian origin, an OCI card may suit you better.',
    types: [
      { name: 'e-Tourist visa', who: 'Holidays and visits to family and friends' },
      { name: 'e-Business visa', who: 'Business meetings and trade visits' },
      { name: 'e-Medical visa', who: 'Treatment at a hospital in India' },
    ],
    documents: [
      'Passport valid for at least six months from arrival, with two blank pages',
      'Scanned photo and passport page in the format the portal asks for',
      'For business or medical visas: an invitation or hospital letter',
    ],
    extraSteps: [
      'OCI cardholders do not need a visa to visit India.',
      'Before you land, every foreign national, OCI cardholders included, must fill in India’s free e-Arrival card online.',
    ],
    official: [
      { label: 'Indian e-Visa portal', url: 'https://indianvisaonline.gov.in/evisa/' },
      { label: 'India e-Arrival card', url: 'https://indianvisaonline.gov.in/earrival/' },
    ],
    checkedOn: '6 December 2026',
  },
];
