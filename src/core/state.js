export const GEO_HOST = 'geoapi.qweather.com';
export const DEFAULT_API_HOST = 'devapi.qweather.com';

export const DEFAULTS = {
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

export const SECRET_KEYS = ['apiKey', 'kid', 'projectId', 'jwtHost', 'privateKeyPem'];

export const state = {
  ctxRef: null,
  settingsRef: null,
  dataCache: null,
  lastError: '',
  configHint: '',
  loading: false,
  panelRoots: [],
  bar: null,
  settingsFields: [],
  jwtCache: null,
  cityCache: {}
};
