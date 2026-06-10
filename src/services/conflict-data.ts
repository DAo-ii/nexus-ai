// Conflict data from ACLED + GDELT
import type { ConflictEvent } from '../types';

// GDELT API (free, no key needed)
const GDELT_API = 'https://api.gdeltproject.org/api/v2/doc/doc';

// ACLED API
const ACLED_API = 'https://api.acleddata.com/acled/read';

// 事件类型中文映射
const EVENT_TYPE_MAP: Record<string, string> = {
  'Battles': '武装冲突',
  'Explosions': '爆炸袭击',
  'Violence': '暴力事件',
  'Protests': '抗议示威',
  'Riots': '暴动骚乱',
  'Strategic development': '战略动态',
  'Non-violent action': '非暴力行动',
};

// 子事件类型中文映射
const SUB_EVENT_TYPE_MAP: Record<string, string> = {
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
const COUNTRY_MAP: Record<string, string> = {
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
const REGION_MAP: Record<string, string> = {
  'Africa': '非洲',
  'Americas': '美洲',
  'Asia': '亚洲',
  'Europe': '欧洲',
  'Middle East': '中东',
  'Oceania': '大洋洲',
};

// 行为体中文映射
const ACTOR_MAP: Record<string, string> = {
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

// 翻译函数
function translateEventType(type: string): string {
  return EVENT_TYPE_MAP[type] || type;
}

function translateSubEventType(type: string): string {
  return SUB_EVENT_TYPE_MAP[type] || type;
}

function translateCountry(country: string): string {
  return COUNTRY_MAP[country] || country;
}

function translateRegion(region: string): string {
  return REGION_MAP[region] || region;
}

function translateActor(actor: string): string {
  return ACTOR_MAP[actor] || actor;
}

export async function fetchConflicts(): Promise<ConflictEvent[]> {
  // Try ACLED first, fall back to demo data
  try {
    const acledKey = localStorage.getItem('acled-key');
    const acledEmail = localStorage.getItem('acled-email');
    
    if (acledKey && acledEmail) {
      return await fetchACLED(acledKey, acledEmail);
    }
  } catch (e) {
    console.warn('ACLED fetch failed:', e);
  }
  
  return getDemoData();
}

async function fetchACLED(key: string, email: string): Promise<ConflictEvent[]> {
  const now = new Date();
  const start = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  
  const params = new URLSearchParams({
    key,
    email,
    terms: 'accept',
    'event_date': `>=${start.toISOString().slice(0, 10)}`,
    limit: '500',
  });

  const resp = await fetch(`${ACLED_API}?${params}`);
  if (!resp.ok) throw new Error(`ACLED error: ${resp.status}`);
  const data = await resp.json();
  
  if (!data.data?.length) return getDemoData();
  
  return data.data.map((d: any, i: number) => ({
    id: `acled-${i}`,
    date: d.event_date || '',
    event_type: translateEventType(d.event_type || 'Unknown'),
    sub_event_type: translateSubEventType(d.sub_event_type || ''),
    actor1: translateActor(d.actor1 || 'Unknown'),
    actor2: d.actor2 ? translateActor(d.actor2) : '',
    country: translateCountry(d.country || 'Unknown'),
    admin1: d.admin1 || '',
    location: d.location || '',
    latitude: parseFloat(d.latitude) || 0,
    longitude: parseFloat(d.longitude) || 0,
    fatalities: parseInt(d.fatalities) || 0,
    notes: d.notes || '',
    source: d.source || 'ACLED',
    region: translateRegion(d.region || ''),
  }));
}

function getDemoData(): ConflictEvent[] {
  return [
    { 
      id: '1', 
      date: '2026-06-08', 
      event_type: '武装冲突', 
      sub_event_type: '武装交火', 
      actor1: '乌克兰军队', 
      actor2: '俄罗斯军队', 
      country: '乌克兰', 
      admin1: '顿涅茨克', 
      location: '巴赫穆特', 
      latitude: 48.5956, 
      longitude: 38.0026, 
      fatalities: 12, 
      notes: '巴赫穆特附近发生武装交火，双方均有伤亡。', 
      source: 'ACLED', 
      region: '欧洲' 
    },
    { 
      id: '2', 
      date: '2026-06-08', 
      event_type: '爆炸袭击', 
      sub_event_type: '空袭', 
      actor1: '以色列军队', 
      actor2: '哈马斯', 
      country: '巴勒斯坦', 
      admin1: '加沙', 
      location: '加沙城', 
      latitude: 31.5017, 
      longitude: 34.4668, 
      fatalities: 8, 
      notes: '对居民区实施空袭，造成平民伤亡。', 
      source: 'ACLED', 
      region: '中东' 
    },
    { 
      id: '3', 
      date: '2026-06-07', 
      event_type: '暴力事件', 
      sub_event_type: '袭击', 
      actor1: '索马里青年党', 
      actor2: '索马里军队', 
      country: '索马里', 
      admin1: '拜州', 
      location: '摩加迪沙', 
      latitude: 2.0469, 
      longitude: 45.3182, 
      fatalities: 5, 
      notes: '武装分子袭击军事检查站。', 
      source: 'ACLED', 
      region: '非洲' 
    },
    { 
      id: '4', 
      date: '2026-06-07', 
      event_type: '武装冲突', 
      sub_event_type: '武装交火', 
      actor1: '缅甸军队', 
      actor2: '克钦独立军', 
      country: '缅甸', 
      admin1: '克钦邦', 
      location: '密支那', 
      latitude: 25.3833, 
      longitude: 97.4, 
      fatalities: 15, 
      notes: '克钦邦发生激烈战斗，政府军与少数民族武装交火。', 
      source: 'ACLED', 
      region: '亚洲' 
    },
    { 
      id: '5', 
      date: '2026-06-06', 
      event_type: '抗议示威', 
      sub_event_type: '和平抗议', 
      actor1: '抗议者', 
      actor2: '政府', 
      country: '苏丹', 
      admin1: '喀土穆', 
      location: '喀土穆', 
      latitude: 15.5007, 
      longitude: 32.5599, 
      fatalities: 2, 
      notes: '民众举行反战抗议活动。', 
      source: 'ACLED', 
      region: '非洲' 
    },
    { 
      id: '6', 
      date: '2026-06-08', 
      event_type: '爆炸袭击', 
      sub_event_type: '爆炸', 
      actor1: '未知', 
      actor2: '平民', 
      country: '巴基斯坦', 
      admin1: '俾路支省', 
      location: '奎达', 
      latitude: 30.1798, 
      longitude: 66.975, 
      fatalities: 3, 
      notes: '市场附近发生简易爆炸装置爆炸。', 
      source: 'ACLED', 
      region: '亚洲' 
    },
    { 
      id: '7', 
      date: '2026-06-07', 
      event_type: '武装冲突', 
      sub_event_type: '武装交火', 
      actor1: '快速支援部队', 
      actor2: '苏丹武装部队', 
      country: '苏丹', 
      admin1: '喀土穆', 
      location: '乌姆杜尔曼', 
      latitude: 15.644, 
      longitude: 32.478, 
      fatalities: 20, 
      notes: '苏丹武装部队与快速支援部队发生激烈战斗。', 
      source: 'ACLED', 
      region: '非洲' 
    },
    { 
      id: '8', 
      date: '2026-06-08', 
      event_type: '武装冲突', 
      sub_event_type: '武装交火', 
      actor1: '俄罗斯军队', 
      actor2: '乌克兰军队', 
      country: '乌克兰', 
      admin1: '扎波罗热', 
      location: '梅利托波尔', 
      latitude: 46.8496, 
      longitude: 35.3648, 
      fatalities: 8, 
      notes: '扎波罗热前线发生冲突。', 
      source: 'ACLED', 
      region: '欧洲' 
    },
    { 
      id: '9', 
      date: '2026-06-06', 
      event_type: '暴力事件', 
      sub_event_type: '袭击', 
      actor1: '武装团体', 
      actor2: '马里军队', 
      country: '马里', 
      admin1: '莫普提', 
      location: '廷巴克图', 
      latitude: 16.7735, 
      longitude: -3.0074, 
      fatalities: 7, 
      notes: '武装团体袭击军事车队。', 
      source: 'ACLED', 
      region: '非洲' 
    },
    { 
      id: '10', 
      date: '2026-06-08', 
      event_type: '爆炸袭击', 
      sub_event_type: '炮击', 
      actor1: '真主党', 
      actor2: '以色列军队', 
      country: '黎巴嫩', 
      admin1: '南部', 
      location: '纳巴提耶', 
      latitude: 33.38, 
      longitude: 35.45, 
      fatalities: 4, 
      notes: '跨境炮击事件。', 
      source: 'ACLED', 
      region: '中东' 
    },
    { 
      id: '11', 
      date: '2026-06-05', 
      event_type: '武装冲突', 
      sub_event_type: '武装交火', 
      actor1: '塔利班', 
      actor2: '阿富汗军队', 
      country: '阿富汗', 
      admin1: '坎大哈', 
      location: '坎大哈', 
      latitude: 31.6289, 
      longitude: 65.7372, 
      fatalities: 18, 
      notes: '塔利班武装与政府军在坎大哈省发生激烈交火。', 
      source: 'ACLED', 
      region: '亚洲' 
    },
    { 
      id: '12', 
      date: '2026-06-04', 
      event_type: '暴力事件', 
      sub_event_type: '袭击', 
      actor1: '伊斯兰国', 
      actor2: '伊拉克军队', 
      country: '伊拉克', 
      admin1: '安巴尔', 
      location: '拉马迪', 
      latitude: 33.4268, 
      longitude: 43.3022, 
      fatalities: 10, 
      notes: '伊斯兰国武装分子袭击伊拉克安全部队。', 
      source: 'ACLED', 
      region: '中东' 
    },
  ];
}

export async function fetchNews(): Promise<{title: string; url: string; source: string; date: string}[]> {
  try {
    const params = new URLSearchParams({
      query: 'geopolitics OR conflict OR war OR military',
      mode: 'artlist',
      maxrecords: '20',
      format: 'json',
      sort: 'DateDesc',
      timespan: '3d',
    });

    const resp = await fetch(`${GDELT_API}?${params}`);
    if (!resp.ok) throw new Error('GDELT error');
    const data = await resp.json();

    if (data.articles?.length) {
      return data.articles.map((a: any) => ({
        title: a.title || '',
        url: a.url || '',
        source: a.domain || '',
        date: a.seendate || '',
      }));
    }
  } catch (e) {
    console.warn('GDELT fetch failed:', e);
  }

  return [
    { title: '乌克兰-俄罗斯前线在顿涅茨克战斗加剧', url: '', source: '路透社', date: '2026-06-08' },
    { title: '以色列-加沙停火谈判在升级中停滞', url: '', source: '英国广播公司', date: '2026-06-08' },
    { title: '苏丹：联合国呼吁建立人道主义走廊', url: '', source: '半岛电视台', date: '2026-06-07' },
    { title: '缅甸军队在克钦邦发动攻势', url: '', source: '美联社', date: '2026-06-07' },
    { title: '南海：菲律宾-中国对峙持续', url: '', source: '南华早报', date: '2026-06-08' },
  ];
}