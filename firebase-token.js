'use strict';
const crypto = require('node:crypto');
const CERTS_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cached = { expires: 0, keys: {} };
async function publicKeys(fetcher) {
  if (Date.now() < cached.expires) return cached.keys;
  const res = await fetcher(CERTS_URL, { signal: AbortSignal.timeout(8000), redirect: 'error' });
  if (!res.ok) throw new Error('Firebase verification unavailable');
  const keys = await res.json();
  if (!keys || typeof keys !== 'object' || Array.isArray(keys)) throw new Error('Invalid Firebase key response');
  const ttl = Number(/(?:^|,\s*)max-age=(\d+)/.exec(res.headers.get('cache-control') || '')?.[1] || 0);
  cached = { keys, expires: Date.now() + Math.min(ttl, 3600) * 1000 };
  return keys;
}
async function verifyIdToken(token, projectId, fetcher = global.fetch) {
  if (!projectId || typeof token !== 'string' || token.length > 8192 || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token)) return null;
  const [header, payload, signature] = token.split('.');
  let h, c;
  try { h = JSON.parse(Buffer.from(header,'base64url')); c = JSON.parse(Buffer.from(payload,'base64url')); } catch { return null; }
  if (!h || !c || h.alg !== 'RS256' || typeof h.kid !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(h.kid)) return null;
  const now = Math.floor(Date.now()/1000);
  if (c.iss !== 'https://securetoken.google.com/'+projectId || c.aud !== projectId ||
      typeof c.sub !== 'string' || !c.sub.length || c.sub.length > 128 ||
      !Number.isInteger(c.exp) || c.exp <= now || !Number.isInteger(c.iat) || c.iat > now+30 ||
      !Number.isInteger(c.auth_time) || c.auth_time > now+30 || c.exp-c.iat > 3660 ||
      c.email_verified !== true || c.firebase?.sign_in_provider !== 'google.com') return null;
  const keys = await publicKeys(fetcher);
  if (!Object.hasOwn(keys,h.kid) || typeof keys[h.kid] !== 'string') return null;
  try {
    if (!crypto.verify('RSA-SHA256', Buffer.from(header+'.'+payload), keys[h.kid], Buffer.from(signature,'base64url'))) return null;
  } catch { return null; }
  return { id:c.sub, token, expiresIn: Math.min(3600,c.exp-now) };
}
module.exports = { verifyIdToken };
