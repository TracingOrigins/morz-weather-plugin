/* Morz Weather — Native SDK v1
 * 右侧栏天气面板：实时天气 / 逐时与 7 天预报 / 空气质量 / 生活指数 / 穿衣提醒
 * 数据源：和风天气（支持 API Key 与 JWT + Ed25519 两种认证）
 */
import { state, DEFAULTS, SECRET_KEYS } from './core/state.js';
import { L } from './core/i18n.js';
import { num } from './core/format.js';
import { defineSettingsSchema } from './core/settings.js';
import { fetchWeather } from './services/weather.js';
import { createPanelController } from './ui/panel.js';

let buildPanel = function () { return document.createElement('div'); };
let updatePanel = function () {};
let statusText = function () { return ''; };

async function openPluginSettings() {
  var ctx = state.ctxRef;
  if (!ctx) return;
  var pluginId = String((ctx.manifest && ctx.manifest.id) || 'morz.weather');
  var hostWindow = typeof globalThis !== 'undefined' && globalThis.window
    ? globalThis.window
    : (typeof window !== 'undefined' ? window : null);
  var opened = false;

  try {
    if (hostWindow && typeof hostWindow.__sdkOpenSettings === 'function') {
      await hostWindow.__sdkOpenSettings(pluginId);
      opened = true;
    } else if (typeof ctx.settings.open === 'function') {
      await ctx.settings.open();
      opened = true;
    } else if (typeof ctx.settings.openForm === 'function') {
      await ctx.settings.openForm(state.settingsFields || []);
      opened = true;
    }
  } catch (e) {
    opened = false;
  }

  if (!opened) {
    if (ctx.ui && ctx.ui.notice) {
      ctx.ui.notice(L('toast.settingsUnavailable'), { kind: 'warning' });
    }
    return;
  }

  try {
    var latest = await ctx.settings.get() || {};
    var credChanged = SECRET_KEYS.concat(['apiHost', 'city', 'authMode']).some(function (k) {
      return latest[k] !== state.settingsRef[k];
    });
    state.settingsRef = Object.assign({}, state.settingsRef, latest);
    if (credChanged) { state.jwtCache = null; state.cityCache = {}; }
    updatePanel();
    if (credChanged) refreshWeather(true);
  } catch (e) { /* 关闭设置后同步失败不影响面板 */ }
}

async function refreshWeather(force) {
  var ctx = state.ctxRef;
  if (!ctx || !state.settingsRef || state.loading) return;
  state.loading = true;
  updatePanel();
  try {
    try {
      var latest = await ctx.settings.get() || {};
      var credChanged = SECRET_KEYS.concat(['apiHost', 'city', 'authMode']).some(function (k) {
        return latest[k] !== state.settingsRef[k];
      });
      state.settingsRef = Object.assign({}, state.settingsRef, latest);
      if (credChanged) { state.jwtCache = null; state.cityCache = {}; }
    } catch (e) { /* 读取失败则沿用已有设置 */ }
    var data = await fetchWeather(ctx, state.settingsRef);
    state.dataCache = data;
    state.lastError = '';
    state.configHint = '';
    if (ctx.storage && ctx.storage.scope) {
      try { await ctx.storage.scope('cache').set('weather', data); } catch (e) { /* 缓存失败不影响显示 */ }
    }
    if (force && ctx.ui && ctx.ui.notice) ctx.ui.notice(L('toast.refreshed'), { kind: 'success' });
  } catch (e) {
    if (e && e.code === 'config') {
      state.dataCache = null;
      state.lastError = '';
      state.configHint = e.hint || L('notConfiguredHint');
    } else {
      state.lastError = e && e.message ? e.message : String(e);
      if (ctx.ui && ctx.ui.notice) ctx.ui.notice(state.lastError, { kind: 'error' });
    }
  } finally {
    state.loading = false;
    updatePanel();
  }
}

var controller = createPanelController({ refreshWeather, openPluginSettings });
buildPanel = controller.buildPanel;
updatePanel = controller.updatePanel;
statusText = controller.statusText;

export async function activate(ctx) {
  state.ctxRef = ctx;
  state.panelRoots = [];
  state.jwtCache = null;
  state.cityCache = {};
  state.dataCache = null;
  state.lastError = '';
  state.configHint = '';

  defineSettingsSchema(ctx);

  var saved = {};
  try { saved = await ctx.settings.get() || {}; } catch (e) { saved = {}; }
  state.settingsRef = Object.assign({}, DEFAULTS, saved);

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
      if (cached && cached.now) state.dataCache = cached;
    } catch (e) { /* 忽略 */ }
  }

  if (ctx.settings.onChange) {
    ctx.onDispose(ctx.settings.onChange(async function () {
      var latest = {};
      try { latest = await ctx.settings.get() || {}; } catch (e) { return; }
      var credChanged = SECRET_KEYS.concat(['apiHost']).some(function (k) {
        return latest[k] !== state.settingsRef[k];
      });
      var cityChanged = latest.city !== state.settingsRef.city;
      var changedKeys = Object.keys(Object.assign({}, state.settingsRef, latest)).filter(function (k) {
        return latest[k] !== state.settingsRef[k];
      });
      var headerOnly = changedKeys.length === 1 && changedKeys[0] === 'showHeader';
      state.settingsRef = Object.assign({}, state.settingsRef, latest);
      if (cityChanged || credChanged) state.cityCache = {};
      if (credChanged) state.jwtCache = null;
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
        state.panelRoots = state.panelRoots.filter(function (r) { return r.isConnected; });
        var root = buildPanel(state.dataCache, state.loading ? 'loading' : (state.lastError ? 'error' : (state.dataCache ? 'ready' : 'idle')));
        state.panelRoots.push(root);
        if (!state.dataCache && !state.loading && !state.lastError) refreshWeather(false);
        return root;
      }
    });
  }

  ctx.ui.command({
    id: 'weather-refresh',
    name: L('commandRefresh'),
    run: function () { refreshWeather(true); }
  });

  state.bar = ctx.ui.statusBar({
    id: 'weather',
    text: statusText,
    title: L('statusBarTitle'),
    onClick: function () {
      if (ctx.ui.openPanel) ctx.ui.openPanel('weather');
    }
  });

  var interval = Math.max(5, num(state.settingsRef.refreshMinutes) || 30) * 60000;
  var timer = ctx.timers.setInterval(function () {
    if (state.panelRoots.some(function (r) { return r.isConnected; })) refreshWeather(false);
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
}

export function deactivate() {
  state.panelRoots = [];
  state.bar = null;
  state.dataCache = null;
  state.jwtCache = null;
  state.cityCache = {};
  state.configHint = '';
  state.ctxRef = null;
}
