import { state } from './state.js';

export const S = {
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

export function L(key) {
  var pair = S[key] || { en: key, zh: key };
  var ctx = state.ctxRef;
  if (ctx && ctx.i18n && typeof ctx.i18n.t === 'function') {
    return ctx.i18n.t(key, pair);
  }
  return pair.zh;
}

export function pick(pair) {
  if (!pair) return '';
  var ctx = state.ctxRef;
  var lang = ctx && ctx.i18n && ctx.i18n.language ? ctx.i18n.language() : 'zh';
  return String(lang).toLowerCase().indexOf('zh') === 0 ? (pair.zh || pair.en) : (pair.en || pair.zh);
}
