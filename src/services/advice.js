import { pick } from '../core/i18n.js';
import { num, indicesList } from '../core/format.js';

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

export function clothingAdvice(data) {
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
