// /.well-known/security.txt (RFC 9116): where to report a security problem
// with the website. It points to the contact page, and it is written afresh
// with every build, so its expiry date is always a year ahead.
import type { APIRoute } from 'astro';
import { url } from '../../lib/url';

export const GET: APIRoute = ({ site }) => {
  const abs = (path: string) => new URL(url(path), site).href;
  const expires = new Date(Date.now() + 365 * 24 * 3600 * 1000);
  expires.setUTCHours(0, 0, 0, 0);
  const body = [
    `Contact: ${abs('contact/')}`,
    `Expires: ${expires.toISOString()}`,
    'Preferred-Languages: en',
    `Canonical: ${abs('.well-known/security.txt')}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
