// Gives each visitor a one-hour pass to the astronaut channel, and nothing else.
// The Ably key is read from Netlify's private settings (ABLY_API_KEY). Never write it in this project.
import { createHmac } from 'node:crypto';

const b64 = v => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');
const reply = (body, status = 200, key = 'ok') => new Response(body, { status, headers: { 'content-type': 'text/plain', 'cache-control': 'no-store', 'x-crew-key': key } });

export default async req => {
  if (req.headers.get('sec-fetch-site') === 'cross-site') return reply('', 403);
  const key = (process.env.ABLY_API_KEY || '').trim(), cut = key.indexOf(':');
  if (cut < 1 || cut === key.length - 1) return reply('', 200, key ? 'incomplete' : 'missing'); // the site still works, just without other visitors
  const who = new URL(req.url).searchParams.get('c') || '';
  if (!/^[a-z0-9]{8,24}$/.test(who)) return reply('', 400);
  const now = Math.floor(Date.now() / 1000);
  const text = b64({ typ: 'JWT', alg: 'HS256', kid: key.slice(0, cut) }) + '.' + b64({
    iat: now, exp: now + 3600, 'x-ably-clientId': who,
    'x-ably-capability': JSON.stringify({ 'two-telescopes': ['publish', 'message-subscribe'] }),
    'ably.limits.publish.perAttachment.maxRate.*': 6,
  });
  return reply(text + '.' + createHmac('sha256', key.slice(cut + 1)).update(text).digest('base64url'));
};

export const config = { path: '/crew-pass' };
