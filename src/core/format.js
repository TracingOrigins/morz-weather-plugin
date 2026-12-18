import { state } from './state.js';
import { L, pick } from './i18n.js';

export function indicesList(data) {
  var indices = data && data.indices ? data.indices : null;
  if (!indices) return [];
  return indices.daily || indices.annotation || [];
}

export function indexEmoji(item) {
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

export function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

export function num(v) {
  var n = Number(v);
  return isFinite(n) ? n : null;
}

export function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

export function configError(message, hint) {
  var e = new Error(message);
  e.code = 'config';
  e.hint = hint || L('notConfiguredHint');
  return e;
}

export function fmtTemp(c) {
  var n = num(c);
  if (n === null) return '--';
  if (state.settingsRef && state.settingsRef.unit === 'f') n = n * 9 / 5 + 32;
  return Math.round(n);
}

export function fmtHour(iso) {
  var s = String(iso || '');
  var h = /T(\d{2}):/.exec(s);
  return (h ? Number(h[1]) : 0) + '时';
}

export function fmtClock(iso) {
  var s = String(iso || '');
  var m = /T(\d{2}):(\d{2})/.exec(s);
  return m ? m[1] + ':' + m[2] : '--:--';
}

export function isNight(iso) {
  var m = /T(\d{2}):/.exec(String(iso || ''));
  var h = m ? Number(m[1]) : 12;
  return h < 6 || h >= 18;
}

export function weekday(dateStr, index) {
  var d = new Date(String(dateStr || '') + 'T00:00:00');
  if (isNaN(d.getTime())) return index === 0 ? L('today') : (index === 1 ? L('tomorrow') : '');
  var wd = d.getDay();
  if (index === 0) return L('today');
  if (index === 1) return L('tomorrow');
  return pick({ en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][wd], zh: '周' + ['日', '一', '二', '三', '四', '五', '六'][wd] });
}

export function dateLabel(dateStr) {
  var d = new Date(String(dateStr || '') + 'T00:00:00');
  if (isNaN(d.getTime())) return '';
  return pick({
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getDate(),
    zh: (d.getMonth() + 1) + '月' + d.getDate() + '日 周' + ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  });
}

export function minutesOf(hhmm) {
  var p = String(hhmm || '').split(':');
  return (Number(p[0]) || 0) * 60 + (Number(p[1]) || 0);
}

export function weatherIcon(code, night) {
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

export function aqiLevel(aqi) {
  var n = num(aqi);
  if (n === null) return { cls: 'mwq-none', label: '--' };
  if (n <= 50) return { cls: 'mwq-good', label: pick({ en: 'Excellent', zh: '优' }) };
  if (n <= 100) return { cls: 'mwq-fair', label: pick({ en: 'Good', zh: '良' }) };
  if (n <= 150) return { cls: 'mwq-light', label: pick({ en: 'Light pollution', zh: '轻度污染' }) };
  if (n <= 200) return { cls: 'mwq-moderate', label: pick({ en: 'Moderate pollution', zh: '中度污染' }) };
  if (n <= 300) return { cls: 'mwq-heavy', label: pick({ en: 'Heavy pollution', zh: '重度污染' }) };
  return { cls: 'mwq-severe', label: pick({ en: 'Severe pollution', zh: '严重污染' }) };
}
