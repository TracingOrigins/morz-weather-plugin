import { state } from './state.js';
import { pick } from './i18n.js';

var CP1252 = {
  0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86,
  0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C,
  0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95,
  0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B,
  0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F
};

export function bodyBytes(body) {
  var s = String(body == null ? '' : body).replace(/^\uFEFF/, '');
  var bytes = new Uint8Array(s.length);
  for (var i = 0; i < s.length; i++) {
    var c = s.charCodeAt(i);
    bytes[i] = c < 256 ? c : (CP1252[c] !== undefined ? CP1252[c] : (c & 0xff));
  }
  return bytes;
}

export function isGzip(body) {
  if (typeof body !== 'string' || body.length < 2) return false;
  var bytes = bodyBytes(body);
  return bytes[0] === 0x1f && bytes[1] === 0x8b;
}

export async function gunzipBody(body) {
  if (typeof DecompressionStream === 'undefined' || typeof Response === 'undefined' || typeof Blob === 'undefined') {
    throw new Error(pick({ en: 'gzip decompression is not supported by this host', zh: '当前宿主不支持 gzip 解压' }));
  }
  var stream = new Blob([bodyBytes(body)]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(stream).text();
}

export function safeUrl(url) {
  return String(url == null ? '' : url)
    .replace(/([?&](?:key|token|apikey|access_token|authorization)=)[^&#]*/gi, '$1***')
    .replace(/([?&](?:location|locationid)=)[^&#]*/gi, '$1***');
}

export function debugResponse(url, res, stage) {
  if (!console || !console.log || !state.settingsRef || state.settingsRef.debugLog !== true) return;
  try {
    var body = res && res.body;
    var head = typeof body === 'string' ? body.slice(0, 24) : '';
    var hex = typeof body === 'string'
      ? Array.prototype.slice.call(bodyBytes(head)).map(function (b) { return ('0' + b.toString(16)).slice(-2); }).join(' ')
      : '';
    console.log('[MorzWeather] ' + (stage || 'response'), {
      url: safeUrl(url),
      status: res && res.status,
      ok: res && res.ok,
      headers: res && res.headers,
      hasData: !!(res && res.data !== undefined && res.data !== null),
      dataType: res && res.data ? typeof res.data : 'undefined',
      bodyType: typeof body,
      bodyLength: typeof body === 'string' ? body.length : (body ? String(body.length) : 0),
      gzip: isGzip(body),
      bodyHeadHex: hex,
      bodyHeadText: head
    });
    console.log('[MorzWeather] full response object:', res);
  } catch (e) { /* 日志失败不影响功能 */ }
}

export async function httpJson(ctx, url, headers) {
  // 宿主 ctx.http 会把 gzip 字节按 UTF-8 有损解码，压缩数据无法还原；
  // 优先用原生 fetch（自动解压），和风天气带 Access-Control-Allow-Origin: *。
  if (typeof fetch === 'function') {
    var gotResponse = false;
    try {
      var r = await fetch(url, { method: 'GET', headers: headers || {} });
      gotResponse = true;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var text = await r.text();
      var obj = { status: r.status, body: text, headers: {} };
      try {
        if (r.headers && r.headers.forEach) r.headers.forEach(function (v, k) { obj.headers[k] = v; });
      } catch (e) { /* ignore */ }
      debugResponse(url, obj, 'fetch');
      var clean = text.replace(/^\uFEFF/, '').trim();
      if (!clean) return null;
      return JSON.parse(clean);
    } catch (e) {
      var message = String(e && e.message ? e.message : e);
      debugResponse(url, { body: message }, 'fetch-failed');
      if (gotResponse) throw e;
    }
  }

  if (ctx.http) {
    var opts = { method: 'GET', headers: headers || {} };
    var res = null;
    if (typeof ctx.http.requestJson === 'function') {
      res = await ctx.http.requestJson(url, opts);
    } else if (typeof ctx.http.request === 'function') {
      res = await ctx.http.request(url, opts);
    }
    if (res) {
      debugResponse(url, res, 'raw');
      if (res.ok === false || (typeof res.status === 'number' && (res.status < 200 || res.status >= 300))) {
        throw new Error('HTTP ' + (res.status || 'error') + ' ' + String(res.body || '').slice(0, 120));
      }
      if (res.data !== undefined && res.data !== null) return res.data;
      var body = res.body;
      if (body && typeof body === 'object') return body;
      if (typeof body === 'string') {
        var decoded = isGzip(body) ? await gunzipBody(body) : body.replace(/^\uFEFF/, '').trim();
        debugResponse(url, { body: decoded, status: res.status }, 'decoded');
        if (!decoded) return null;
        try { return JSON.parse(decoded); } catch (e) {
          throw new Error(pick({ en: 'Invalid JSON response: ', zh: '响应不是有效 JSON：' }) + decoded.slice(0, 120));
        }
      }
    }
  }
  throw new Error(pick({ en: 'Network unavailable', zh: '网络不可用' }));
}
