'use strict';
// Server-side Google OAuth via Supabase Auth PKCE. Never stores tokens in localStorage.
const crypto = require('node:crypto');
const { AsyncLocalStorage } = require('node:async_hooks');
const context = new AsyncLocalStorage();
const enabled = process.env.APP_AUTH_MODE === 'google';
const origin = String(process.env.APP_AUTH_ORIGIN || '').replace(/\/$/, '');
const base = String(process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const key = process.env.SUPABASE_PUBLISHABLE_KEY || '';
const sessionCookie = '__Host-vr-session';
const verifierCookie = '__Host-vr-oauth-verifier';
const options = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' };
function validHttpsOrigin(str) {
  try { const u = new URL(str); return u.protocol === 'https:' && u.origin === str; } catch { return false; }
}
const configured = Boolean(key && validHttpsOrigin(base) && validHttpsOrigin(origin));
function cookie(req, name) {
  for (const pair of String(req.headers.cookie || '').split(';')) {
    const i = pair.indexOf('=');
    if (i < 0 || pair.slice(0, i).trim() !== name) continue;
    try { return decodeURIComponent(pair.slice(i + 1)); } catch { return ''; }
  }
  return '';
}
function credentials() {
  const current = context.getStore();
  if (!enabled || !configured || !current?.token) throw new Error('Account context required');
  return { base, key, token: current.token };
}
async function authRequest(path, token, body) {
  const response = await fetch(base + '/auth/v1/' + path, {
    method: body === undefined ? 'GET' : 'POST',
    headers: { apikey: key, ...(token ? { Authorization: 'Bearer ' + token } : {}), 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) return null;
  return response.json();
}
async function verified(req) {
  const token = cookie(req, sessionCookie);
  if (!token || !configured) return null;
  const user = await authRequest('user', token);
  if (!user || user.is_anonymous || user.role !== 'authenticated' || !user.id ||
      !Array.isArray(user.app_metadata?.providers) || !user.app_metadata.providers.includes('google')) return null;
  return { token, id: user.id };
}
function install(app) {
  const page = '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sign in</title><body style="font-family:system-ui;max-width:32rem;margin:15vh auto;padding:24px"><h1>Sign in to your private account</h1><p>Access only your own records. Sign in again with Google when your session expires.</p><a href="/auth/google">Continue with Google</a></body></html>';
  app.use('/auth', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  app.get('/auth/session', async (req, res) => {
    if (!enabled) return res.json({ mode: 'pilot' });
    try { return res.json({ mode: 'google', signedIn: Boolean(await verified(req)) }); }
    catch { return res.status(503).json({ mode: 'google', signedIn: false }); }
  });
  if (!enabled) return;
  app.get('/auth/login', (_req, res) => configured ? res.type('html').send(page) : res.status(503).send('Google sign-in is not configured.'));
  app.get('/auth/google', (req, res) => {
    if (!configured) return res.status(503).send('Google sign-in is not configured.');
    const verifier = crypto.randomBytes(48).toString('base64url');
    const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
    res.cookie(verifierCookie, verifier, { ...options, maxAge: 300000 });
    const url = new URL(base + '/auth/v1/authorize');
    url.search = new URLSearchParams({ provider: 'google', redirect_to: origin + '/auth/callback', code_challenge: challenge, code_challenge_method: 's256' }).toString();
    return res.redirect(303, url.toString());
  });
  app.get('/auth/callback', async (req, res) => {
    const verifier = cookie(req, verifierCookie);
    res.clearCookie(verifierCookie, options);
    if (!configured || !verifier || typeof req.query.code !== 'string') return res.redirect(303, '/auth/login');
    try {
      const session = await authRequest('token?grant_type=pkce', null, { auth_code: req.query.code, code_verifier: verifier });
      if (!session?.access_token) return res.redirect(303, '/auth/login');
      const ttl = Math.min(3600, Number(session.expires_in) || 0);
      if (ttl <= 0) return res.redirect(303, '/auth/login');
      res.cookie(sessionCookie, session.access_token, { ...options, maxAge: ttl * 1000 });
      return res.redirect(303, '/');
    } catch { return res.status(503).send('Sign-in service unavailable. Please retry.'); }
  });
  app.post('/auth/logout', (req, res) => {
    if (req.headers.origin !== origin) return res.status(403).send('Invalid origin.');
    res.clearCookie(sessionCookie, options);
    return res.redirect(303, '/auth/login');
  });
  app.use(async (req, res, next) => {
    const api = req.path.startsWith('/api/') || req.path === '/api';
    const dashboard = req.path === '/' || req.path === '/index.html';
    if ((!api && !dashboard) || (req.method === 'GET' && req.path === '/api/health')) return next();
    res.set('Cache-Control', 'no-store');
    if (!configured) return res.status(503).json({ error: 'Google sign-in is not configured.' });
    // Cookie-authenticated writes require exact same-origin, not a caller-supplied allowlist.
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin !== origin) return res.status(403).json({ error: 'Invalid origin.' });
    try {
      const user = await verified(req);
      if (!user) return dashboard ? res.redirect(303, '/auth/login') : res.status(401).json({ error: 'Sign in with Google.' });
      return context.run(user, next);
    } catch { return res.status(503).json({ error: 'Sign-in service unavailable.' }); }
  });
}
module.exports = { enabled, configured, credentials, install };
