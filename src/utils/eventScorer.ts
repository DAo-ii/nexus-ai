/**
 * 事件评分系统
 * 专注于评估对地缘政治有影响的事件
 */

import type { SituationEvent, SeverityLevel, EventType } from '../types/SituationEvent';
import type { ConflictEvent, EconomicNews } from '../types';
import type { MarketData, MarketIndex } from '../store/useNexusStore';

// 地缘政治核心关键词（高权重）
const GEOPOLITICAL_HIGH_KEYWORDS = [
  // 军事冲突
  '战争', '冲突', '军事', '军队', '部队', '进攻', '入侵', '袭击', '空袭', '轰炸',
  'missile', 'war', 'conflict', 'military', 'troops', 'invasion', 'attack', 'airstrike',

  // 核与大规模杀伤
  '核', '核武', '核试验', '导弹', '弹道', 'nuclear', 'missile', 'ballistic',

  // 制裁与封锁
  '制裁', '封锁', '禁运', 'sanction', 'embargo', 'blockade',

  // 领土与主权
  '领土', '主权', '边界', '边境', '争端', 'territory', 'sovereignty', 'border', 'dispute',

  // 政权与政变
  '政变', '政权', '政府', '总统', '总理', 'coup', 'regime', 'government', 'president',

  // 恐怖主义
  '恐怖', '恐袭', '恐怖组织', 'terror', 'terrorism', 'terrorist',

  // 外交危机
  '外交', '断交', '召回', '驱逐', 'diplomacy', 'diplomatic', 'expel', 'recall',

  // 大国关系
  '中美', '中俄', '美俄', '中欧', 'US-China', 'Russia', 'Ukraine', 'Israel', 'Palestine',
  'Iran', '朝鲜', 'North Korea', 'Taiwan', '台湾'
];

// 地缘政治次级关键词（中权重）
const GEOPOLITICAL_MEDIUM_KEYWORDS = [
  // 能源政治
  '石油', '天然气', '能源', 'OPEC', 'oil', 'gas', 'energy',

  // 经济战
  '贸易战', '关税', '脱钩', 'trade war', 'tariff', 'decoupling',

  // 联盟与组织
  'NATO', '北约', '欧盟', '联合国', 'EU', 'UN', 'G7', 'G20',

  // 选举与政治
  '选举', '投票', '弹劾', 'election', 'vote', 'impeachment',

  // 人道危机
  '难民', '人道', '平民', 'refugee', 'humanitarian', 'civilian',

  // 网络与信息战
  '网络攻击', '黑客', '信息战', 'cyber', 'hack', 'information warfare',

  // 区域热点
  '中东', '台海', '南海', '乌克兰', '叙利亚', '也门', '黎巴嫩',
  'Middle East', 'Taiwan Strait', 'South China Sea', 'Ukraine', 'Syria', 'Yemen', 'Lebanon'
];

// 地缘政治大国列表（涉及这些国家的事件重要性更高）
const GEOPOLITICAL_MAJOR_POWERS = [
  '中国', '美国', '俄罗斯', '欧盟', '日本', '印度',
  'China', 'United States', 'Russia', 'EU', 'Japan', 'India'
];

// 地缘政治热点地区（涉及这些地区的事件重要性更高）
const GEOPOLITICAL_HOTSPOTS = [
  '乌克兰', '以色列', '巴勒斯坦', '伊朗', '朝鲜', '叙利亚', '也门', '黎巴嫩', '台湾',
  'Ukraine', 'Israel', 'Palestine', 'Iran', 'North Korea', 'Syria', 'Yemen', 'Lebanon', 'Taiwan'
];

/**
 * 计算地缘政治影响分数
 */
function calculateGeopoliticalScore(text: string): number {
  let score = 0;
  const textLower = text.toLowerCase();

  // 高权重关键词（每匹配一个 +3 分）
  GEOPOLITICAL_HIGH_KEYWORDS.forEach(keyword => {
    if (textLower.includes(keyword.toLowerCase())) {
      score += 3;
    }
  });

  // 中权重关键词（每匹配一个 +2 分）
  GEOPOLITICAL_MEDIUM_KEYWORDS.forEach(keyword => {
    if (textLower.includes(keyword.toLowerCase())) {
      score += 2;
    }
  });

  // 涉及大国（+2 分）
  GEOPOLITICAL_MAJOR_POWERS.forEach(country => {
    if (textLower.includes(country.toLowerCase())) {
      score += 2;
    }
  });

  // 涉及热点地区（+3 分）
  GEOPOLITICAL_HOTSPOTS.forEach(region => {
    if (textLower.includes(region.toLowerCase())) {
      score += 3;
    }
  });

  return score;
}

/**
 * 评估冲突事件的地缘政治影响
 */
function assessConflictSeverity(event: ConflictEvent): SeverityLevel {
  const fatalities = event.fatalities || 0;
  const country = event.country || '';
  const notes = event.notes || '';
  const eventType = event.event_type || '';

  const text = `${eventType} ${country} ${notes}`;
  const geoScore = calculateGeopoliticalScore(text);

  // 伤亡人数判断（地缘政治影响的直接指标）
  if (fatalities > 50) return 'critical';
  if (fatalities > 10) return 'high';
  if (fatalities > 0) {
    // 有伤亡且涉及地缘政治因素
    if (geoScore >= 6) return 'critical';
    if (geoScore >= 3) return 'high';
    return 'medium';
  }

  // 无伤亡但地缘政治影响显著
  if (geoScore >= 9) return 'critical';
  if (geoScore >= 6) return 'high';
  if (geoScore >= 3) return 'medium';

  return 'low';
}

/**
 * 评估经济新闻的地缘政治影响
 */
function assessNewsSeverity(event: EconomicNews): SeverityLevel {
  const title = event.title || '';
  const summary = event.summary || '';
  const text = `${title} ${summary}`;

  const geoScore = calculateGeopoliticalScore(text);

  // 基于地缘政治影响评分
  if (geoScore >= 9) return 'critical';
  if (geoScore >= 6) return 'high';
  if (geoScore >= 3) return 'medium';

  return 'low';
}

/**
 * 评估市场数据的地缘政治影响
 */
function assessMarketSeverity(event: MarketData): SeverityLevel {
  // 检查主要指数变化
  const indices = event.indices || [];

  for (const index of indices) {
    const change = index.changePercent || 0;
    const name = index.name || '';

    // 大幅下跌（可能由地缘政治事件引发）
    if (change < -5) return 'critical';
    if (change < -3) return 'high';
    if (change < -1.5) return 'medium';
  }

  return 'low';
}

/**
 * 评估任意事件的地缘政治影响
 */
export function assessSeverity(event: SituationEvent): SeverityLevel {
  switch (event.type) {
    case 'conflict':
      return assessConflictSeverity(event.rawData as ConflictEvent);
    case 'news':
      return assessNewsSeverity(event.rawData as EconomicNews);
    case 'market':
      return assessMarketSeverity(event.rawData as MarketData);
    default:
      return 'low';
  }
}

/**
 * 获取严重程度对应的权重分数
 */
export function getSeverityWeight(severity: SeverityLevel): number {
  switch (severity) {
    case 'critical': return 4;
    case 'high': return 3;
    case 'medium': return 2;
    case 'low': return 1;
    default: return 0;
  }
}

/**
 * 从文本中提取地缘政治关键词
 */
export function extractKeywords(text: string): string[] {
  const keywords: string[] = [];
  const textLower = text.toLowerCase();

  // 提取高权重关键词
  GEOPOLITICAL_HIGH_KEYWORDS.forEach(kw => {
    if (textLower.includes(kw.toLowerCase())) {
      keywords.push(kw);
    }
  });

  // 提取中权重关键词
  GEOPOLITICAL_MEDIUM_KEYWORDS.forEach(kw => {
    if (textLower.includes(kw.toLowerCase())) {
      keywords.push(kw);
    }
  });

  // 去重
  return [...new Set(keywords)];
}

/**
 * 判断事件是否具有地缘政治影响
 */
export function hasGeopoliticalImpact(event: SituationEvent): boolean {
  const text = `${event.title} ${event.description}`;
  const score = calculateGeopoliticalScore(text);
  return score >= 3; // 至少匹配一个高权重或一个中权重关键词
}

/**
 * 获取地缘政治影响级别描述
 */
export function getGeopoliticalImpactLevel(score: number): string {
  if (score >= 9) return '重大地缘政治影响';
  if (score >= 6) return '显著地缘政治影响';
  if (score >= 3) return '潜在地缘政治影响';
  return '地缘政治影响有限';
}
