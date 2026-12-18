import { state } from '../core/state.js';
import { L } from '../core/i18n.js';
import { fmtTemp, isNight, weatherIcon } from '../core/format.js';
import {
  stateCard, renderHeader, renderHero, renderHourly, renderDaily, renderSun,
  renderDetails, renderAir, renderClothing, renderIndices, renderFooter
} from './render.js';

export function createPanelController(actions) {
  function buildPanel(data, status) {
    var root = document.createElement('div');
    root.className = 'mw-panel';
    var header = renderHeader();

    if (!data) {
      if (status === 'loading') {
        root.innerHTML = header + stateCard('⏳', L('loading'), '');
      } else if (status === 'error') {
        root.innerHTML = header + stateCard('⚠️', L('error'), state.lastError || '');
      } else {
        root.innerHTML = header + stateCard('🌤️', L('notConfigured'), state.configHint || L('notConfiguredHint'));
      }
    } else {
      root.innerHTML = header + renderHero(data) + renderHourly(data) + renderDaily(data) + renderSun(data) +
        renderDetails(data) + renderAir(data) + renderClothing(data) + renderIndices(data) + renderFooter(data);
    }

    var buttons = root.querySelectorAll('.mw-refresh');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () { actions.refreshWeather(true); });
    }
    var settingsButtons = root.querySelectorAll('.mw-settings');
    for (var j = 0; j < settingsButtons.length; j++) {
      settingsButtons[j].addEventListener('click', actions.openPluginSettings);
    }
    return root;
  }

  function updatePanel() {
    var status = state.loading
      ? (state.dataCache ? 'refreshing' : 'loading')
      : (state.lastError ? 'error' : (state.dataCache ? 'ready' : 'idle'));
    for (var i = 0; i < state.panelRoots.length; i++) {
      state.panelRoots[i].replaceChildren(buildPanel(state.dataCache, status));
    }
    if (state.bar && state.bar.refresh) state.bar.refresh();
  }

  function statusText() {
    if (!state.dataCache || !state.dataCache.now || !state.dataCache.now.now) return '☁ ' + L('statusBarTitle');
    var now = state.dataCache.now.now;
    var wi = weatherIcon(now.icon, isNight(now.obsTime));
    return wi.e + ' ' + (state.dataCache.cityName || state.settingsRef.city) + ' ' + fmtTemp(now.temp) + '°';
  }

  return { buildPanel, updatePanel, statusText };
}
