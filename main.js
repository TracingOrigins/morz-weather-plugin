/* Morz Weather — Native SDK v1
 * 右侧栏天气面板：实时天气 / 逐时与 7 天预报 / 空气质量 / 生活指数 / 穿衣提醒
 * 数据源：和风天气（支持 API Key 与 JWT + Ed25519 两种认证）
 */
(function () {
  'use strict';

  // ============================================================
  // 常量与默认配置（不含任何个人凭据，凭据由用户在设置中填写并存入钥匙串）
  // ============================================================
  var GEO_HOST = 'geoapi.qweather.com';
  var DEFAULT_API_HOST = 'devapi.qweather.com';

  var DEFAULTS = {
    city: '北京',
    authMode: 'jwt',
    apiKey: '',
    apiHost: DEFAULT_API_HOST,
    kid: '',
    projectId: '',
    jwtHost: '',
    privateKeyPem: '',
    refreshMinutes: 30,
    unit: 'c',
    showAir: true,
    showIndices: true,
    showAlerts: true,
    showHeader: true,
    debugLog: false
  };

  var SECRET_KEYS = ['apiKey', 'kid', 'projectId', 'jwtHost', 'privateKeyPem'];

  var S = {
    'panel.name': { en: 'Weather', zh: '天气' },
    'brand.source': { en: 'QWeather', zh: '和风天气' },
    'loading': { en: 'Loading weather…', zh: '正在获取天气…' },
    'refreshing': { en: 'Refreshing…', zh: '正在刷新…' },
    'error': { en: 'Failed to load weather data', zh: '天气数据加载失败' },
    'retry': { en: 'Retry', zh: '重试' },
    'notConfigured': { en: 'Weather service is not configured', zh: '尚未配置天气服务' },
    'notConfiguredHint': { en: 'Enter the city and the credentials of the selected authentication mode in settings.', zh: '请在插件设置中填写城市，并填入当前认证方式对应的凭据。' },
    'updated': { en: 'Updated', zh: '更新于' },
    'feelsLike': { en: 'Feels like', zh: '体感' },
    'high': { en: 'High', zh: '最高' },
    'low': { en: 'Low', zh: '最低' },
    'hourly': { en: 'Hourly forecast', zh: '逐小时预报' },
    'daily': { en: '7-day forecast', zh: '未来 7 天' },
    'today': { en: 'Today', zh: '今天' },
    'tomorrow': { en: 'Tomorrow', zh: '明天' },
    'now': { en: 'Now', zh: '现在' },
    'details': { en: 'Weather details', zh: '天气详情' },
    'humidity': { en: 'Humidity', zh: '相对湿度' },
    'wind': { en: 'Wind', zh: '风力风向' },
    'pressure': { en: 'Pressure', zh: '气压' },
    'visibility': { en: 'Visibility', zh: '能见度' },
    'precip': { en: 'Precipitation', zh: '降水量' },
    'cloud': { en: 'Cloud cover', zh: '云量' },
    'dew': { en: 'Dew point', zh: '露点' },
    'uv': { en: 'UV index', zh: '紫外线' },
    'sunrise': { en: 'Sunrise', zh: '日出' },
    'sunset': { en: 'Sunset', zh: '日落' },
    'moon': { en: 'Moon phase', zh: '月相' },
    'air': { en: 'Air quality', zh: '空气质量' },
    'aqi': { en: 'AQI', zh: '空气质量指数' },
    'primary': { en: 'Primary pollutant', zh: '首要污染物' },
    'life': { en: 'Lifestyle indices', zh: '生活指数' },
    'clothing': { en: 'Clothing reminder', zh: '穿衣提醒' },
    'alerts': { en: 'Weather alerts', zh: '天气预警' },
    'refresh': { en: 'Refresh', zh: '刷新' },
    'settings': { en: 'Settings', zh: '设置' },
    'toast.settingsUnavailable': { en: 'Unable to open settings here. Open Settings → Plugins → Weather.', zh: '无法在此打开设置，请前往 设置 → 插件 → 天气。' },
    'source': { en: 'Powered by QWeather', zh: '数据来源：和风天气' },
    'commandRefresh': { en: 'Refresh weather', zh: '刷新天气' },
    'statusBarTitle': { en: 'Weather', zh: '天气' },
    'noData': { en: 'No weather data available', zh: '暂无天气数据' },
    'set.city': { en: 'City name or city ID', zh: '城市名称或城市 ID' },
    'set.cityHelp': { en: 'Chinese city name (e.g. 北京) or a QWeather city ID (e.g. 101010100).', zh: '中文城市名（如 北京）或和风天气城市 ID（如 101010100）。' },
    'set.authMode': { en: 'Authentication to use', zh: '使用的认证方式' },
    'set.apiSection': { en: '【API Key】API Key', zh: '【API Key】API Key' },
    'set.apiHost': { en: '【API Key】API host', zh: '【API Key】API 主机' },
    'set.kid': { en: '【JWT】Credential ID (kid)', zh: '【JWT】凭据 ID（kid）' },
    'set.projectId': { en: '【JWT】Project ID (sub)', zh: '【JWT】项目 ID（sub）' },
    'set.jwtHost': { en: '【JWT】API host', zh: '【JWT】API 主机' },
    'set.privateKeyPem': { en: '【JWT】Ed25519 private key (PEM)', zh: '【JWT】Ed25519 私钥（PEM）' },
    'set.jwtSecretHelp': { en: 'Stored in the OS keychain, not in settings JSON.', zh: '此字段保存在系统钥匙串，不写入设置文件。' },
    'set.privateKeyHelp': { en: 'Stored in the OS keychain. The PEM can be pasted on one line; \\n is accepted as a line break.', zh: '保存在系统钥匙串。PEM 可粘贴为一行，\\n 会还原为换行。' },
    'set.refresh': { en: 'Auto-refresh interval (minutes)', zh: '自动刷新间隔（分钟）' },
    'set.unit': { en: 'Temperature unit', zh: '温度单位' },
    'set.showAir': { en: 'Show air quality', zh: '显示空气质量' },
    'set.showIndices': { en: 'Show lifestyle indices', zh: '显示生活指数' },
    'set.showAlerts': { en: 'Show weather alerts', zh: '显示天气预警' },
    'set.showHeader': { en: 'Show panel header with refresh and settings buttons', zh: '显示顶部栏（刷新与设置按钮）' },
    'set.debugLog': { en: 'Log HTTP responses to console (F12); sensitive parameters are hidden', zh: '在控制台打印 HTTP 响应（F12）；敏感参数会隐藏' },
    'set.advanced': { en: 'API Key and JWT settings are stored separately. Only the selected authentication mode is used; there is no automatic fallback.', zh: 'API Key 与 JWT 的设置相互独立、分别存储。只使用此处选中的认证方式，不会自动切换到另一种。' },
    'opt.apiKey': { en: 'API Key (free plan)', zh: 'API Key（免费订阅）' },
    'opt.jwt': { en: 'JWT / Ed25519', zh: 'JWT / Ed25519' },
    'opt.c': { en: 'Celsius', zh: '摄氏度' },
    'opt.f': { en: 'Fahrenheit', zh: '华氏度' },
    'toast.refreshed': { en: 'Weather refreshed', zh: '天气已刷新' }
  };

  var CLOTHING_RULES = [
    { min: 30, en: 'Short sleeves, shorts and light breathable clothes. Stay hydrated.', zh: '建议短袖、短裤等轻薄透气夏装，注意防晒补水。' },
    { min: 25, en: 'T-shirts and light trousers are comfortable today.', zh: '短袖 T 恤搭配薄长裤较为舒适。' },
    { min: 20, en: 'A long-sleeve shirt or a light jacket is just right.', zh: '长袖 T 恤或薄外套正合适。' },
    { min: 15, en: 'A light coat, hoodie or sweater is recommended.', zh: '建议穿薄外套、卫衣或针织衫。' },
    { min: 10, en: 'Wear a warm coat or sweater; keep your neck covered.', zh: '建议穿较厚的外套或毛衣，注意颈部保暖。' },
    { min: 5, en: 'A down jacket or heavy coat is recommended.', zh: '建议穿羽绒服或厚外套。' },
    { min: 0, en: 'Heavy down jacket with thermal underwear; protect hands and head.', zh: '羽绒服搭配保暖内衣，注意头部和手部保暖。' },
    { min: -999, en: 'Extra-thick down jacket, scarf, hat and gloves are essential.', zh: '需加厚羽绒服，并戴围巾、帽子和手套。' }
  ];
  var TIP_RAIN = { en: 'Rain/snow expected — bring an umbrella and wear water-resistant shoes.', zh: '有雨雪，出门带伞并穿防水鞋。' };
  var TIP_WIND = { en: 'Strong wind — add a windproof outer layer.', zh: '风力较大，建议加一件防风外套。' };
  var TIP_UV = { en: 'Strong UV — use sunscreen, a hat or sunglasses.', zh: '紫外线较强，注意涂防晒霜、戴帽子或墨镜。' };
  var TIP_MASK = { en: 'Poor air quality — sensitive groups should wear a mask outdoors.', zh: '空气质量欠佳，敏感人群外出建议戴口罩。' };

  function indicesList(data) {
    var indices = data && data.indices ? data.indices : null;
    if (!indices) return [];
    return indices.daily || indices.annotation || [];
  }

  function indexEmoji(item) {
    var name = String(item && item.name || '');
    if (/穿衣/.test(name)) return '👕';
    if (/运动/.test(name)) return '🏃';
    if (/洗车/.test(name)) return '🚗';
    if (/紫外|太阳镜|防晒/.test(name)) return '☀️';
    if (/钓鱼/.test(name)) return '🎣';
    if (/旅游/.test(name)) return '🧳';
    if (/过敏/.test(name)) return '🌿';
    if (/舒适/.test(name)) return '😌';
    if (/感冒/.test(name)) return '🤒';
    if (/污染|空气/.test(name)) return '🌬️';
    if (/空调/.test(name)) return '❄️';
    if (/化妆/.test(name)) return '💄';
    if (/晾晒/.test(name)) return '🧺';
    return '📋';
  }

  // ============================================================
  // 模块内运行状态
  // ============================================================
  var ctxRef = null;
  var settingsRef = null;
  var dataCache = null;
  var lastError = '';
  var configHint = '';
  var loading = false;
  var panelRoots = [];
  var bar = null;
  var settingsFields = [];
  var jwtCache = null;
  var cityCache = {};

  // ============================================================
  // 通用工具
  // ============================================================
  function L(key) {
    var pair = S[key] || { en: key, zh: key };
    if (ctxRef && ctxRef.i18n && typeof ctxRef.i18n.t === 'function') {
      return ctxRef.i18n.t(key, pair);
    }
    return pair.zh;
  }

  function pick(pair) {
    if (!pair) return '';
    var lang = ctxRef && ctxRef.i18n && ctxRef.i18n.language ? ctxRef.i18n.language() : 'zh';
    return String(lang).toLowerCase().indexOf('zh') === 0 ? (pair.zh || pair.en) : (pair.en || pair.zh);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function num(v) {
    var n = Number(v);
    return isFinite(n) ? n : null;
  }

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function configError(message, hint) {
    var e = new Error(message);
    e.code = 'config';
    e.hint = hint || L('notConfiguredHint');
    return e;
  }

  function fmtTemp(c) {
    var n = num(c);
    if (n === null) return '--';
    if (settingsRef && settingsRef.unit === 'f') n = n * 9 / 5 + 32;
    return Math.round(n);
  }

  function fmtHour(iso) {
    var s = String(iso || '');
    var h = /T(\d{2}):/.exec(s);
    return (h ? Number(h[1]) : 0) + '时';
  }

  function fmtClock(iso) {
    var s = String(iso || '');
    var m = /T(\d{2}):(\d{2})/.exec(s);
    return m ? m[1] + ':' + m[2] : '--:--';
  }

  function isNight(iso) {
    var m = /T(\d{2}):/.exec(String(iso || ''));
    var h = m ? Number(m[1]) : 12;
    return h < 6 || h >= 18;
  }

  function weekday(dateStr, index) {
    var d = new Date(String(dateStr || '') + 'T00:00:00');
    if (isNaN(d.getTime())) return index === 0 ? L('today') : (index === 1 ? L('tomorrow') : '');
    var wd = d.getDay();
    if (index === 0) return L('today');
    if (index === 1) return L('tomorrow');
    return pick({ en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][wd], zh: '周' + ['日', '一', '二', '三', '四', '五', '六'][wd] });
  }

  function dateLabel(dateStr) {
    var d = new Date(String(dateStr || '') + 'T00:00:00');
    if (isNaN(d.getTime())) return '';
    return pick({
      en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getDate(),
      zh: (d.getMonth() + 1) + '月' + d.getDate() + '日 周' + ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
    });
  }

  function minutesOf(hhmm) {
    var p = String(hhmm || '').split(':');
    return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0);
  }

  function weatherIcon(code, night) {
    var c = num(code);
    if (c === null) return { e: '🌤️', kind: 'cloudy' };
    if (c === 100) return night ? { e: '🌙', kind: 'clear' } : { e: '☀️', kind: 'clear' };
    if (c >= 101 && c <= 104) return night ? { e: '☁️', kind: 'cloudy' } : { e: '⛅', kind: 'cloudy' };
    if (c >= 150 && c <= 154) return { e: night ? '☁️' : '🌤️', kind: 'cloudy' };
    if (c >= 200 && c <= 210) return { e: '💨', kind: 'wind' };
    if (c === 300 || c === 301) return { e: '🌦️', kind: 'rain' };
    if (c === 302 || c === 303 || c === 304) return { e: '⛈️', kind: 'rain' };
    if (c >= 305 && c <= 312) return { e: '🌧️', kind: 'rain' };
    if (c === 313) return { e: '🌧️', kind: 'rain' };
    if (c >= 314 && c <= 318) return { e: '🌧️', kind: 'rain' };
    if (c >= 319 && c <= 322) return { e: '❄️', kind: 'snow' };
    if (c >= 323 && c <= 327) return { e: '🌨️', kind: 'snow' };
    if (c >= 328 && c <= 331) return { e: '🌨️', kind: 'snow' };
    if (c >= 400 && c <= 405) return { e: '🌫️', kind: 'fog' };
    if (c >= 406 && c <= 408) return { e: '🌫️', kind: 'haze' };
    if (c === 409) return { e: '🌨️', kind: 'fog' };
    if (c >= 500 && c <= 504) return { e: '🌪️', kind: 'haze' };
    return { e: '🌤️', kind: 'cloudy' };
  }

  function aqiLevel(aqi) {
    var n = num(aqi);
    if (n === null) return { cls: 'mwq-none', label: '--' };
    if (n <= 50) return { cls: 'mwq-good', label: pick({ en: 'Excellent', zh: '优' }) };
    if (n <= 100) return { cls: 'mwq-fair', label: pick({ en: 'Good', zh: '良' }) };
    if (n <= 150) return { cls: 'mwq-light', label: pick({ en: 'Light pollution', zh: '轻度污染' }) };
    if (n <= 200) return { cls: 'mwq-moderate', label: pick({ en: 'Moderate pollution', zh: '中度污染' }) };
    if (n <= 300) return { cls: 'mwq-heavy', label: pick({ en: 'Heavy pollution', zh: '重度污染' }) };
    return { cls: 'mwq-severe', label: pick({ en: 'Severe pollution', zh: '严重污染' }) };
  }

  // ============================================================
  // 认证与网络
  // ============================================================
  function normalizePem(pem) {
    return String(pem || '').replace(/\\n/g, '\n').trim();
  }

  function extractKeyBase64(pem) {
    return normalizePem(pem).replace(/-----(BEGIN|END) PRIVATE KEY-----/g, '').replace(/\s/g, '');
  }

  function str2ab(str) {
    var u8 = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) u8[i] = str.charCodeAt(i);
    return u8.buffer;
  }

  function b64urlRaw(bytes) {
    var s = '';
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64url(obj) {
    return b64urlRaw(new TextEncoder().encode(JSON.stringify(obj)));
  }

  async function generateJWT(settings) {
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

  async function authFor(settings, mode) {
    if (mode !== 'jwt') return { headers: {} };
    if (jwtCache && jwtCache.token && jwtCache.exp > Date.now() / 1000 + 60) {
      return { headers: { Authorization: 'Bearer ' + jwtCache.token } };
    }
    if (!settings.kid || !settings.projectId || !settings.privateKeyPem || !settings.jwtHost) {
      throw configError(
        pick({ en: 'JWT credentials are incomplete', zh: 'JWT 凭据不完整' }),
        pick({ en: 'Fill in kid, projectId, API host and private key in settings.', zh: '请在设置中填写 JWT 的 kid、项目 ID、API 主机和私钥。' })
      );
    }
    jwtCache = await generateJWT(settings);
    return { headers: { Authorization: 'Bearer ' + jwtCache.token } };
  }

  function apiHost(settings, mode) {
    var host = mode === 'jwt' ? settings.jwtHost : (settings.apiHost || DEFAULT_API_HOST);
    return String(host).replace(/^https?:\/\//, '').replace(/\/+$/, '');
  }

  function buildUrl(host, path, params, auth, settings, mode) {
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

  var CP1252 = {
    0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86,
    0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C,
    0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95,
    0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B,
    0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F
  };

  function bodyBytes(body) {
    var s = String(body == null ? '' : body).replace(/^\uFEFF/, '');
    var bytes = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      bytes[i] = c < 256 ? c : (CP1252[c] !== undefined ? CP1252[c] : (c & 0xff));
    }
    return bytes;
  }

  function isGzip(body) {
    if (typeof body !== 'string' || body.length < 2) return false;
    var bytes = bodyBytes(body);
    return bytes[0] === 0x1f && bytes[1] === 0x8b;
  }

  async function gunzipBody(body) {
    if (typeof DecompressionStream === 'undefined' || typeof Response === 'undefined' || typeof Blob === 'undefined') {
      throw new Error(pick({ en: 'gzip decompression is not supported by this host', zh: '当前宿主不支持 gzip 解压' }));
    }
    var stream = new Blob([bodyBytes(body)]).stream().pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).text();
  }

  function safeUrl(url) {
    return String(url == null ? '' : url)
      .replace(/([?&](?:key|token|apikey|access_token|authorization)=)[^&#]*/gi, '$1***')
      .replace(/([?&](?:location|locationid)=)[^&#]*/gi, '$1***');
  }

  function debugResponse(url, res, stage) {
    if (!console || !console.log || !settingsRef || settingsRef.debugLog !== true) return;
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

  async function httpJson(ctx, url, headers) {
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

  async function resolveCity(ctx, settings, auth, mode) {
    var city = String(settings.city || '').trim();
    if (!city) throw configError(L('notConfigured'), L('notConfiguredHint'));
    if (/^\d{6,}$/.test(city)) return { id: city, name: city };

    var key = [mode, city, String(settings.apiKey || '').slice(-6), settings.kid].join('|');
    if (cityCache[key]) return cityCache[key];

    var host = mode === 'jwt' ? apiHost(settings, mode) : GEO_HOST;
    var path = mode === 'jwt' ? '/geo/v2/city/lookup' : '/v2/city/lookup';
    var url = buildUrl(host, path, { location: city }, auth, settings, mode);
    var data = await httpJson(ctx, url, auth.headers);
    if (!data || String(data.code) !== '200' || !data.location || !data.location.length) {
      throw new Error(pick({ en: 'City not found: ' + city, zh: '未找到城市：' + city }));
    }
    var loc = data.location[0];
    var result = { id: loc.id, name: loc.name || city };
    cityCache[key] = result;
    return result;
  }

  async function fetchOne(ctx, settings, mode, path, extra) {
    var auth = await authFor(settings, mode);
    var city = await resolveCity(ctx, settings, auth, mode);
    var params = { location: city.id };
    if (extra) Object.keys(extra).forEach(function (k) { params[k] = extra[k]; });
    var url = buildUrl(apiHost(settings, mode), path, params, auth, settings, mode);
    var json = await httpJson(ctx, url, auth.headers);
    if (!json || String(json.code) !== '200') throw new Error('code ' + (json && json.code));
    return { data: json, cityName: city.name };
  }

  async function fetchWithMode(ctx, settings, mode) {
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

  async function fetchWeather(ctx, settings) {
    var mode = settings.authMode === 'apiKey' ? 'apiKey' : 'jwt';
    if (mode === 'apiKey' && !settings.apiKey) {
      throw configError(
        pick({ en: 'API Key is missing', zh: 'API Key 未填写' }),
        pick({ en: 'Fill in the API Key in settings.', zh: '请在设置中填写 API Key。' })
      );
    }
    return await fetchWithMode(ctx, settings, mode);
  }

  // ============================================================
  // 穿衣建议
  // ============================================================
  function clothingAdvice(data) {
    var now = data.now && data.now.now ? data.now.now : {};
    var daily0 = data.daily && data.daily.daily && data.daily.daily[0] ? data.daily.daily[0] : {};
    var air = data.air && data.air.now ? data.air.now : {};
    var t = num(now.feelsLike);
    if (t === null) t = num(now.temp);
    if (t === null) t = 20;

    var rule = CLOTHING_RULES[CLOTHING_RULES.length - 1];
    for (var i = 0; i < CLOTHING_RULES.length; i++) {
      if (t >= CLOTHING_RULES[i].min) { rule = CLOTHING_RULES[i]; break; }
    }
    var lines = [pick(rule)];

    var text = String(now.text || '');
    if (/(雨|雪|雷|冰雹)/.test(text) || (num(now.precip) || 0) > 0) lines.push(pick(TIP_RAIN));
    if ((num(now.windScale) || 0) >= 5) lines.push(pick(TIP_WIND));
    if ((num(daily0.uvIndex) || 0) >= 6) lines.push(pick(TIP_UV));
    if ((num(air.aqi) || 0) > 100) lines.push(pick(TIP_MASK));

    var clothingIndex = null;
    var annotations = indicesList(data);
    for (var j = 0; j < annotations.length; j++) {
      if (String(annotations[j].type) === '3' || /穿衣/.test(annotations[j].name || '')) {
        clothingIndex = annotations[j];
        break;
      }
    }
    return { lines: lines, index: clothingIndex, temp: t };
  }

  // ============================================================
  // 面板渲染
  // ============================================================
  function stateCard(icon, title, text) {
    return '<div class="mw-state">' +
      '<div class="mw-state-icon">' + icon + '</div>' +
      '<div class="mw-state-title">' + esc(title) + '</div>' +
      '<div class="mw-state-text">' + esc(text) + '</div>' +
      '<button class="mw-btn mw-refresh" type="button">' + esc(L('retry')) + '</button>' +
      '</div>';
  }

  function renderHero(data) {
    var now = data.now && data.now.now ? data.now.now : {};
    var daily0 = data.daily && data.daily.daily && data.daily.daily[0] ? data.daily.daily[0] : {};
    var air = data.air && data.air.now ? data.air.now : null;
    var wi = weatherIcon(now.icon, isNight(now.obsTime));
    var hi = num(daily0.tempMax), lo = num(daily0.tempMin);
    var level = air ? aqiLevel(air.aqi) : null;
    var dateStr = String(now.obsTime || '').slice(0, 10) || new Date().toISOString().slice(0, 10);

    var html = '<section class="mw-hero mw-kind-' + wi.kind + '">' +
      '<div class="mw-hero-head">' +
        '<div><div class="mw-city">' + esc(data.cityName || settingsRef.city) + '</div>' +
        '<div class="mw-date">' + esc(dateLabel(dateStr)) + '</div></div>' +
        '<div class="mw-updated">' + esc(L('updated')) + ' ' + esc(fmtClock(now.obsTime)) + '</div>' +
      '</div>' +
      '<div class="mw-hero-main">' +
        '<div class="mw-temp">' + fmtTemp(now.temp) + '<span>°</span></div>' +
        '<div class="mw-cond">' +
          '<div class="mw-cond-icon">' + wi.e + '</div>' +
          '<div class="mw-cond-text">' + esc(now.text || '') + '</div>' +
          '<div class="mw-feels">' + esc(L('feelsLike')) + ' ' + fmtTemp(now.feelsLike) + '°</div>' +
        '</div>' +
      '</div>' +
      '<div class="mw-hero-pills">' +
        '<span>' + esc(L('high')) + ' ' + (hi === null ? '--' : fmtTemp(hi) + '°') + ' · ' + esc(L('low')) + ' ' + (lo === null ? '--' : fmtTemp(lo) + '°') + '</span>' +
        (air ? '<span>' + esc(L('air')) + ' ' + esc(level.label) + ' ' + esc(String(air.aqi || '')) + '</span>' : '') +
      '</div>' +
      '</section>';

    if (settingsRef.showAlerts !== false && data.warning && data.warning.warning && data.warning.warning.length) {
      html += '<section class="mw-alerts"><h3 class="mw-card-title">⚠️ ' + esc(L('alerts')) + '</h3>';
      data.warning.warning.slice(0, 3).forEach(function (w) {
        html += '<div class="mw-alert"><div class="mw-alert-title">⚠️ ' + esc(w.headline || L('alerts')) + '</div>' +
          '<div class="mw-alert-text">' + esc(w.description || '') + '</div></div>';
      });
      html += '</section>';
    }
    return html;
  }

  function renderHourly(data) {
    var hourly = data.hourly && data.hourly.hourly ? data.hourly.hourly : [];
    if (!hourly.length) return '';
    var html = '<section class="mw-card"><h3 class="mw-card-title">' + esc(L('hourly')) + '</h3><div class="mw-hours">';
    hourly.forEach(function (h, i) {
      var wi = weatherIcon(h.icon, true);
      var p = num(h.precip);
      html += '<div class="mw-hour">' +
        '<div class="mw-hour-time">' + (i === 0 ? esc(L('now')) : esc(fmtHour(h.fxTime))) + '</div>' +
        '<div class="mw-hour-icon">' + wi.e + '</div>' +
        '<div class="mw-hour-temp">' + fmtTemp(h.temp) + '°</div>' +
        (p !== null && p > 0 ? '<div class="mw-hour-rain">' + p + 'mm</div>' : '<div class="mw-hour-rain"></div>') +
        '</div>';
    });
    return html + '</div></section>';
  }

  function renderDaily(data) {
    var daily = data.daily && data.daily.daily ? data.daily.daily : [];
    if (!daily.length) return '';
    var lo = Infinity, hi = -Infinity;
    daily.forEach(function (d) {
      var a = num(d.tempMin), b = num(d.tempMax);
      if (a !== null) lo = Math.min(lo, a);
      if (b !== null) hi = Math.max(hi, b);
    });
    if (!isFinite(lo) || !isFinite(hi) || hi === lo) hi = lo + 1;

    var html = '<section class="mw-card"><h3 class="mw-card-title">' + esc(L('daily')) + '</h3><div class="mw-days">';
    daily.forEach(function (d, i) {
      var dayIcon = weatherIcon(d.iconDay, false);
      var nightIcon = weatherIcon(d.iconNight, true);
      var a = num(d.tempMin), b = num(d.tempMax);
      var left = a === null ? 0 : clamp((a - lo) / (hi - lo) * 100, 0, 100);
      var width = (a === null || b === null) ? 10 : clamp((b - a) / (hi - lo) * 100, 4, 100);
      html += '<div class="mw-day">' +
        '<div class="mw-day-name">' + esc(weekday(d.fxDate, i)) + '</div>' +
        '<div class="mw-day-icons"><span>' + dayIcon.e + '</span>' + (d.iconNight && d.iconNight !== d.iconDay ? '<span>' + nightIcon.e + '</span>' : '') + '</div>' +
        '<div class="mw-day-text">' + esc(d.textDay || '') + '</div>' +
        '<div class="mw-day-temp">' + (a === null ? '--' : fmtTemp(a) + '°') + '</div>' +
        '<div class="mw-day-bar"><i style="left:' + left.toFixed(1) + '%;width:' + width.toFixed(1) + '%"></i></div>' +
        '<div class="mw-day-temp mw-day-hi">' + (b === null ? '--' : fmtTemp(b) + '°') + '</div>' +
        '</div>';
    });
    return html + '</div></section>';
  }

  function renderSun(data) {
    var daily0 = data.daily && data.daily.daily && data.daily.daily[0] ? data.daily.daily[0] : null;
    var now = data.now && data.now.now ? data.now.now : {};
    if (!daily0 || !daily0.sunrise || !daily0.sunset) return '';
    var rise = minutesOf(daily0.sunrise), set = minutesOf(daily0.sunset);
    var cur = fmtClock(now.obsTime).split(':');
    var curMin = (Number(cur[0]) || 0) * 60 + (Number(cur[1]) || 0);
    var pct = set > rise ? clamp((curMin - rise) / (set - rise) * 100, 0, 100) : 0;

    return '<section class="mw-card mw-sun-card">' +
      '<h3 class="mw-card-title">' + esc(L('sunrise')) + ' / ' + esc(L('sunset')) + '</h3>' +
      '<div class="mw-sun-row"><span>🌅 ' + esc(daily0.sunrise) + '</span><span>' + esc(L('moon')) + ' ' + esc(daily0.moonPhase || '') + '</span><span>🌇 ' + esc(daily0.sunset) + '</span></div>' +
      '<div class="mw-sun-track"><i style="left:' + pct.toFixed(1) + '%"></i></div>' +
      '</section>';
  }

  function renderDetails(data) {
    var now = data.now && data.now.now ? data.now.now : {};
    var daily0 = data.daily && data.daily.daily && data.daily.daily[0] ? data.daily.daily[0] : {};
    var items = [
      { k: L('humidity'), v: now.humidity === undefined ? '--' : now.humidity + '%' },
      { k: L('wind'), v: [now.windDir, now.windScale ? now.windScale + '级' : '', now.windSpeed ? now.windSpeed + 'km/h' : ''].filter(Boolean).join(' ') || '--' },
      { k: L('pressure'), v: now.pressure ? now.pressure + ' hPa' : '--' },
      { k: L('visibility'), v: now.vis ? now.vis + ' km' : '--' },
      { k: L('precip'), v: now.precip !== undefined ? now.precip + ' mm' : '--' },
      { k: L('cloud'), v: now.cloud !== undefined ? now.cloud + '%' : '--' },
      { k: L('dew'), v: now.dew !== undefined ? now.dew + '°' : '--' },
      { k: L('uv'), v: daily0.uvIndex !== undefined ? daily0.uvIndex : '--' }
    ];
    var html = '<section class="mw-card"><h3 class="mw-card-title">' + esc(L('details')) + '</h3><div class="mw-metrics">';
    items.forEach(function (it) {
      html += '<div class="mw-metric"><div class="mw-metric-k">' + esc(it.k) + '</div><div class="mw-metric-v">' + esc(it.v) + '</div></div>';
    });
    return html + '</div></section>';
  }

  function renderAir(data) {
    if (settingsRef.showAir === false) return '';
    var air = data.air && data.air.now ? data.air.now : null;
    if (!air) return '';
    var level = aqiLevel(air.aqi);
    var pollutants = [
      ['PM2.5', air.pm2p5], ['PM10', air.pm10], ['O₃', air.o3],
      ['NO₂', air.no2], ['SO₂', air.so2], ['CO', air.co]
    ];
    var html = '<section class="mw-card"><h3 class="mw-card-title">' + esc(L('air')) + '</h3>' +
      '<div class="mw-air-head ' + level.cls + '"><div class="mw-air-aqi">' + esc(String(air.aqi || '--')) + '<small>' + esc(L('aqi')) + '</small></div>' +
      '<div class="mw-air-level">' + esc(level.label) + '</div>' +
      '<div class="mw-air-primary">' + esc(L('primary')) + '：' + esc(air.primaryPollutant || air.primary || '--') + '</div></div>' +
      '<div class="mw-pollutants">';
    pollutants.forEach(function (p) {
      html += '<div class="mw-pollutant"><span>' + p[0] + '</span><b>' + esc(p[1] === undefined ? '--' : p[1]) + '</b></div>';
    });
    return html + '</div></section>';
  }

  function renderClothing(data) {
    var advice = clothingAdvice(data);
    var html = '<section class="mw-card mw-clothing"><h3 class="mw-card-title">👕 ' + esc(L('clothing')) + '</h3>' +
      '<div class="mw-clothing-temp">' + esc(pick({ en: 'Feels like ', zh: '体感 ' })) + fmtTemp(advice.temp) + '°</div><ul>';
    advice.lines.forEach(function (line) { html += '<li>' + esc(line) + '</li>'; });
    html += '</ul>';
    if (advice.index) {
      html += '<div class="mw-clothing-index"><b>' + esc(advice.index.level || '') + '</b><span>' + esc(advice.index.text || '') + '</span></div>';
    }
    return html + '</section>';
  }

  function renderIndices(data) {
    if (settingsRef.showIndices === false) return '';
    var annotations = indicesList(data);
    if (!annotations.length) return '';
    var html = '<section class="mw-card"><h3 class="mw-card-title">' + esc(L('life')) + '</h3><div class="mw-indices">';
    annotations.forEach(function (a) {
      html += '<div class="mw-index"><div class="mw-index-emoji">' + indexEmoji(a) + '</div>' +
        '<div class="mw-index-name">' + esc(a.name || '') + '</div>' +
        '<div class="mw-index-level">' + esc(a.level || '') + '</div>' +
        '<div class="mw-index-text">' + esc(a.text || '') + '</div></div>';
    });
    return html + '</div></section>';
  }

  function renderFooter(data) {
    var d = new Date(data.fetchedAt || Date.now());
    var hh = ('0' + d.getHours()).slice(-2), mm = ('0' + d.getMinutes()).slice(-2);
    return '<footer class="mw-footer"><span>' + esc(L('source')) + ' · ' + esc(L('updated')) + ' ' + hh + ':' + mm + '</span>' +
      '<button class="mw-btn mw-refresh" type="button">' + esc(L('refresh')) + '</button></footer>';
  }

  async function openPluginSettings() {
    if (!ctxRef) return;
    var pluginId = String((ctxRef.manifest && ctxRef.manifest.id) || 'morz.weather');
    var hostWindow = typeof globalThis !== 'undefined' && globalThis.window
      ? globalThis.window
      : (typeof window !== 'undefined' ? window : null);
    var opened = false;

    try {
      if (hostWindow && typeof hostWindow.__sdkOpenSettings === 'function') {
        await hostWindow.__sdkOpenSettings(pluginId);
        opened = true;
      } else if (typeof ctxRef.settings.open === 'function') {
        await ctxRef.settings.open();
        opened = true;
      } else if (typeof ctxRef.settings.openForm === 'function') {
        await ctxRef.settings.openForm(settingsFields || []);
        opened = true;
      }
    } catch (e) {
      opened = false;
    }

    if (!opened) {
      if (ctxRef.ui && ctxRef.ui.notice) {
        ctxRef.ui.notice(L('toast.settingsUnavailable'), { kind: 'warning' });
      }
      return;
    }

    try {
      var latest = await ctxRef.settings.get() || {};
      var credChanged = SECRET_KEYS.concat(['apiHost', 'city', 'authMode']).some(function (k) {
        return latest[k] !== settingsRef[k];
      });
      settingsRef = Object.assign({}, settingsRef, latest);
      if (credChanged) { jwtCache = null; cityCache = {}; }
      updatePanel();
      if (credChanged) refreshWeather(true);
    } catch (e) { /* 关闭设置后同步失败不影响面板 */ }
  }

  function iconSvg(name, size) {
    var icons = {
      weather: '<path d="M12 3v2M4.6 5.6 6 7M3 12h2M19 12h2M17.4 7 16 8"/><circle cx="12" cy="12" r="4"/><path d="M6 18h12a3 3 0 0 0 .3-6A5 5 0 0 0 8.6 13 3 3 0 0 0 6 18z"/>',
      refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>'
    };
    var px = size || 14;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      (icons[name] || icons.weather) + '</svg>';
  }

  function renderHeader() {
    if (settingsRef.showHeader === false) return '';
    return '<header class="mw-header">' +
      '<div class="mw-header-brand">' +
        iconSvg('weather', 13) +
        '<span class="mw-header-name">' + esc(L('panel.name')) + '</span>' +
        '<span class="mw-header-sub">' + esc(L('brand.source')) + '</span>' +
      '</div>' +
      '<div class="mw-header-actions">' +
        '<button class="mw-icon-btn mw-refresh" type="button" title="' + esc(L('refresh')) + '" aria-label="' + esc(L('refresh')) + '">' + iconSvg('refresh', 14) + '</button>' +
        '<button class="mw-icon-btn mw-settings" type="button" title="' + esc(L('settings')) + '" aria-label="' + esc(L('settings')) + '">' + iconSvg('settings', 14) + '</button>' +
      '</div>' +
      '</header>';
  }

  function buildPanel(data, status) {
    var root = document.createElement('div');
    root.className = 'mw-panel';
    var header = renderHeader();

    if (!data) {
      if (status === 'loading') {
        root.innerHTML = header + stateCard('⏳', L('loading'), '');
      } else if (status === 'error') {
        root.innerHTML = header + stateCard('⚠️', L('error'), lastError || '');
      } else {
        root.innerHTML = header + stateCard('🌤️', L('notConfigured'), configHint || L('notConfiguredHint'));
      }
    } else {
      root.innerHTML = header + renderHero(data) + renderHourly(data) + renderDaily(data) + renderSun(data) +
        renderDetails(data) + renderAir(data) + renderClothing(data) + renderIndices(data) + renderFooter(data);
    }

    var buttons = root.querySelectorAll('.mw-refresh');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () { refreshWeather(true); });
    }
    var settingsButtons = root.querySelectorAll('.mw-settings');
    for (var j = 0; j < settingsButtons.length; j++) {
      settingsButtons[j].addEventListener('click', openPluginSettings);
    }
    return root;
  }

  function updatePanel() {
    var status = loading ? (dataCache ? 'refreshing' : 'loading') : (lastError ? 'error' : (dataCache ? 'ready' : 'idle'));
    for (var i = 0; i < panelRoots.length; i++) {
      panelRoots[i].replaceChildren(buildPanel(dataCache, status));
    }
    if (bar && bar.refresh) bar.refresh();
  }

  function statusText() {
    if (!dataCache || !dataCache.now || !dataCache.now.now) return '☁ ' + L('statusBarTitle');
    var now = dataCache.now.now;
    var wi = weatherIcon(now.icon, isNight(now.obsTime));
    return wi.e + ' ' + (dataCache.cityName || settingsRef.city) + ' ' + fmtTemp(now.temp) + '°';
  }

  async function refreshWeather(force) {
    if (!ctxRef || !settingsRef || loading) return;
    loading = true;
    updatePanel();
    try {
      try {
        var latest = await ctxRef.settings.get() || {};
        var credChanged = SECRET_KEYS.concat(['apiHost', 'city', 'authMode']).some(function (k) {
          return latest[k] !== settingsRef[k];
        });
        settingsRef = Object.assign({}, settingsRef, latest);
        if (credChanged) { jwtCache = null; cityCache = {}; }
      } catch (e) { /* 读取失败则沿用已有设置 */ }
      var data = await fetchWeather(ctxRef, settingsRef);
      dataCache = data;
      lastError = '';
      configHint = '';
      if (ctxRef.storage && ctxRef.storage.scope) {
        try { await ctxRef.storage.scope('cache').set('weather', data); } catch (e) { /* 缓存失败不影响显示 */ }
      }
      if (force && ctxRef.ui && ctxRef.ui.notice) ctxRef.ui.notice(L('toast.refreshed'), { kind: 'success' });
    } catch (e) {
      if (e && e.code === 'config') {
        dataCache = null;
        lastError = '';
        configHint = e.hint || L('notConfiguredHint');
      } else {
        lastError = e && e.message ? e.message : String(e);
        if (ctxRef.ui && ctxRef.ui.notice) ctxRef.ui.notice(lastError, { kind: 'error' });
      }
    } finally {
      loading = false;
      updatePanel();
    }
  }

  function defineSettingsSchema(ctx) {
    if (!ctx.settings || !ctx.settings.defineSchema) return;
    settingsFields = [
      { key: 'city', label: L('set.city'), type: 'text', placeholder: '北京 / 101010100', help: L('set.cityHelp') },
      { key: 'authMode', label: L('set.authMode'), type: 'select',
        options: [['jwt', L('opt.jwt')], ['apiKey', L('opt.apiKey')]], help: L('set.advanced') },
      { key: 'apiKey', label: L('set.apiSection'), type: 'password', secret: true, placeholder: '在此填写你的 API Key' },
      { key: 'apiHost', label: L('set.apiHost'), type: 'text', placeholder: DEFAULT_API_HOST },
      { key: 'kid', label: L('set.kid'), type: 'password', secret: true, help: L('set.jwtSecretHelp') },
      { key: 'projectId', label: L('set.projectId'), type: 'password', secret: true, help: L('set.jwtSecretHelp') },
      { key: 'jwtHost', label: L('set.jwtHost'), type: 'password', secret: true, help: L('set.jwtSecretHelp') },
      { key: 'privateKeyPem', label: L('set.privateKeyPem'), type: 'password', secret: true, help: L('set.privateKeyHelp') },
      { key: 'refreshMinutes', label: L('set.refresh'), type: 'number', min: 5, max: 180 },
      { key: 'unit', label: L('set.unit'), type: 'select', options: [['c', L('opt.c')], ['f', L('opt.f')]] },
      { key: 'showAir', label: L('set.showAir'), type: 'boolean' },
      { key: 'showIndices', label: L('set.showIndices'), type: 'boolean' },
      { key: 'showAlerts', label: L('set.showAlerts'), type: 'boolean' },
      { key: 'showHeader', label: L('set.showHeader'), type: 'boolean' },
      { key: 'debugLog', label: L('set.debugLog'), type: 'boolean', advanced: true }
    ];
    ctx.settings.defineSchema(settingsFields);
  }

  // ============================================================
  // 插件入口
  // ============================================================
  var plugin = {
    activate: async function (ctx) {
      ctxRef = ctx;
      panelRoots = [];
      jwtCache = null;
      cityCache = {};
      dataCache = null;
      lastError = '';
      configHint = '';

      defineSettingsSchema(ctx);

      var saved = {};
      try { saved = await ctx.settings.get() || {}; } catch (e) { saved = {}; }
      settingsRef = Object.assign({}, DEFAULTS, saved);

      var missing = {};
      Object.keys(DEFAULTS).forEach(function (k) {
        if (SECRET_KEYS.indexOf(k) >= 0) return;
        if (!(k in saved)) missing[k] = DEFAULTS[k];
      });
      if (Object.keys(missing).length) {
        try { await ctx.settings.set(missing); } catch (e) { /* 忽略 */ }
      }

      if (ctx.storage && ctx.storage.scope) {
        try {
          var cached = await ctx.storage.scope('cache').get('weather');
          if (cached && cached.now) dataCache = cached;
        } catch (e) { /* 忽略 */ }
      }

      if (ctx.settings.onChange) {
        ctx.onDispose(ctx.settings.onChange(async function () {
          var latest = {};
          try { latest = await ctx.settings.get() || {}; } catch (e) { return; }
          var credChanged = SECRET_KEYS.concat(['apiHost']).some(function (k) {
            return latest[k] !== settingsRef[k];
          });
          var cityChanged = latest.city !== settingsRef.city;
          var changedKeys = Object.keys(Object.assign({}, settingsRef, latest)).filter(function (k) {
            return latest[k] !== settingsRef[k];
          });
          var headerOnly = changedKeys.length === 1 && changedKeys[0] === 'showHeader';
          settingsRef = Object.assign({}, settingsRef, latest);
          if (cityChanged || credChanged) cityCache = {};
          if (credChanged) jwtCache = null;
          updatePanel();
          if (!headerOnly) refreshWeather(true);
        }));
      }

      if (ctx.ui.panel) {
        ctx.ui.panel({
          id: 'weather',
          name: L('panel.name'),
          icon: '<path d="M12 3v2M4.6 5.6 6 7M3 12h2M19 12h2M17.4 7 16 8"/><circle cx="12" cy="12" r="4"/><path d="M6 18h12a3 3 0 0 0 .3-6A5 5 0 0 0 8.6 13 3 3 0 0 0 6 18z"/>',
          render: function () {
            panelRoots = panelRoots.filter(function (r) { return r.isConnected; });
            var root = buildPanel(dataCache, loading ? 'loading' : (lastError ? 'error' : (dataCache ? 'ready' : 'idle')));
            panelRoots.push(root);
            if (!dataCache && !loading && !lastError) refreshWeather(false);
            return root;
          }
        });
      }

      ctx.ui.command({
        id: 'weather-refresh',
        name: L('commandRefresh'),
        run: function () { refreshWeather(true); }
      });

      bar = ctx.ui.statusBar({
        id: 'weather',
        text: statusText,
        title: L('statusBarTitle'),
        onClick: function () {
          if (ctx.ui.openPanel) ctx.ui.openPanel('weather');
        }
      });

      var interval = Math.max(5, num(settingsRef.refreshMinutes) || 30) * 60000;
      var timer = ctx.timers.setInterval(function () {
        if (panelRoots.some(function (r) { return r.isConnected; })) refreshWeather(false);
      }, interval);
      ctx.onDispose(function () {
        if (ctx.timers.clear) ctx.timers.clear(timer);
      });

      var bootFn = function () { refreshWeather(false); };
      var boot = ctx.timers && ctx.timers.setTimeout ? ctx.timers.setTimeout(bootFn, 1200) : setTimeout(bootFn, 1200);
      ctx.onDispose(function () {
        if (ctx.timers && ctx.timers.clear) ctx.timers.clear(boot);
        else clearTimeout(boot);
      });
    },

    deactivate: function () {
      panelRoots = [];
      bar = null;
      dataCache = null;
      jwtCache = null;
      cityCache = {};
      configHint = '';
      ctxRef = null;
    }
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = plugin;
})();
