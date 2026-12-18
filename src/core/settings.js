import { state, DEFAULT_API_HOST } from './state.js';
import { L } from './i18n.js';

export function defineSettingsSchema(ctx) {
  if (!ctx.settings || !ctx.settings.defineSchema) return;
  state.settingsFields = [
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
  ctx.settings.defineSchema(state.settingsFields);
}
