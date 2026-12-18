import { state } from '../core/state.js';
import { L, pick } from '../core/i18n.js';
import {
  esc, num, clamp, fmtTemp, fmtHour, fmtClock, isNight, weekday, dateLabel,
  minutesOf, weatherIcon, aqiLevel, indicesList, indexEmoji
} from '../core/format.js';
import { clothingAdvice } from '../services/advice.js';

export function stateCard(icon, title, text) {
  return '<div class="mw-state">' +
    '<div class="mw-state-icon">' + icon + '</div>' +
    '<div class="mw-state-title">' + esc(title) + '</div>' +
    '<div class="mw-state-text">' + esc(text) + '</div>' +
    '<button class="mw-btn mw-refresh" type="button">' + esc(L('retry')) + '</button>' +
    '</div>';
}

export function renderHero(data) {
  var now = data.now && data.now.now ? data.now.now : {};
  var daily0 = data.daily && data.daily.daily && data.daily.daily[0] ? data.daily.daily[0] : {};
  var air = data.air && data.air.now ? data.air.now : null;
  var wi = weatherIcon(now.icon, isNight(now.obsTime));
  var hi = num(daily0.tempMax), lo = num(daily0.tempMin);
  var level = air ? aqiLevel(air.aqi) : null;
  var dateStr = String(now.obsTime || '').slice(0, 10) || new Date().toISOString().slice(0, 10);

  var html = '<section class="mw-hero mw-kind-' + wi.kind + '">' +
    '<div class="mw-hero-head">' +
      '<div><div class="mw-city">' + esc(data.cityName || state.settingsRef.city) + '</div>' +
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

  if (state.settingsRef.showAlerts !== false && data.warning && data.warning.warning && data.warning.warning.length) {
    html += '<section class="mw-alerts"><h3 class="mw-card-title">⚠️ ' + esc(L('alerts')) + '</h3>';
    data.warning.warning.slice(0, 3).forEach(function (w) {
      html += '<div class="mw-alert"><div class="mw-alert-title">⚠️ ' + esc(w.headline || L('alerts')) + '</div>' +
        '<div class="mw-alert-text">' + esc(w.description || '') + '</div></div>';
    });
    html += '</section>';
  }
  return html;
}

export function renderHourly(data) {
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

export function renderDaily(data) {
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

export function renderSun(data) {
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

export function renderDetails(data) {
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

export function renderAir(data) {
  if (state.settingsRef.showAir === false) return '';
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

export function renderClothing(data) {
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

export function renderIndices(data) {
  if (state.settingsRef.showIndices === false) return '';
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

export function renderFooter(data) {
  var d = new Date(data.fetchedAt || Date.now());
  var hh = ('0' + d.getHours()).slice(-2), mm = ('0' + d.getMinutes()).slice(-2);
  return '<footer class="mw-footer"><span>' + esc(L('source')) + ' · ' + esc(L('updated')) + ' ' + hh + ':' + mm + '</span>' +
    '<button class="mw-btn mw-refresh" type="button">' + esc(L('refresh')) + '</button></footer>';
}

export function iconSvg(name, size) {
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

export function renderHeader() {
  if (state.settingsRef.showHeader === false) return '';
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
