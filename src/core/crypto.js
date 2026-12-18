export function normalizePem(pem) {
  return String(pem || '').replace(/\\n/g, '\n').trim();
}

export function extractKeyBase64(pem) {
  return normalizePem(pem).replace(/-----(BEGIN|END) PRIVATE KEY-----/g, '').replace(/\s/g, '');
}

export function str2ab(str) {
  var u8 = new Uint8Array(str.length);
  for (var i = 0; i < str.length; i++) u8[i] = str.charCodeAt(i);
  return u8.buffer;
}

export function b64urlRaw(bytes) {
  var s = '';
  for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function b64url(obj) {
  return b64urlRaw(new TextEncoder().encode(JSON.stringify(obj)));
}

export async function generateJWT(settings) {
  var pem = normalizePem(settings.privateKeyPem);
  var raw = atob(extractKeyBase64(pem));
  var key = await crypto.subtle.importKey('pkcs8', str2ab(raw), { name: 'Ed25519' }, false, ['sign']);
  var now = Math.floor(Date.now() / 1000);
  var header = b64url({ alg: 'EdDSA', kid: settings.kid });
  var payload = b64url({ sub: settings.projectId, iat: now - 30, exp: now + 900 });
  var input = header + '.' + payload;
  var sig = await crypto.subtle.sign({ name: 'Ed25519' }, key, new TextEncoder().encode(input));
  return { token: input + '.' + b64urlRaw(new Uint8Array(sig)), exp: now + 840 };
}
