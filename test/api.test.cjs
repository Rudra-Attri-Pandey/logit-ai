const { test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
for (const key of ['SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY','OMNIROUTE_API_KEY','GEMINI_API_KEY','SLACK_WEBHOOK_URL']) delete process.env[key];
test('health and invalid API request', async () => {
  const app = require('../server');
  const server = app.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const base = 'http://127.0.0.1:' + server.address().port;
    const health = await fetch(base + '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(health.headers.get('cache-control'), 'no-store');
    assert.equal(health.headers.get('x-powered-by'), null);

    const info = await health.json();
    assert.equal(info.ok, true);
    assert.equal(info.ai, false);
    const post = (body) => fetch(base + '/api/parse', {method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});
    const invalid = await post({});
    assert.equal(invalid.status,400);
    assert.ok((await invalid.json()).error);
    const valid=await post({text:'slept 7 hours'}); assert.equal(valid.status,200); const result=await valid.json(); assert.equal(result.persisted,true); assert.equal(result.ai,false);
  } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
});
