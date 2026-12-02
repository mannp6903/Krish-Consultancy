import type { PhotoName } from './photos';

// Popular destinations shown in the home page gallery. Each tile opens a WhatsApp fare request.
export type Destination = {
  name: string;
  country: string;
  photo: PhotoName;
  from: string;
  to: string;
  note: string;
  visa?: string;
  size?: 'big' | 'wide';
};

export const destinations: Destination[] = [
  { name: 'Dubai', country: 'United Arab Emirates', photo: 'dubai', from: 'NBO', to: 'DXB', note: 'Skyline, souks and desert evenings', visa: 'visas/uae/', size: 'big' },
  { name: 'London', country: 'United Kingdom', photo: 'london', from: 'NBO', to: 'LHR', note: 'Family visits and city breaks', visa: 'visas/uk/' },
  { name: 'Toronto', country: 'Canada', photo: 'toronto', from: 'NBO', to: 'YYZ', note: 'Visit family, study or explore', visa: 'visas/canada/' },
  { name: 'Ha Long Bay', country: 'Vietnam', photo: 'ha-long-bay', from: 'NBO', to: 'HAN', note: 'Limestone islands and emerald water', size: 'wide' },
  { name: 'New York', country: 'United States', photo: 'new-york', from: 'NBO', to: 'JFK', note: 'The city that never sleeps', visa: 'visas/usa/' },
  { name: 'Sydney', country: 'Australia', photo: 'sydney', from: 'NBO', to: 'SYD', note: 'Harbour, beaches and family', visa: 'visas/australia/' },
  { name: 'Maldives', country: 'Maldives', photo: 'maldives', from: 'NBO', to: 'MLE', note: 'Overwater villas and lagoons' },
  { name: 'Maasai Mara', country: 'Kenya', photo: 'maasai-mara', from: 'AMD', to: 'NBO', note: 'Safari from Gujarat to Kenya' },
];
