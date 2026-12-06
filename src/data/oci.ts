// OCI services for applicants in Kenya, based on the High Commission of India,
// Nairobi pages (checked 3 Dec 2026). The High Commission can change its rules
// or ask for more documents, so every page links to the official source.

export const ociSources = {
  newOci: 'https://hcinairobi.gov.in/eoinrb_pages/NTYz',
  misc: 'https://hcinairobi.gov.in/eoinrb_pages/NTY0',
  portal: 'https://ociservices.gov.in/',
  appointment: 'https://hcinairobi.gov.in/getappointment',
  /** Consular notice of 3 November 2026: the late passport-update penalty is waived for a time. */
  waiverNotice: 'https://www.hcinairobi.gov.in/public_files/assets/pdf/Consular_Notice_Waiver_of_penalty_for_delays_in_Updation_on_e_OCI_Portal.pdf',
  faq: 'https://ociservices.gov.in/onlineOCI/faq',
};

export const ociCheckedOn = '6 December 2026';

/** The passport-update fee after the free three months, as the High Commission lists it on
 *  ociSources.misc ("Ksh. 3230 equivalent to USD 25 + ICWF"). Update it when that page changes. */
export const ociLateUpdateFee = 'KSh 3,230 (USD 25 plus the ICWF charge)';

/** The one-time waiver of that fee announced in ociSources.waiverNotice. It is shown only on
 *  builds made before it ends, so a rebuild after 31 December 2026 drops it by itself. */
export const ociLateFeeWaiver = {
  text: 'The Government of India has waived the late fee, as a one-time measure, for fresh applications made between 1 November and 31 December 2026.',
  active: Date.now() <= Date.parse('2026-12-31T23:59:59+03:00'),
};

export type OciService = {
  slug: string;
  name: string;
  title: string;
  short: string;
  /** Search result description, 70 to 165 characters. */
  seoDescription: string;
  visit: 'yes' | 'no' | 'depends';
  visitNote: string;
  feeNote?: string;
  steps: string[];
  documents: string[];
  source: string;
};

export const ociServices: OciService[] = [
  {
    slug: 'new-application',
    seoDescription:
      'Apply for a new OCI card in Kenya: who qualifies, the documents, the photo rules and the in-person appointment at the High Commission of India in Nairobi.',
    name: 'New OCI card',
    title: 'Apply for a new OCI card',
    short: 'For people of Indian origin, and spouses of Indian citizens or OCI cardholders married for at least two years, applying for the first time.',
    visit: 'yes',
    visitNote:
      'Yes. The High Commission only accepts applications from the applicant in person, with an appointment. We prepare everything, but we cannot submit for you.',
    steps: [
      'We confirm which category you apply under: your own old Indian passport, your parents, grandparents, great-grandparents, or your spouse.',
      'We fill in the online application on the OCI Services portal with you.',
      'We scan and upload your documents, photo and signature (a thumb impression for children).',
      'We book your appointment at the High Commission in Gigiri.',
      'You attend in person with the originals and a set of self-attested photocopies. Originals are returned once checked.',
    ],
    documents: [
      'Current passport (plus proof of residence if you are not Kenyan)',
      'Birth certificate',
      'Proof of Indian origin: old Indian passport, renunciation or surrender certificate, or a parent’s or grandparent’s Indian passport or domicile certificate',
      'Parents’ birth certificates (and grandparents’ if applying through them)',
      'Marriage certificate and a copy of your spouse’s passport, if married',
      'Proof of address and proof of occupation',
      'Square photo, at least 51 × 51 mm, light plain background, no border',
      'Former holders of an Indian election or ration card surrender it and sign a declaration',
    ],
    source: ociSources.newOci,
  },
  {
    slug: 'new-passport',
    seoDescription:
      'Link a new passport to your OCI card. Free within three months of getting it; after that, a fee and a visit to the High Commission of India in Nairobi.',
    name: 'New passport update',
    title: 'Update your OCI after getting a new passport',
    short: 'Link your new passport number to your existing OCI card.',
    visit: 'depends',
    visitNote:
      'Not if you update within three months of getting the new passport. After three months, you visit the High Commission after your application is checked.',
    feeNote: `Free within three months of the new passport. After that, the High Commission lists ${ociLateUpdateFee}.${ociLateFeeWaiver.active ? ` ${ociLateFeeWaiver.text}` : ''} Check their page for the current fee.`,
    steps: [
      'We log in to the OCI Services portal and verify your profile with your last linked passport number, OCI card number and date of birth.',
      'We choose passport particulars update, complete the form and upload your documents.',
      'After the High Commission checks it, you receive an email. If a visit is needed, it tells you when to submit and pay.',
      'Once approved, you download your new digital card from the e-OCI Card tab.',
    ],
    documents: [
      'Status report copy',
      'Copy of your current passport (both passports if you hold two nationalities)',
      'OCI card copy, front and back',
      'Printout of the entry-permission email',
      'Signed OCI update form',
    ],
    source: ociSources.misc,
  },
  {
    slug: 'address-occupation',
    seoDescription:
      'Change the address or occupation on your OCI card online: the steps, the proof you need and how to download your updated digital card.',
    name: 'Address or occupation change',
    title: 'Change the address or occupation on your OCI',
    short: 'Update the address or occupation recorded on your OCI.',
    visit: 'no',
    visitNote: 'No. The High Commission describes this as an online-only service.',
    steps: [
      'We open Change in Address/Occupation on the OCI Services portal.',
      'We complete the form and upload your proof.',
      'Once approved, you download the updated digital card from the e-OCI Card tab.',
    ],
    documents: ['Proof of address', 'Proof of occupation'],
    source: ociSources.misc,
  },
  {
    slug: 'personal-details',
    seoDescription:
      'Change the name, date of birth or nationality on your OCI card, for example after marriage: the steps, the documents and the visit in Nairobi.',
    name: 'Name, date of birth or nationality change',
    title: 'Change your name, date of birth or nationality on your OCI',
    short: 'Correct or change personal details on your OCI, such as your name after marriage.',
    visit: 'yes',
    visitNote: 'Yes. You attend the High Commission with the application printout and original documents.',
    steps: [
      'We open Personal Particulars Updation on the OCI Services portal and complete the form.',
      'We upload your documents and book your appointment.',
      'You visit the High Commission with the printout and originals to submit and pay.',
      'Once approved, you download your new digital card from the e-OCI Card tab.',
    ],
    documents: [
      'Current passport and a copy (plus proof of residence if you are not Kenyan)',
      'Citizenship certificate',
      'Old OCI card and the old passport linked to it, originals and copies',
      'For a name change: deed poll, gazette notification or sworn affidavit',
      'Marriage certificate and a copy of your spouse’s passport, if relevant',
      'Proof of address and proof of occupation',
    ],
    source: ociSources.misc,
  },
];
