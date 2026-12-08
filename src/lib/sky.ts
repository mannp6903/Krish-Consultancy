// The sky shared by the home page hero and the inner-page banners: three banks
// of real cloud (Clouds.astro) and a scatter of stars, placed at build time.

// A seeded random number generator, so the clouds come out the same on every build.
export function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The three banks of cloud (src/components/Clouds.astro), furthest first.
export type CloudBank = 'far' | 'mid' | 'near';

// A few stars, placed once: faint at dusk, bright at night.
const sr = rng(5);
export const stars = Array.from({ length: 46 }, () => {
  const size = sr() < 0.18 ? 2 : 1;
  return `radial-gradient(${size}px ${size}px at ${(sr() * 100).toFixed(1)}% ${(sr() * 55).toFixed(1)}%, #fff ${size === 2 ? 60 : 50}%, transparent)`;
}).join(',');
