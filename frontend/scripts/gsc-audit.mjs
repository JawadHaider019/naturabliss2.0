/**
 * Read-only Google Search Console audit script (zero external dependencies).
 * Uses a Google Cloud Service Account JSON key to query:
 *   1. Search Analytics (last 7 days & top queries/pages)
 *   2. Sitemaps status
 *   3. URL Inspection (for key URLs passed as args or defaults)
 *
 * Usage:
 *   node gsc-audit.mjs [keyPath] [siteUrl] [url1 url2 ...]
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import http from 'node:http';

const DEFAULT_OAUTH_PATH = 'C:\\Users\\Jadi\\.gsc\\naturabliss-oauth.json';
const DEFAULT_SA_PATH = 'C:\\Users\\Jadi\\.gsc\\naturabliss-gsc.json';
const isSetup = process.argv[2] === '--setup';
const KEY_PATH = process.argv[2] || (fs.existsSync(DEFAULT_OAUTH_PATH) ? DEFAULT_OAUTH_PATH : DEFAULT_SA_PATH);
const SITE_URL = process.argv[3] || 'https://naturabliss.pk/';
const INSPECT_URLS = process.argv.slice(4);
const DEFAULT_INSPECT_URLS = [
  'https://naturabliss.pk/',
  'https://naturabliss.pk/blog',
  'https://naturabliss.pk/contact',
  'https://naturabliss.pk/blog/rosemary-oil-hair-growth-pakistan-guide',
  'https://naturabliss.pk/blog/split-ends-heat-damage-straightener-pakistan-coconut-kre-bio-guide',
];

function base64url(input) {
  return Buffer.from(input).toString('base64url');
}

async function getAccessToken(key) {
  if (key.refresh_token && key.client_id && key.client_secret) {
    const res = await fetch(key.token_uri || 'https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: key.client_id,
        client_secret: key.client_secret,
        refresh_token: key.refresh_token,
        grant_type: 'refresh_token',
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      throw new Error(`OAuth refresh error: ${JSON.stringify(data)}`);
    }
    return data.access_token;
  }

  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64url(JSON.stringify({
    iss: key.client_email,
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
    aud: key.token_uri || 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now,
  }));
  const unsigned = `${header}.${claim}`;
  const sign = crypto.createSign('RSA-SHA256');
  sign.update(unsigned);
  const signature = sign.sign(key.private_key, 'base64url');
  const jwt = `${unsigned}.${signature}`;

  const res = await fetch(key.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(`OAuth token error: ${JSON.stringify(data)}`);
  }
  return data.access_token;
}

async function runOAuthSetup(clientJsonPath, outPath = DEFAULT_OAUTH_PATH) {
  if (!clientJsonPath || !fs.existsSync(clientJsonPath)) {
    throw new Error(`OAuth client JSON not found at: ${clientJsonPath || '(missing path)'}`);
  }
  const raw = JSON.parse(fs.readFileSync(clientJsonPath, 'utf8'));
  const cfg = raw.installed || raw.web || raw;
  if (!cfg.client_id || !cfg.client_secret) {
    throw new Error('Invalid OAuth client JSON: missing client_id or client_secret.');
  }

  const server = http.createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const redirectUri = `http://127.0.0.1:${port}`;

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', cfg.client_id);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'https://www.googleapis.com/auth/webmasters.readonly');
  authUrl.searchParams.set('access_type', 'offline');
  authUrl.searchParams.set('prompt', 'consent');

  console.log('\nOpen this URL in your browser (sign in as your GSC Owner account):\n');
  console.log(authUrl.toString());
  console.log('\nWaiting for Google OAuth callback on', redirectUri, '...');

  const code = await new Promise((resolve, reject) => {
    server.on('request', (req, res) => {
      const url = new URL(req.url, redirectUri);
      const authCode = url.searchParams.get('code');
      const err = url.searchParams.get('error');
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      if (authCode) {
        res.end('<h2>Authorization complete.</h2><p>You can close this tab and return to your terminal.</p>');
        server.close();
        resolve(authCode);
      } else {
        res.end(`<h2>Authorization failed: ${err || 'missing code'}</h2>`);
        server.close();
        reject(new Error(`OAuth error: ${err || 'missing code'}`));
      }
    });
  });

  const tokenRes = await fetch(cfg.token_uri || 'https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: cfg.client_id,
      client_secret: cfg.client_secret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });
  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.refresh_token) {
    throw new Error(`Token exchange failed: ${JSON.stringify(tokenData)}`);
  }

  fs.mkdirSync(pathDir(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify({
    type: 'oauth2',
    client_id: cfg.client_id,
    client_secret: cfg.client_secret,
    refresh_token: tokenData.refresh_token,
    token_uri: cfg.token_uri || 'https://oauth2.googleapis.com/token',
  }, null, 2));
  console.log(`\nSaved OAuth credentials to: ${outPath}`);
}

function pathDir(p) {
  return p.replace(/[\\/][^\\/]+$/, '');
}

async function gscFetch(token, url, method = 'GET', body = null) {
  const res = await fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  try {
    return { ok: res.ok, status: res.status, data: JSON.parse(text) };
  } catch {
    return { ok: res.ok, status: res.status, data: text };
  }
}

function isoDateDaysAgo(days) {
  const d = new Date(Date.now() - days * 86400000);
  return d.toISOString().slice(0, 10);
}

async function main() {
  if (isSetup) {
    await runOAuthSetup(process.argv[3], process.argv[4]);
    return;
  }
  if (!fs.existsSync(KEY_PATH)) {
    console.error(`Service account key not found at: ${KEY_PATH}`);
    process.exit(1);
  }
  const key = JSON.parse(fs.readFileSync(KEY_PATH, 'utf8'));
  const token = await getAccessToken(key);
  const encodedSite = encodeURIComponent(SITE_URL);

  const startDate = isoDateDaysAgo(10);
  const endDate = isoDateDaysAgo(2);

  const [totals, topQueries, topPages, sitemaps] = await Promise.all([
    gscFetch(
      token,
      `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`,
      'POST',
      { startDate, endDate, rowLimit: 1 }
    ),
    gscFetch(
      token,
      `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`,
      'POST',
      { startDate, endDate, dimensions: ['query'], rowLimit: 15 }
    ),
    gscFetch(
      token,
      `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`,
      'POST',
      { startDate, endDate, dimensions: ['page'], rowLimit: 15 }
    ),
    gscFetch(
      token,
      `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/sitemaps`
    ),
  ]);

  const urlsToInspect = INSPECT_URLS.length > 0 ? INSPECT_URLS : DEFAULT_INSPECT_URLS;
  const inspections = [];
  for (const inspectionUrl of urlsToInspect) {
    const r = await gscFetch(
      token,
      'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect',
      'POST',
      { inspectionUrl, siteUrl: SITE_URL }
    );
    const idx = r.data?.inspectionResult?.indexStatusResult;
    inspections.push({
      url: inspectionUrl,
      ok: r.ok,
      verdict: idx?.verdict || r.data?.error?.message || r.status,
      coverageState: idx?.coverageState,
      indexingState: idx?.indexingState,
      lastCrawlTime: idx?.lastCrawlTime,
      googleCanonical: idx?.googleCanonical,
      userCanonical: idx?.userCanonical,
    });
  }

  console.log(JSON.stringify({
    siteUrl: SITE_URL,
    dateRange: { startDate, endDate },
    totals: totals.data,
    topQueries: topQueries.data,
    topPages: topPages.data,
    sitemaps: sitemaps.data,
    inspections,
  }, null, 2));
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
