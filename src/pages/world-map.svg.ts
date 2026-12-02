import type { APIRoute } from 'astro';
import { landDotsPath, MAP_W, MAP_H } from '../lib/map';

// The dotted world map, generated once at build time and cached by browsers.
export const GET: APIRoute = () => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_W} ${MAP_H}"><path d="${landDotsPath(7)}" stroke="#2f8a87" stroke-width="3.6" stroke-linecap="round" fill="none"/></svg>`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
