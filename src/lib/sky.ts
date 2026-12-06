// The sky shared by the home page hero and the inner-page banners: a sea of
// cloud in three banks and a scatter of stars, generated at build time.

// A seeded random number generator, so the clouds come out the same on every build.
export function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// One tile of a cloud bank, W wide: a run of round puffs along the top over a
// flat base. It starts and ends at the same height, so tiles join seamlessly.
export const W = 3000, H = 300;
function bank(seed: number, base: number, rMin: number, rMax: number, lift: number) {
  const r = rng(seed);
  let x = 0, d = `M0 ${H} L0 ${base}`;
  while (x < W - rMax * 1.4) {
    const rad = rMin + r() * (rMax - rMin);
    const nx = Math.min(x + rad * (1.1 + r() * 0.5), W);
    const ny = base - r() * lift;
    d += ` A${rad.toFixed(0)} ${(rad * 0.82).toFixed(0)} 0 0 1 ${nx.toFixed(0)} ${ny.toFixed(0)}`;
    x = nx;
  }
  d += ` A${rMax} ${(rMax * 0.82).toFixed(0)} 0 0 1 ${W} ${base} L${W} ${H} Z`;
  return d;
}
// `mid` is where the bank's colour turns from its sunlit top to its shaded base.
export const clouds = {
  far: { path: bank(7, 210, 30, 70, 40), mid: 0.5 },
  mid: { path: bank(21, 196, 45, 110, 60), mid: 0.5 },
  near: { path: bank(42, 170, 70, 150, 70), mid: 0.45 },
};
export type CloudBank = keyof typeof clouds;

// A few stars, placed once: faint at dusk, bright at night.
const sr = rng(5);
export const stars = Array.from({ length: 46 }, () => {
  const size = sr() < 0.18 ? 2 : 1;
  return `radial-gradient(${size}px ${size}px at ${(sr() * 100).toFixed(1)}% ${(sr() * 55).toFixed(1)}%, #fff ${size === 2 ? 60 : 50}%, transparent)`;
}).join(',');
