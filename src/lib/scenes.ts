// What stands in the sky of each inner page's banner (see Skyline.astro).
import type skylines from '../data/skylines.json';
import type { PhotoName } from '../data/photos';

export type Scene = keyof typeof skylines | 'plane' | 'none';

// The landmark for a place, by the name of the photograph the site uses for it.
const byPhoto: Partial<Record<PhotoName, Scene>> = {
  toronto: 'toronto', 'new-york': 'new-york', london: 'london', sydney: 'sydney', dubai: 'dubai',
  'taj-mahal': 'taj-mahal', 'ha-long-bay': 'ha-long-bay', maldives: 'maldives',
  nairobi: 'kenya', 'maasai-mara': 'kenya',
};
export const sceneFor = (photo: PhotoName): Scene => byPhoto[photo] ?? 'none';
