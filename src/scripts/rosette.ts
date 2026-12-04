// A guilloché rosette, the engraved pattern on passports and banknotes, drawn
// on a canvas. Three bands: an outer braid of phase-shifted waves, a ring of
// looping epitrochoids, and a fine inner star. With motion allowed it engraves
// itself once (every line grows together over about 1.8 s); otherwise it is
// drawn at once.
type Curve = (t: number) => [number, number];

function bands(R: number): { curves: Curve[]; width: number; alpha: number }[] {
  const TAU = Math.PI * 2;
  const outer: Curve[] = [];
  for (let i = 0; i < 36; i++) {
    const ph = (i / 36) * TAU / 12;
    outer.push((t) => {
      const r = R * (0.83 + 0.075 * Math.sin(12 * t + ph * 12) + 0.03 * Math.sin(36 * t - ph * 30));
      return [r * Math.cos(t), r * Math.sin(t)];
    });
  }
  const middle: Curve[] = [];
  for (let i = 0; i < 18; i++) {
    const ph = (i / 18) * TAU / 9;
    middle.push((t) => {
      const r = R * (0.56 + 0.1 * Math.cos(9 * t + ph * 9) * Math.cos(3 * t));
      const a = t + 0.06 * Math.sin(18 * t + ph);
      return [r * Math.cos(a), r * Math.sin(a)];
    });
  }
  const inner: Curve[] = [];
  for (let i = 0; i < 16; i++) {
    const ph = (i / 16) * TAU;
    inner.push((t) => {
      const r = R * (0.31 + 0.065 * Math.sin(10 * t + ph));
      return [r * Math.cos(t), r * Math.sin(t)];
    });
  }
  // a small seven-petal knot at the centre
  inner.push((t) => {
    const k = 7, a = R * 0.13, b = R * 0.06;
    return [a * Math.cos(t) + b * Math.cos(k * t), a * Math.sin(t) - b * Math.sin(k * t)];
  });
  for (let i = 1; i < 4; i++) {
    const s = 1 - i * 0.16;
    inner.push((t) => {
      const k = 7, a = R * 0.13 * s, b = R * 0.06 * s;
      return [a * Math.cos(t) + b * Math.cos(k * t + i * 0.4), a * Math.sin(t) - b * Math.sin(k * t + i * 0.4)];
    });
  }
  return [
    { curves: outer, width: 0.7, alpha: 0.3 },
    { curves: middle, width: 0.65, alpha: 0.3 },
    { curves: inner, width: 0.6, alpha: 0.28 },
  ];
}

export function drawRosette(canvas: HTMLCanvasElement, color = '226,182,92', animate = true) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const size = canvas.clientWidth;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = canvas.height = Math.round(size * dpr);
  ctx.scale(dpr, dpr);
  ctx.translate(size / 2, size / 2);
  const set = bands(size / 2);
  const STEPS = 1440;
  const TAU = Math.PI * 2;
  const pt = (c: Curve, k: number) => c((k / STEPS) * TAU - Math.PI / 2);

  const strokeRange = (from: number, to: number) => {
    for (const band of set) {
      ctx.lineWidth = band.width;
      ctx.strokeStyle = `rgba(${color},${band.alpha})`;
      ctx.beginPath();
      for (const c of band.curves) {
        let [x, y] = pt(c, from);
        ctx.moveTo(x, y);
        for (let k = from + 1; k <= to; k++) { [x, y] = pt(c, k); ctx.lineTo(x, y); }
      }
      ctx.stroke();
    }
  };

  const still = !animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) { strokeRange(0, STEPS); return; }
  const DURATION = 1800;
  let start = 0;
  let done = 0;
  const ease = (x: number) => 1 - Math.pow(1 - x, 3);
  const frame = (now: number) => {
    if (!start) start = now;
    const p = Math.min(1, (now - start) / DURATION);
    const upto = Math.round(ease(p) * STEPS);
    if (upto > done) { strokeRange(done, upto); done = upto; }
    if (p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
