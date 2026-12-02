// Build-time world map: Natural Earth land outlines (world-atlas, ISC) projected
// with d3-geo, turned into a dot grid. Runs once during the build; no map service.
import { geoNaturalEarth1, geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
import landTopo from 'world-atlas/land-110m.json';

export const MAP_W = 1000;
export const MAP_H = 470;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const topo = landTopo as any;
const land = feature(topo, topo.objects.land) as unknown as GeoJSON.FeatureCollection<GeoJSON.MultiPolygon>;

// Drop Antarctica so the map spends its space on places people fly to.
const trimmed: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: land.features.map((f) => ({
    ...f,
    geometry: {
      type: 'MultiPolygon',
      coordinates: (f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates : [f.geometry.coordinates as never]).filter(
        (poly: number[][][]) => !poly[0].every(([, lat]) => lat < -55),
      ),
    },
  })) as GeoJSON.Feature[],
};

const projection = geoNaturalEarth1().fitExtent([[6, 6], [MAP_W - 6, MAP_H - 6]], trimmed);

export function project(lon: number, lat: number): [number, number] {
  const p = projection([lon, lat]) ?? [0, 0];
  return [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];
}

/** Grid of dots that fall on land, as one compact SVG path. */
export function landDotsPath(step = 7): string {
  const parts: string[] = [];
  for (let y = step / 2; y < MAP_H; y += step) {
    for (let x = step / 2; x < MAP_W; x += step) {
      const ll = projection.invert?.([x, y]);
      if (ll && geoContains(trimmed, ll)) parts.push(`M${x.toFixed(1)} ${y.toFixed(1)}h0`);
    }
  }
  return parts.join('');
}

/** A gentle arc between two projected points, bowed upward. */
export function arc(a: [number, number], b: [number, number]): string {
  const [x1, y1] = a;
  const [x2, y2] = b;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const bow = Math.min(140, len * 0.32);
  // Normal pointing "up" the screen.
  let nx = -dy / len;
  let ny = dx / len;
  if (ny > 0) { nx = -nx; ny = -ny; }
  const cx = mx + nx * bow;
  const cy = my + ny * bow;
  return `M${x1} ${y1}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
}
