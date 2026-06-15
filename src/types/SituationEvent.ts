/**
 * 事态雷达事件类型定义
 * 整合冲突、新闻、市场等多种信息源
 */

import type { ConflictEvent, EconomicNews, MarketData } from './index';

// 严重程度等级
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

// 事件类型
export type EventType = 'conflict' | 'news' | 'market';

// 事态事件接口
export interface SituationEvent {
  id: string;
  type: EventType;
  title: string;
  description: string;
  location?: {
    lat: number;
    lng: number;
    name?: string;
  };
  severity: SeverityLevel;
  timestamp: string;
  source: string;
  rawData: ConflictEvent | EconomicNews | MarketData;
  keywords?: string[];
  metadata?: Record<string, any>;
}

// 事件过滤器
export interface EventFilter {
  types?: EventType[];
  severity?: SeverityLevel[];
  dateRange?: {
    start: string;
    end: string;
  };
  search?: string;
}

// 事件统计
export interface EventStats {
  total: number;
  byType: Record<EventType, number>;
  bySeverity: Record<SeverityLevel, number>;
  lastUpdated: string;
}

// 事态雷达状态
export interface SituationRadarState {
  events: SituationEvent[];
  filteredEvents: SituationEvent[];
  stats: EventStats;
  filter: EventFilter;
  isLoading: boolean;
  error: string | null;
}
