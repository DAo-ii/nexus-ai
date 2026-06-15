// 统一的国际化和翻译映射表
// 从各模块中提取，避免重复定义

// 事件类型中文映射
export const EVENT_TYPE_MAP: Record<string, string> = {
  'Battles': '武装冲突',
  'Explosions': '爆炸袭击',
  'Violence': '暴力事件',
  'Protests': '抗议示威',
  'Riots': '暴动骚乱',
  'Strategic development': '战略动态',
  'Non-violent action': '非暴力行动',
};

// 子事件类型中文映射
export const SUB_EVENT_TYPE_MAP: Record<string, string> = {
  'Armed clash': '武装交火',
  'Air strike': '空袭',
  'Shelling/artillery': '炮击',
  'Remote explosive': '遥控爆炸',
  'Suicide bomb': '自杀式炸弹',
  'Car bomb': '汽车炸弹',
  'Landmine': '地雷',
  'Grenade': '手榴弹',
  'Government regains territory': '政府收复领土',
  'Non-state actor overtakes territory': '非国家行为体占领领土',
  'Peaceful protest': '和平抗议',
  'Protest with intervention': '抗议遭干预',
  'Excessive force against protesters': '对抗议者过度使用武力',
  'Mob violence': '暴民暴力',
  'Collective action': '集体行动',
};

// 国家中文映射
export const COUNTRY_MAP: Record<string, string> = {
  'Ukraine': '乌克兰',
  'Russia': '俄罗斯',
  'Palestine': '巴勒斯坦',
  'Israel': '以色列',
  'Syria': '叙利亚',
  'Iraq': '伊拉克',
  'Afghanistan': '阿富汗',
  'Somalia': '索马里',
  'Sudan': '苏丹',
  'Myanmar': '缅甸',
  'Yemen': '也门',
  'Libya': '利比亚',
  'Mali': '马里',
  'Nigeria': '尼日利亚',
  'Pakistan': '巴基斯坦',
  'India': '印度',
  'China': '中国',
  'United States': '美国',
  'United Kingdom': '英国',
  'Germany': '德国',
  'France': '法国',
  'Japan': '日本',
  'South Korea': '韩国',
  'Iran': '伊朗',
  'Turkey': '土耳其',
  'Saudi Arabia': '沙特阿拉伯',
  'Egypt': '埃及',
  'Ethiopia': '埃塞俄比亚',
  'DR Congo': '刚果民主共和国',
  'Colombia': '哥伦比亚',
  'Mexico': '墨西哥',
  'Brazil': '巴西',
  'Lebanon': '黎巴嫩',
  'Philippines': '菲律宾',
  'Thailand': '泰国',
  'Indonesia': '印度尼西亚',
  'Vietnam': '越南',
  'Bangladesh': '孟加拉国',
  'Nepal': '尼泊尔',
  'Sri Lanka': '斯里兰卡',
  'Cambodia': '柬埔寨',
  'Laos': '老挝',
  'Malaysia': '马来西亚',
  'Singapore': '新加坡',
  'Taiwan': '台湾',
  'Hong Kong': '香港',
};

// 地区中文映射
export const REGION_MAP: Record<string, string> = {
  'Africa': '非洲',
  'Americas': '美洲',
  'Asia': '亚洲',
  'Europe': '欧洲',
  'Middle East': '中东',
  'Oceania': '大洋洲',
};

// 行为体中文映射
export const ACTOR_MAP: Record<string, string> = {
  'Military Forces of Ukraine': '乌克兰军队',
  'Military Forces of Russia': '俄罗斯军队',
  'Military Forces of Israel': '以色列军队',
  'Military Forces of Palestine': '巴勒斯坦军队',
  'Military Forces of Syria': '叙利亚军队',
  'Military Forces of Iraq': '伊拉克军队',
  'Military Forces of Afghanistan': '阿富汗军队',
  'Military Forces of Somalia': '索马里军队',
  'Military Forces of Sudan': '苏丹军队',
  'Military Forces of Myanmar': '缅甸军队',
  'Military Forces of Yemen': '也门军队',
  'Military Forces of Libya': '利比亚军队',
  'Military Forces of Mali': '马里军队',
  'Military Forces of Nigeria': '尼日利亚军队',
  'Military Forces of Pakistan': '巴基斯坦军队',
  'Military Forces of India': '印度军队',
  'Military Forces of China': '中国军队',
  'Military Forces of United States': '美国军队',
  'Military Forces of United Kingdom': '英国军队',
  'Military Forces of Germany': '德国军队',
  'Military Forces of France': '法国军队',
  'Military Forces of Japan': '日本军队',
  'Military Forces of South Korea': '韩国军队',
  'Military Forces of Iran': '伊朗军队',
  'Military Forces of Turkey': '土耳其军队',
  'Military Forces of Saudi Arabia': '沙特阿拉伯军队',
  'Military Forces of Egypt': '埃及军队',
  'Hamas': '哈马斯',
  'Hezbollah': '真主党',
  'Al-Shabaab': '索马里青年党',
  'Taliban': '塔利班',
  'ISIS': '伊斯兰国',
  'RSF': '快速支援部队',
  'SAF': '苏丹武装部队',
  'Wagner Group': '瓦格纳集团',
  'Kachin Independence Army': '克钦独立军',
  'Armed groups': '武装团体',
  'Protesters': '抗议者',
  'Civilians': '平民',
  'Government': '政府',
  'Unknown': '未知',
};

// 通用翻译函数
export function translateToChinese(text: string): string {
  if (!text) return '';

  // 尝试从各映射表中查找
  const mappings = [COUNTRY_MAP, EVENT_TYPE_MAP, SUB_EVENT_TYPE_MAP, REGION_MAP, ACTOR_MAP];

  for (const map of mappings) {
    if (map[text]) {
      return map[text];
    }
  }

  // 如果找不到映射，返回原文
  return text;
}

// 特定类型的翻译函数
export function translateEventType(type: string): string {
  return EVENT_TYPE_MAP[type] || type;
}

export function translateSubEventType(type: string): string {
  return SUB_EVENT_TYPE_MAP[type] || type;
}

export function translateCountry(country: string): string {
  return COUNTRY_MAP[country] || country;
}

export function translateRegion(region: string): string {
  return REGION_MAP[region] || region;
}

export function translateActor(actor: string): string {
  return ACTOR_MAP[actor] || actor;
}
