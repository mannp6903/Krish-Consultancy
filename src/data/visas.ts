// Visa services by destination. Facts here are general and stable; anything
// that changes often (fees, processing times) is linked to the official source
// instead of copied, so the site never shows an out-of-date number. Every
// process step, requirement, fact and answer below comes from the official
// pages listed in `official` and `tools`, opened on the `checkedOn` date.

import type { PhotoName } from './photos';

type Link = { label: string; url: string };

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
  /** The official application process, in order. */
  process: string[];
  documents: string[];
  extraSteps: string[];
  /** What the officer must be satisfied of, from the official rules: a visa can be refused if any is not shown. Empty to leave the section out. */
  mustShow: { title: string; body: string }[];
  /** Facts from the official pages that change how people prepare. */
  goodToKnow: string[];
  /** The official pages with today's processing times, wait times and fees. */
  tools: (Link & { note: string })[];
  faqs: { q: string; a: string }[];
  official: Link[];
  /** The date every official link for this country (official and tools) was last opened and checked,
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
    process: [
      'Check your passport. It should be valid for at least 6 months from the date you plan to travel; if it is not, renew it before you apply.',
      'Gather your documents. The online portal gives you a personalised checklist, and the visa office for your country may ask for more.',
      'Apply online and pay the processing and biometrics fees by card at the end of the form. Paper applications are only for people who cannot apply online, for example because of a disability, or who travel on a document issued to a refugee or a stateless person.',
      'Wait for your biometrics instruction letter, then book your fingerprints and photo at a visa application centre as soon as you can, to avoid delays.',
      'Get the decision. A visitor visa can be issued for up to 10 years, or until your passport or biometrics expire, whichever comes first; the officer may set a shorter date.',
    ],
    documents: [
      ...commonDocs,
      'Invitation letter from the family you are visiting, with their status in Canada',
      'Travel history: previous visas and entry stamps',
    ],
    extraSteps: [],
    mustShow: [
      { title: 'Ties that will take you home', body: 'Such as a job, a home, financial assets or family in your home country.' },
      { title: 'That you will leave at the end of your visit', body: 'The officer must be convinced you will go when your visit ends.' },
      { title: 'Enough money for your stay', body: 'How much depends on how long you stay, and whether you stay in a hotel or with friends or relatives.' },
      { title: 'Good health and a clean record', body: 'No criminal or immigration-related convictions. Some applicants also need a medical exam.' },
    ],
    goodToKnow: [
      'Bank statements: IRCC says at least 6 months of account details, including balances, helps it understand your finances. They should show the bank’s name and contact details, and your own name and address.',
      'Employer letter: on company letterhead, dated no earlier than 3 months before you apply, with your start date, your job, your salary and your manager’s contact details, and signed.',
      'Visiting family: include their invitation letter and proof of your relationship, such as a birth or marriage certificate.',
      'Travel history helps: copies of visas and entry stamps from the last 10 years show you have been given visas before.',
    ],
    tools: [
      { label: 'IRCC processing times', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/check-processing-times.html', note: 'How long each kind of application is taking now, updated regularly.' },
      { label: 'How to apply for a visitor visa', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/apply-visitor-visa.html', note: 'The documents for your situation and the current fees.' },
      { label: 'Who can get a visitor visa', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eligibility.html', note: 'IRCC’s own list of what you must show.' },
    ],
    faqs: [
      { q: 'How many months of bank statements does Canada want?', a: 'IRCC says at least 6 months of account details, including balances, helps it understand your financial situation. The statements should show the bank’s name and contact details and your own name and address.' },
      { q: 'Can I apply for a Canadian visitor visa on paper?', a: 'Only if you cannot apply online, for example because of a disability, or if you travel on a document issued to a refugee, a stateless person or a non-citizen. Everyone else must apply online.' },
      { q: 'How long will a Canadian visitor visa last?', a: 'Up to 10 years, or until your passport or biometrics expire, whichever comes first. The officer may set a different date depending on your circumstances.' },
    ],
    official: [
      { label: 'Study permit documents (IRCC)', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/study-canada/study-permit/get-documents.html' },
    ],
    checkedOn: '8 December 2026',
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
    process: [
      'Fill in the DS-160 form online and upload your photo, then print the confirmation page for your interview.',
      'Pay the application fee, if your embassy asks for it before the interview. It is not refunded, even if the visa is refused.',
      'Book your interview, normally at the US Embassy or Consulate in the country where you live: the State Department says it can be harder to show you qualify anywhere else. Waits vary by place, season and visa type, so start early.',
      'Go to the interview with your passport, the DS-160 confirmation page and the fee receipt. Your fingerprints are scanned, usually at the interview.',
      'If the visa is approved, pay any issuance fee for your nationality and get your passport back with the visa. Some cases need administrative processing first; the officer tells you if yours does.',
    ],
    documents: [...commonDocs, 'DS-160 confirmation page', 'Interview appointment confirmation'],
    extraSteps: ['F-1 student applicants are asked to set all their social media accounts to public.'],
    mustShow: [
      { title: 'That you qualify and will go home', body: 'Under section 214(b), US law presumes a visitor intends to immigrate. The officer must be satisfied that your ties at home, such as your job, your home and your family and friends, will make you leave at the end of your trip.' },
      { title: 'A complete application', body: 'Under section 221(g), if a form or document is missing, the visa is refused until it is supplied. You have one year to send what was asked for; after that you must apply and pay again.' },
      { title: 'Honest answers', body: 'Under section 212(a)(6)(C)(i), misstating or hiding an important fact to get a visa leads to a permanent refusal: every later application is refused for the same reason.' },
      { title: 'A clean travel record', body: 'Under section 212(a)(9)(B)(i), having stayed in the US longer than you were allowed to can make you ineligible.' },
    ],
    goodToKnow: [
      'An invitation letter or Affidavit of Support from family in the US is not needed. The State Department says it is not one of the factors used to decide: you qualify on your own ties at home.',
      'A 214(b) refusal is not permanent, but there is no appeal. You can apply again with a new form, fee and interview, ideally once your circumstances have changed.',
      'A visa lets you travel to a US airport and ask to enter. The border officer there decides whether you are admitted.',
      'Staying past your permitted date voids your visa automatically and can make you ineligible for visas in the future.',
    ],
    tools: [
      { label: 'Interview wait times (State Department)', url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/wait-times.html', note: 'The current wait for an interview at each US embassy and consulate.' },
      { label: 'Visitor visa: steps and fees (State Department)', url: 'https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html', note: 'The official process, what visitors may and may not do, and the current fees.' },
      { label: 'Visa refusals explained (State Department)', url: 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/visa-denials.html', note: 'What each refusal section means, and how to apply again.' },
    ],
    faqs: [
      { q: 'Do I need an invitation letter from family in the US?', a: 'No. The State Department says an invitation letter or Affidavit of Support is not needed for a visitor visa and is not one of the factors used to decide. What counts is your own ties at home: your job, your home and your family.' },
      { q: 'I was refused under section 214(b). Can I apply again?', a: 'Yes. There is no appeal, but you can apply again with a new DS-160, a new fee and a new interview. The State Department suggests doing so when your circumstances have changed significantly, or when there is information the officer did not consider.' },
      { q: 'Do I get the fee back if the visa is refused?', a: 'No. The visa application fee is a non-refundable processing fee, whatever the decision.' },
    ],
    official: [{ label: 'US Embassy in Kenya: visas', url: 'https://ke.usembassy.gov/visas/' }],
    checkedOn: '8 December 2026',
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
    process: [
      'Check that your trip is allowed for a Standard Visitor, and whether your passport needs a visa, an electronic travel authorisation (ETA) or neither.',
      'Apply online, no earlier than 3 months before you travel. Each family member needs their own application and fee.',
      'Book an appointment at a visa application centre, which may be in another country. There you prove your identity, give your fingerprints and a photo, and hand in your documents. Your passport comes back the same day.',
      'Wait for the decision, usually within 3 weeks of the appointment. If the visa is approved, you get an eVisa, a digital record that you link to a UKVI account.',
    ],
    documents: [...commonDocs, 'Invitation letter and a copy of your host’s UK status, if visiting family'],
    extraSteps: [],
    mustShow: [
      { title: 'You will leave at the end of your visit', body: 'And you will not live in the UK through frequent or back-to-back visits, or make it your main home.' },
      { title: 'You can pay for your stay', body: 'You can support yourself and anyone travelling with you, or someone else is paying for you.' },
      { title: 'You can pay for the journey home', body: 'You can pay for your return or onward journey, or someone else is paying for it.' },
      { title: 'You will only do what visitors may do', body: 'No paid or unpaid work for a UK company and no public benefits. Marrying needs a Marriage Visitor visa instead.' },
    ],
    goodToKnow: [
      'Documents that are not in English or Welsh need certified translations.',
      'The online form may ask for your travel history for the past 10 years, your yearly income, and the name and address of anyone paying for your trip.',
      'If you visit often, long-term visitor visas last 2, 5 or 10 years, with up to 6 months on each visit.',
      'Refused entry to the UK before, or have a criminal record? GOV.UK says you may want to apply for a visa even if your passport does not need one.',
    ],
    tools: [
      { label: 'Visa processing times (GOV.UK)', url: 'https://www.gov.uk/guidance/visa-processing-times-applications-outside-the-uk', note: 'How long UK visa decisions are taking for applications made outside the UK.' },
      { label: 'Apply for a Standard Visitor visa (GOV.UK)', url: 'https://www.gov.uk/standard-visitor/apply-standard-visitor-visa', note: 'The current fees, the documents and the application form.' },
    ],
    faqs: [
      { q: 'How early can I apply for a UK visitor visa?', a: 'The earliest is 3 months before you travel. GOV.UK says to allow time for the appointment at a visa application centre, which may be in another country.' },
      { q: 'How long does a UK visitor visa decision take?', a: 'GOV.UK says you will usually get a decision within 3 weeks of proving your identity and handing in your documents. Check the official processing times before you book anything you cannot change.' },
      { q: 'Can my family apply together on one form?', a: 'No. Each person needs their own application, fee and appointment. You can apply on behalf of your partner and child if they cannot apply themselves.' },
    ],
    official: [
      { label: 'Check if you need a UK visa (GOV.UK)', url: 'https://www.gov.uk/check-uk-visa' },
      { label: 'Standard Visitor visa (GOV.UK)', url: 'https://www.gov.uk/standard-visitor' },
    ],
    checkedOn: '8 December 2026',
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
    process: [
      'Find the right visa. Some passports can use the Electronic Travel Authority (subclass 601) or the eVisitor (subclass 651) instead; the official visa finder tells you.',
      'Choose the stream of the Visitor visa (subclass 600): Tourist for holidays and family visits, Business visitor for short business trips, or Sponsored family, where a family member who is an Australian citizen or permanent resident sponsors you.',
      'Apply online with a complete set of documents. For the Tourist stream from abroad, you must be outside Australia both when you apply and when the visa is decided.',
      'Give biometrics or have a health check if you are asked to after applying.',
      'Get the decision. On the Tourist stream, Home Affairs might grant a stay of 3, 6 or 12 months; Business visitor stays are up to 3 months.',
    ],
    documents: [...commonDocs, 'Invitation letter from family in Australia, if visiting them'],
    extraSteps: [],
    mustShow: [
      { title: 'You are a genuine visitor', body: 'Your visit is for the purpose you give. Business visitors can make short visits but cannot work or sell goods or services.' },
      { title: 'You have enough money', body: 'Enough funds to support yourself during your stay and to leave Australia.' },
    ],
    goodToKnow: [
      'The processing time guide shows how long recently decided applications took. Home Affairs says it is a guide only, not specific to your application.',
      'On the Sponsored family stream, Home Affairs might ask your sponsor to pay a security bond.',
    ],
    tools: [
      { label: 'Global visa processing times (Home Affairs)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-processing-times/global-visa-processing-times', note: 'How long recently decided applications took, visa by visa, updated monthly.' },
      { label: 'Visitor visa, subclass 600 (Home Affairs)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600', note: 'Each stream, how long it lets you stay and its current cost.' },
    ],
    faqs: [
      { q: 'Can I be in Australia while my visitor visa is decided?', a: 'Not if you applied from abroad for the Tourist stream. Home Affairs says you must be outside Australia both when you apply and when the visa is decided.' },
      { q: 'How long can I stay on an Australian visitor visa?', a: 'On the Tourist stream, Home Affairs might grant 3, 6 or 12 months. Business visitor stays are up to 3 months.' },
      { q: 'How long does an Australian visitor visa take?', a: 'Check the official processing time guide. It is based on recently decided applications, and Home Affairs says it is a guide only, not specific to yours.' },
    ],
    official: [{ label: 'Visa finder (Home Affairs)', url: 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-finder' }],
    checkedOn: '8 December 2026',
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
    process: [
      'Check whether your passport is exempt, on the official list.',
      'Get your documents ready: a passport valid for at least 6 months with a blank page, a selfie or passport-type photo, your email and phone number, your flights and your hotel booking.',
      'Add the documents for your reason for travel: an invitation and your host’s ID for a family visit, a company letter and registration for business, a hospital referral for treatment.',
      'Apply and pay online on the official eTA site. Processing usually takes three working days but can take longer, so the Kenyan government recommends applying at least two weeks before you travel.',
      'Travel with your approved eTA. The immigration officer decides on entry when you arrive.',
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
      'Exempt from the eTA: citizens of Burundi, the DR Congo, Rwanda, South Sudan, Tanzania and Uganda for up to 180 days, and nationals of most other African countries and some others for up to 60 or 90 days. The official list says which passports.',
    ],
    mustShow: [],
    goodToKnow: [
      'Infants and children need their own approved eTA, like every other visitor.',
      'The official site warns that travellers who do not submit their information before departure may be denied boarding or charged a penalty on arrival.',
      'An eTA is permission to travel, not a promise of entry: the immigration officer decides when you land.',
      'Passengers in transit who stay inside the airport do not need an eTA.',
    ],
    tools: [
      { label: 'Kenya eTA: how to apply and who is exempt', url: 'https://etakenya.go.ke/how-to-apply', note: 'The official list of exempt passports and the documents to upload.' },
      { label: 'Kenya eTA: general information', url: 'https://etakenya.go.ke/general-information', note: 'How long processing takes and how early to apply.' },
    ],
    faqs: [
      { q: 'Does my child need a Kenya eTA?', a: 'Yes. The official eTA site says every visitor, infants and children included, needs an approved eTA before the journey starts, unless their passport is exempt.' },
      { q: 'How early should I apply for a Kenya eTA?', a: 'Processing usually takes three working days but can take longer, and the official site also offers urgent processing. The Kenyan government recommends applying at least two weeks before you travel.' },
      { q: 'I am only changing planes in Nairobi. Do I need an eTA?', a: 'Not if you stay inside the airport: passengers in transit who do not leave the airport are exempt. If you leave the airport, you need one unless your passport is exempt.' },
    ],
    official: [],
    checkedOn: '8 December 2026',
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
    process: [
      'Apply on the official e-Visa portal, uploading your photo and the photo page of your passport.',
      'Pay the e-Visa fee online by card or payment wallet.',
      'Watch your email. If a photo or document is not right, you are asked to upload it again, normally within 24 hours. Your Electronic Travel Authorisation (ETA) is sent by email.',
      'Before you land, fill in the free e-Arrival card online, within 72 hours of arrival.',
      'Fly to India with the printed ETA and show it at immigration, where the e-Visa is stamped in your passport. Only authorised immigration check posts accept e-Visa holders, so check that your arrival airport is on the official list.',
    ],
    documents: [
      'Passport valid for at least six months from arrival, with two blank pages',
      'Scanned photo and passport page in the format the portal asks for',
      'For business or medical visas: an invitation or hospital letter',
    ],
    extraSteps: ['OCI cardholders do not need a visa to visit India.'],
    mustShow: [],
    goodToKnow: [
      'The Government of India charges no emergency or express fee for an e-Visa, so be wary of any site that offers to speed one up for a government fee. Our own service fee is for our help and is always shown separately.',
      'e-Tourist visas come for 30 days, 1 year or 5 years. On the 1-year and 5-year visas, your stays may not add up to more than 180 days in a calendar year.',
      'Got a new passport? The portal can now transfer an existing ETA from your old passport to the new one.',
      'Every foreign national, OCI cardholders included, fills in the e-Arrival card. It is free and is arrival information, not a visa.',
    ],
    tools: [
      { label: 'Indian e-Visa portal', url: 'https://indianvisaonline.gov.in/evisa/tvoa.html', note: 'Eligible nationalities, every e-Visa type, how long each lasts, and the application.' },
      { label: 'India e-Arrival card', url: 'https://indianvisaonline.gov.in/earrival/', note: 'The free arrival form to fill in before you land.' },
    ],
    faqs: [
      { q: 'Is there an express or emergency Indian e-Visa?', a: 'No. The Government of India says it makes no provision for charging any emergency or express fee for an e-Visa.' },
      { q: 'How long can I stay on an Indian e-Tourist visa?', a: 'The 30-day e-Tourist visa allows multiple entries within 30 days. On the 1-year and 5-year e-Tourist visas, your total stay may not exceed 180 days in a calendar year.' },
      { q: 'I have an OCI card. Do I need an Indian visa?', a: 'No. OCI cardholders do not need a visa to visit India, but they still fill in the free e-Arrival card before landing.' },
    ],
    official: [],
    checkedOn: '8 December 2026',
  },
];

/** Every official page for a country, the live tools first, without repeats. */
export const sourcesFor = (v: Visa): Link[] =>
  [...v.tools, ...v.official].filter((l, i, all) => all.findIndex((m) => m.url === l.url) === i);

/** The country as it reads inside a sentence: 'a visa for the United States', 'a visa for Canada'. */
export const inSentence = (country: string): string =>
  /^United\b/.test(country) ? `the ${country}` : country;
