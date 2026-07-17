import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config({ path: path.resolve(process.cwd(), './.env') });

function loadServiceAccount() {
  const saPath = process.env.GOOGLE_SERVICE_ACCOUNT_PATH;
  const saJson = process.env.GOOGLE_SA_JSON;
  if (saJson) {
    try { return JSON.parse(saJson); } catch (e) { return null; }
  }
  if (saPath) {
    try {
      const full = path.isAbsolute(saPath) ? saPath : path.join(process.cwd(), saPath);
      const txt = fs.readFileSync(full, 'utf8');
      return JSON.parse(txt);
    } catch (e) {
      console.error('Failed to load service account JSON from', saPath, e?.message || e);
      return null;
    }
  }
  return null;
}

async function getAccessTokenFromSA() {
  const sa = loadServiceAccount();
  if (!sa || !sa.client_email || !sa.private_key) {
    throw new Error('Service account JSON not found or invalid. Set GOOGLE_SERVICE_ACCOUNT_PATH or GOOGLE_SA_JSON in backend/.env');
  }
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const scope = 'https://www.googleapis.com/auth/cloud-platform';
  const payload = {
    iss: sa.client_email,
    scope,
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now
  };
  const base64url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unsigned = `${base64url(header)}.${base64url(payload)}`;
  const sign = crypto.createSign('RSA-SHA256');
  sign.update(unsigned);
  const signature = sign.sign(sa.private_key, 'base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const jwt = `${unsigned}.${signature}`;

  const resp = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt })
  });
  const j = await resp.json();
  if (!j.access_token) throw new Error(`Token exchange failed: ${JSON.stringify(j)}`);
  return j.access_token;
}

async function tryVertexPredictWithSA(model) {
  const accessToken = await getAccessTokenFromSA();
  console.log('Got access token (truncated):', accessToken.slice(0,30) + '...');
  const url = `https://aiplatform.googleapis.com/v1/${model}:predict`;
  console.log('Calling Vertex predict URL:', url);

  const shapes = [
    { instances: [ { content: 'Hello from local Vertex test: give a short career tip for software engineers.' } ], parameters: { maxOutputTokens: 256 } },
    { instances: [ { input: 'Hello from local Vertex test: give a short career tip for software engineers.' } ], parameters: { maxOutputTokens: 256 } },
    { instances: [ 'Hello from local Vertex test: give a short career tip for software engineers.' ], parameters: { maxOutputTokens: 256 } }
  ];

  for (const body of shapes) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      console.log('Attempt with shape:', JSON.stringify(Object.keys(body)));
      console.log('status', res.status);
      const text = await res.text();
      console.log('body:', text);
      if (res.ok) return;
    } catch (e) {
      console.error('Attempt failed:', e?.message || e);
    }
  }
}

async function tryGenerativeLanguageWithKey() {
  const key = process.env.GOOGLE_API_KEY;
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new Error('No GOOGLE_API_KEY available for Generative Language API fallback');

  // Try a short list of candidate model names to detect which (if any) are enabled for this API key
  const candidates = [
    process.env.GOOGLE_MODEL,
    'gemini-1.5',
    'gemini-1.0',
    'text-bison-001',
    'chat-bison-001',
    'text-bison@001',
    'chat-bison@001',
    'chat-bison',
    'text-bison'
  ].filter(Boolean);

  for (const model of candidates) {
    try {
      const urlWithKey = `https://generativelanguage.googleapis.com/v1beta2/models/${encodeURIComponent(model)}:generate?key=${encodeURIComponent(apiKey)}`;
      const redacted = urlWithKey.replace(/(key=)([^&]+)/, '$1<REDACTED>');
      console.log('\nTrying model:', model);
      console.log('Calling Generative Language API URL:', redacted);

      const res = await fetch(urlWithKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: { text: 'Hello from test' }, maxOutputTokens: 256 }) });
      console.log('status', res.status);
      const text = await res.text();
      console.log('body:', text || '<empty>');
      if (res.ok) {
        console.log('Success with model:', model);
        return;
      }
    } catch (e) {
      console.error('Generative Language call failed for model', model, ':', e?.message || e);
    }
  }
  console.error('All candidate model attempts finished (none returned success).');
}

async function main() {
  console.log('ENV summary:');
  console.log('GOOGLE_SERVICE_ACCOUNT_PATH set?', !!process.env.GOOGLE_SERVICE_ACCOUNT_PATH);
  console.log('GOOGLE_SA_JSON set?', !!process.env.GOOGLE_SA_JSON);
  console.log('GOOGLE_VERTEX_MODEL set?', !!process.env.GOOGLE_VERTEX_MODEL);
  console.log('GOOGLE_API_KEY set?', !!process.env.GOOGLE_API_KEY);

  try {
    const model = process.env.GOOGLE_VERTEX_MODEL;
    const sa = loadServiceAccount();
    if (model) {
      if (!sa) {
        console.error('GOOGLE_VERTEX_MODEL is set but service account JSON not found or invalid.');
      } else {
        await tryVertexPredictWithSA(model);
        return;
      }
    }

    // If no model provided but we have a service account, try to auto-discover models/endpoints
    if (!model && sa) {
      const project = process.env.GOOGLE_PROJECT_ID;
      const location = process.env.GOOGLE_LOCATION || 'us-central1';
      if (!project) {
        console.log('Service account present but GOOGLE_PROJECT_ID is not set; cannot auto-discover models/endpoints.');
      } else {
        try {
          console.log(`Attempting to discover models/endpoints for project=${project} location=${location}`);
          const token = await getAccessTokenFromSA();
          // list models
          const modelsUrl = `https://aiplatform.googleapis.com/v1/projects/${project}/locations/${location}/models`;
          const endpointsUrl = `https://aiplatform.googleapis.com/v1/projects/${project}/locations/${location}/endpoints`;
          const [mres, eres] = await Promise.all([
            fetch(modelsUrl, { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).catch(e=>({ error: e.message })),
            fetch(endpointsUrl, { headers: { Authorization: `Bearer ${token}` } }).then(r=>r.json()).catch(e=>({ error: e.message }))
          ]);
          console.log('Models list response:', Array.isArray(mres?.models) ? `${mres.models.length} models found` : JSON.stringify(mres).slice(0,200));
          console.log('Endpoints list response:', Array.isArray(eres?.endpoints) ? `${eres.endpoints.length} endpoints found` : JSON.stringify(eres).slice(0,200));

          if (Array.isArray(mres?.models) && mres.models.length > 0) {
            console.log('Attempting predict with first discovered model:', mres.models[0].name);
            await tryVertexPredictWithSA(mres.models[0].name);
            return;
          }
          if (Array.isArray(eres?.endpoints) && eres.endpoints.length > 0) {
            console.log('Attempting predict with first discovered endpoint:', eres.endpoints[0].name);
            await tryVertexPredictWithSA(eres.endpoints[0].name);
            return;
          }
        } catch (e) {
          console.error('Auto-discovery failed:', e?.message || e);
        }
      }
    }

    // Fallback to Generative Language API via API key if available
    if (process.env.GOOGLE_API_KEY) {
      await tryGenerativeLanguageWithKey();
      return;
    }

    console.error('No Vertex model/service-account configured and no API key available. Please set GOOGLE_SERVICE_ACCOUNT_PATH and GOOGLE_VERTEX_MODEL in backend/.env, or set GOOGLE_API_KEY for Generative Language API.');
    process.exit(1);
  } catch (e) {
    console.error('Test failed:', e?.message || e);
    process.exit(1);
  }
}

main();
