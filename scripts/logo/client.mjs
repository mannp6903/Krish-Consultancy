// The client's logo (scripts/logo/client-logo.jpg, 1600 x 1600, as the firm
// sent it): a gold serif K with a peacock feather across it and "Krish
// Consultancy" under it, on navy. Nothing here redraws it: unblend() lifts a
// part of it off its navy, so the website can set it on its own navy.
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const CLIENT = fileURLToPath(new URL('./client-logo.jpg', import.meta.url));
// The navy the logo is drawn on, measured from the image.
export const GROUND = [12.2, 36.6, 79.0];
// Where the parts are in the image (x, y, width, height), with a margin.
export const PARTS = {
  mark: [356, 286, 914, 880], // the K and the feather
  name: [244, 1250, 1122, 134], // Krish Consultancy
  logo: [244, 286, 1122, 1098], // both, as the client set them
};

// Every pixel of the image is the logo's colour laid over the navy at some
// opacity. Take the navy back out: a pixel within a few steps of it becomes
// clear, one far from it opaque, and in between it keeps the colour that,
// over this navy, gives the pixel back exactly. So on the website's navy the
// logo looks as it does in the image, edges and fine strands included.
export async function unblend([left, top, width, height], { noise = 6, full = 100 } = {}) {
  const { data } = await sharp(CLIENT).extract({ left, top, width, height }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(width * height * 4);
  const [br, bg, bb] = GROUND;
  for (let i = 0, j = 0; i < data.length; i += 3, j += 4) {
    const dr = data[i] - br, dg = data[i + 1] - bg, db = data[i + 2] - bb;
    const d = Math.hypot(dr, dg, db);
    if (d <= noise) continue;
    // the least opacity that keeps the colour in range, at the very least
    const least = Math.max(
      dr > 0 ? dr / (255 - br) : -dr / br,
      dg > 0 ? dg / (255 - bg) : -dg / bg,
      db > 0 ? db / (255 - bb) : -db / bb,
    );
    const a = Math.min(1, Math.max(least, (d - noise) / (full - noise)));
    out[j] = Math.round(Math.min(255, Math.max(0, br + dr / a)));
    out[j + 1] = Math.round(Math.min(255, Math.max(0, bg + dg / a)));
    out[j + 2] = Math.round(Math.min(255, Math.max(0, bb + db / a)));
    out[j + 3] = Math.round(a * 255);
  }
  // trim to what is left
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (out[(y * width + x) * 4 + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const img = sharp(out, { raw: { width, height, channels: 4 } }).extract({ left: x0, top: y0, width: w, height: h });
  return { buffer: await img.png().toBuffer(), width: w, height: h, x: left + x0, y: top + y0 };
}
