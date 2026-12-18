import { state, GEO_HOST, DEFAULT_API_HOST } from '../core/state.js';
import { L, pick } from '../core/i18n.js';
import { configError } from '../core/format.js';
import { generateJWT } from '../core/crypto.js';
import { httpJson } from '../core/http.js';

export async function authFor(settings, mode) {
  if (mode !== 'jwt') return { headers: {} };
  if (state.jwtCache && state.jwtCache.token && state.jwtCache.exp > Date.now() / 1000 + 60) {
    return { headers: { Authorization: 'Bearer ' + state.jwtCache.token } };
  }
  if (!settings.kid || !settings.projectId || !settings.privateKeyPem || !settings.jwtHost) {
    throw configError(
      pick({ en: 'JWT credentials are incomplete', zh: 'JWT 凭据不完整' }),
      pick({ en: 'Fill in kid, projectId, API host and private key in settings.', zh: '请在设置中填写 JWT 的 kid、项目 ID、API 主机和私钥。' })
    );
  }
  state.jwtCache = await generateJWT(settings);
  return { headers: { Authorization: 'Bearer ' + state.jwtCache.token } };
}

export function apiHost(settings, mode) {
  var host = mode === 'jwt' ? settings.jwtHost : (settings.apiHost || DEFAULT_API_HOST);
  return String(host).replace(/^https?:\/\//, '').replace(/\/+$/, '');
}

export function buildUrl(host, path, params, auth, settings, mode) {
  var parts = [];
  Object.keys(params || {}).forEach(function (k) {
    var v = params[k];
    if (v === undefined || v === null || v === '') return;
    var encoded = encodeURIComponent(String(v));
    if (k === 'type') encoded = encoded.replace(/%2C/g, ',');
    parts.push(encodeURIComponent(k) + '=' + encoded);
  });
  if (mode !== 'jwt' && settings.apiKey) {
    parts.push('key=' + encodeURIComponent(settings.apiKey));
  }
  return 'https://' + host + path + '?' + parts.join('&');
}

export async function resolveCity(ctx, settings, auth, mode) {
  var city = String(settings.city || '').trim();
  if (!city) throw configError(L('notConfigured'), L('notConfiguredHint'));
  if (/^\d{6,}$/.test(city)) return { id: city, name: city };

  var key = [mode, city, String(settings.apiKey || '').slice(-6), settings.kid].join('|');
  if (state.cityCache[key]) return state.cityCache[key];

  var host = mode === 'jwt' ? apiHost(settings, mode) : GEO_HOST;
  var path = mode === 'jwt' ? '/geo/v2/city/lookup' : '/v2/city/lookup';
  var url = buildUrl(host, path, { location: city }, auth, settings, mode);
  var data = await httpJson(ctx, url, auth.headers);
  if (!data || String(data.code) !== '200' || !data.location || !data.location.length) {
    throw new Error(pick({ en: 'City not found: ' + city, zh: '未找到城市：' + city }));
  }
  var loc = data.location[0];
  var result = { id: loc.id, name: loc.name || city };
  state.cityCache[key] = result;
  return result;
}

export async function fetchOne(ctx, settings, mode, path, extra) {
  var auth = await authFor(settings, mode);
  var city = await resolveCity(ctx, settings, auth, mode);
  var params = { location: city.id };
  if (extra) Object.keys(extra).forEach(function (k) { params[k] = extra[k]; });
  var url = buildUrl(apiHost(settings, mode), path, params, auth, settings, mode);
  var json = await httpJson(ctx, url, auth.headers);
  if (!json || String(json.code) !== '200') throw new Error('code ' + (json && json.code));
  return { data: json, cityName: city.name };
}

export async function fetchWithMode(ctx, settings, mode) {
  var typeList = '1,2,3,4,5,6,7,8,9,10,11,12,13,14';
  var defs = [
    ['now', '/v7/weather/now'],
    ['hourly', '/v7/weather/24h'],
    ['daily', '/v7/weather/7d'],
    ['air', '/v7/air/now'],
    ['indices', '/v7/indices/1d', { type: typeList }],
    ['warning', '/v7/warning/now']
  ];
  var out = { fetchedAt: Date.now(), authMode: mode };
  var nowError = null;

  await Promise.all(defs.map(async function (def) {
    var result = null;
    try { result = await fetchOne(ctx, settings, mode, def[1], def[2]); }
    catch (e) { result = null; if (def[0] === 'now') nowError = e; }
    out[def[0]] = result ? result.data : null;
    if (result && !out.cityName) out.cityName = result.cityName;
  }));

  if (!out.cityName) {
    try {
      var city = await resolveCity(ctx, settings, await authFor(settings, mode), mode);
      out.cityName = city.name;
    } catch (e) { out.cityName = settings.city; }
  }
  if (!out.now || !out.now.now) throw nowError || new Error(L('error'));
  return out;
}

export async function fetchWeather(ctx, settings) {
  var mode = settings.authMode === 'apiKey' ? 'apiKey' : 'jwt';
  if (mode === 'apiKey' && !settings.apiKey) {
    throw configError(
      pick({ en: 'API Key is missing', zh: 'API Key 未填写' }),
      pick({ en: 'Fill in the API Key in settings.', zh: '请在设置中填写 API Key。' })
    );
  }
  return await fetchWithMode(ctx, settings, mode);
}
