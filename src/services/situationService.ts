/**
 * 事态雷达数据服务
 * 整合多个信息源，生成统一的事件格式
 */

import type {
  SituationEvent,
  EventFilter,
  EventStats,
  EventType,
  SeverityLevel
} from '../types/SituationEvent';
import type { ConflictEvent, EconomicNews } from '../types';
import type { MarketData, MarketIndex } from '../store/useNexusStore';
import { assessSeverity, extractKeywords } from '../utils/eventScorer';
import { fetchConflictData, fetchNewsData, fetchMarketData } from '../api/nexusService';

class SituationService {
  private events: SituationEvent[] = [];

  /**
   * 获取所有数据源并整合
   */
  async fetchAllEvents(): Promise<SituationEvent[]> {
    try {
      // 并行获取所有数据源
      const [conflicts, news, market] = await Promise.all([
        fetchConflictData(),
        fetchNewsData(),
        fetchMarketData()
      ]);

      // 转换为统一格式
      const situationEvents: SituationEvent[] = [];

      // 转换冲突事件
      conflicts.forEach(conflict => {
        const event = this.convertConflictEvent(conflict);
        situationEvents.push(event);
      });

      // 转换经济新闻
      news.forEach(newsItem => {
        const event = this.convertNewsEvent(newsItem);
        situationEvents.push(event);
      });

      // 转换市场数据
      if (market && market.indices) {
        market.indices.forEach(index => {
          const event = this.convertMarketEvent(index);
          situationEvents.push(event);
        });
      }

      // 评估严重程度并排序
      this.events = situationEvents.map(event => ({
        ...event,
        severity: assessSeverity(event),
        keywords: extractKeywords(event.title + ' ' + event.description)
      }));

      // 按严重程度和时间排序
      this.events.sort((a, b) => {
        const severityDiff = this.getSeverityWeight(b.severity) - this.getSeverityWeight(a.severity);
        if (severityDiff !== 0) return severityDiff;
        return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      });

      return this.events;
    } catch (error) {
      console.error('Failed to fetch events:', error);
      throw error;
    }
  }

  /**
   * 转换冲突事件为统一格式
   */
  private convertConflictEvent(event: ConflictEvent): SituationEvent {
    return {
      id: event.id,
      type: 'conflict',
      title: `${event.event_type} - ${event.country || '未知地区'}`,
      description: event.notes || '',
      location: event.latitude && event.longitude ? {
        lat: event.latitude,
        lng: event.longitude,
        name: event.location || event.country
      } : undefined,
      severity: 'low', // 会在后续评估
      timestamp: event.date,
      source: event.source || 'ACLED',
      rawData: event as any,
      metadata: {
        fatalities: event.fatalities,
        actor1: event.actor1,
        actor2: event.actor2
      }
    };
  }

  /**
   * 转换经济新闻为统一格式
   */
  private convertNewsEvent(event: EconomicNews): SituationEvent {
    return {
      id: event.id,
      type: 'news',
      title: event.title,
      description: event.summary || '',
      severity: 'low',
      timestamp: event.date,
      source: event.source,
      rawData: event,
      metadata: {
        category: event.category,
        impact: event.impact,
        region: event.region
      }
    };
  }

  /**
   * 转换市场数据为统一格式
   */
  private convertMarketEvent(index: MarketIndex): SituationEvent {
    return {
      id: `market-${index.symbol || Date.now()}`,
      type: 'market',
      title: `${index.name || index.symbol} - ${index.changePercent >= 0 ? '上涨' : '下跌'} ${Math.abs(index.changePercent || 0).toFixed(2)}%`,
      description: `当前价格: ${index.price}, 变动: ${index.change}`,
      severity: 'low',
      timestamp: new Date().toISOString(),
      source: 'Yahoo Finance',
      rawData: index as any,
      metadata: {
        symbol: index.symbol,
        price: index.price,
        change: index.change,
        changePercent: index.changePercent
      }
    };
  }

  /**
   * 获取严重程度权重
   */
  private getSeverityWeight(severity: SeverityLevel): number {
    switch (severity) {
      case 'critical': return 4;
      case 'high': return 3;
      case 'medium': return 2;
      case 'low': return 1;
      default: return 0;
    }
  }

  /**
   * 获取事件统计
   */
  getStats(): EventStats {
    const stats: EventStats = {
      total: this.events.length,
      byType: {
        conflict: 0,
        news: 0,
        market: 0
      },
      bySeverity: {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0
      },
      lastUpdated: new Date().toISOString()
    };

    this.events.forEach(event => {
      stats.byType[event.type]++;
      stats.bySeverity[event.severity]++;
    });

    return stats;
  }

  /**
   * 过滤事件
   */
  filterEvents(filter: EventFilter): SituationEvent[] {
    let filtered = [...this.events];

    // 按类型过滤
    if (filter.types && filter.types.length > 0) {
      filtered = filtered.filter(e => filter.types!.includes(e.type));
    }

    // 按严重程度过滤
    if (filter.severity && filter.severity.length > 0) {
      filtered = filtered.filter(e => filter.severity!.includes(e.severity));
    }

    // 按时间范围过滤
    if (filter.dateRange) {
      const start = new Date(filter.dateRange.start).getTime();
      const end = new Date(filter.dateRange.end).getTime();
      filtered = filtered.filter(e => {
        const eventTime = new Date(e.timestamp).getTime();
        return eventTime >= start && eventTime <= end;
      });
    }

    // 按关键词搜索
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      filtered = filtered.filter(e =>
        e.title.toLowerCase().includes(searchLower) ||
        e.description.toLowerCase().includes(searchLower) ||
        e.keywords?.some(kw => kw.toLowerCase().includes(searchLower))
      );
    }

    return filtered;
  }

  /**
   * 获取所有事件
   */
  getEvents(): SituationEvent[] {
    return this.events;
  }

  /**
   * 根据 ID 获取事件
   */
  getEventById(id: string): SituationEvent | undefined {
    return this.events.find(e => e.id === id);
  }

  /**
   * 获取指定严重程度的事件
   */
  getEventsBySeverity(severity: SeverityLevel): SituationEvent[] {
    return this.events.filter(e => e.severity === severity);
  }

  /**
   * 获取指定类型的事件
   */
  getEventsByType(type: EventType): SituationEvent[] {
    return this.events.filter(e => e.type === type);
  }
}

export const situationService = new SituationService();
