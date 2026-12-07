import type { PhotoName } from './photos';

// Destinations shown in the home page route explorer and the holidays gallery. Each opens a WhatsApp fare request.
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
  { name: 'Dubai', country: 'United Arab Emirates', photo: 'dubai', from: 'NBO', to: 'DXB', note: 'Skyline, souks and desert evenings', size: 'big' },
  { name: 'London', country: 'United Kingdom', photo: 'london', from: 'NBO', to: 'LHR', note: 'Family visits and city breaks', visa: 'visas/uk/' },
  { name: 'Toronto', country: 'Canada', photo: 'toronto', from: 'NBO', to: 'YYZ', note: 'Visit family, study or explore', visa: 'visas/canada/' },
  { name: 'Ha Long Bay', country: 'Vietnam', photo: 'ha-long-bay', from: 'NBO', to: 'HAN', note: 'Limestone islands and emerald water', size: 'wide' },
  { name: 'New York', country: 'United States', photo: 'new-york', from: 'NBO', to: 'JFK', note: 'The city that never sleeps', visa: 'visas/usa/' },
  { name: 'Sydney', country: 'Australia', photo: 'sydney', from: 'NBO', to: 'SYD', note: 'Harbour, beaches and family', visa: 'visas/australia/' },
  { name: 'Maldives', country: 'Maldives', photo: 'maldives', from: 'NBO', to: 'MLE', note: 'Overwater villas and lagoons' },
  { name: 'Maasai Mara', country: 'Kenya', photo: 'maasai-mara', from: 'AMD', to: 'NBO', note: 'Wildlife on the open plains of Kenya', visa: 'visas/kenya/' },
];

// Map positions (longitude, latitude) for the route explorer.
export const hubs = {
  NBO: { name: 'Nairobi', lon: 36.82, lat: -1.29 },
  AMD: { name: 'Ahmedabad', lon: 72.57, lat: 23.02 },
};
export const coords: Record<string, [number, number]> = {
  Dubai: [55.27, 25.2],
  London: [-0.13, 51.51],
  Toronto: [-79.38, 43.65],
  'Ha Long Bay': [107.08, 20.91],
  'New York': [-74.0, 40.71],
  Sydney: [151.21, -33.87],
  Maldives: [73.51, 4.18],
  'Maasai Mara': [35.1, -1.5],
};
