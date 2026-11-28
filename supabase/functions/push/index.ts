// Anas Cutz – Push-Versand (Supabase Edge Function "push")
// Wird von der Datenbank aufgerufen (siehe supabase-push.sql) und schickt
// verschlüsselte Web-Push-Nachrichten (RFC 8291 / RFC 8292) an die Geräte.

const enc = new TextEncoder();

function b64uEncode(buf) {
  const bytes = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function b64uDecode(str) {
  let s = String(str).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  return Uint8Array.from(atob(s), c => c.charCodeAt(0));
}
function concat(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let i = 0;
  for (const p of parts) { out.set(p, i); i += p.length; }
  return out;
}
async function hmac(key, data) {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, data));
}

// Inhalt verschlüsseln (aes128gcm)
export async function encryptPayload(payload, p256dh, auth) {
  const uaPub = b64uDecode(p256dh);
  const authSecret = b64uDecode(auth);
  const as = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const asPub = new Uint8Array(await crypto.subtle.exportKey('raw', as.publicKey));
  const uaKey = await crypto.subtle.importKey('raw', uaPub, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, as.privateKey, 256));
  const prkKey = await hmac(authSecret, shared);
  const ikm = await hmac(prkKey, concat(enc.encode('WebPush: info\0'), uaPub, asPub, new Uint8Array([1])));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, concat(enc.encode('Content-Encoding: aes128gcm\0'), new Uint8Array([1])))).slice(0, 16);
  const nonce = (await hmac(prk, concat(enc.encode('Content-Encoding: nonce\0'), new Uint8Array([1])))).slice(0, 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key,
    concat(enc.encode(payload), new Uint8Array([2]))));
  const header = new Uint8Array(21);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, 4096);
  header[20] = asPub.length;
  return concat(header, asPub, ct);
}

// VAPID-Anmeldung beim Push-Dienst (Apple, Google, Mozilla …)
export async function vapidHeader(endpoint, privateJwk, publicKey, subject) {
  const aud = new URL(endpoint).origin;
  const head = b64uEncode(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claims = b64uEncode(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: subject })));
  const jwk = { kty: 'EC', crv: 'P-256', x: privateJwk.x, y: privateJwk.y, d: privateJwk.d };
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(head + '.' + claims));
  return 'vapid t=' + head + '.' + claims + '.' + b64uEncode(sig) + ', k=' + publicKey;
}

export async function sendOne(sub, payload, cfg, fetchFn) {
  const body = await encryptPayload(payload, sub.p256dh, sub.auth);
  const res = await fetchFn(sub.endpoint, {
    method: 'POST',
    headers: {
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      'TTL': '86400',
      'Urgency': 'high',
      'Authorization': await vapidHeader(sub.endpoint, cfg.jwk, cfg.pub, cfg.subject),
    },
    body,
  });
  return res.status;
}

export async function handle(req, env, fetchFn) {
  if (req.method !== 'POST') return new Response('ok');
  const secret = env('PUSH_HOOK_SECRET');
  if (!secret || req.headers.get('x-hook-secret') !== secret) return new Response('forbidden', { status: 403 });
  const data = await req.json();
  const subs = Array.isArray(data.subs) ? data.subs.slice(0, 50) : [];
  const cfg = { jwk: JSON.parse(env('VAPID_PRIVATE_JWK')), pub: env('VAPID_PUBLIC'), subject: 'mailto:' + env('VAPID_CONTACT') };
  const payload = JSON.stringify({ title: data.title, body: data.body, url: data.url, tag: data.tag });
  const dead = [];
  const results = await Promise.all(subs.map(async s => {
    try {
      const status = await sendOne(s, payload, cfg, fetchFn);
      if (status === 404 || status === 410) dead.push(s.endpoint);
      return status;
    } catch (_e) { return 0; }
  }));
  if (dead.length) {
    try {
      await fetchFn(env('PROJECT_URL') + '/rest/v1/rpc/push_cleanup', {
        method: 'POST',
        headers: { 'apikey': env('PUBLIC_API_KEY'), 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_secret: secret, p_endpoints: dead }),
      });
    } catch (_e) { /* egal */ }
  }
  return new Response(JSON.stringify({ sent: subs.length, results, removed: dead.length }),
    { headers: { 'Content-Type': 'application/json' } });
}

if (typeof Deno !== 'undefined' && Deno.serve) {
  Deno.serve(req => handle(req, k => Deno.env.get(k), fetch));
}
