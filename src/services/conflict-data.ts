// Conflict data from ACLED + GDELT
import type { ConflictEvent } from '../types';
import { translateEventType, translateSubEventType, translateCountry, translateRegion, translateActor } from '../utils/i18n';

// 后端 API 基础 URL
const API_BASE = 'http://localhost:3001/api';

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
  // 通过后端代理获取 ACLED 数据
  const params = new URLSearchParams({
    key,
    email,
  });

  const resp = await fetch(`${API_BASE}/acled?${params}`);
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
    // 通过后端代理获取 GDELT 数据
    const params = new URLSearchParams({
      query: 'geopolitics OR conflict OR war OR military',
      mode: 'artlist',
      maxrecords: '20',
      format: 'json',
      sort: 'DateDesc',
      timespan: '3d',
    });

    const resp = await fetch(`${API_BASE}/gdelt?${params}`);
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