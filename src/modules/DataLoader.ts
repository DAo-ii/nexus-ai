/**
 * 数据加载器
 * 负责从API加载数据并更新状态
 */

import { nexusStore } from '../store/useNexusStore';
import { loadConfig } from '../config';
import { toast } from './ToastManager';
import type { ConflictEvent, EconomicNews, StockRecommendation } from '../types';
import type { MarketData } from '../store/useNexusStore';

interface DataFetchResult {
  events: ConflictEvent[];
  news: EconomicNews[];
  market: MarketData;
}

export class DataLoader {
  private isLoading = false;

  async loadInitialData() {
    if (this.isLoading) return;
    this.isLoading = true;

    nexusStore.setLoading(true);
    toast.info('正在加载数据...');

    try {
      const { fetchConflictData, fetchNewsData, fetchMarketData, generateAIAnalysis } =
        await import('../api/nexusService');

      const [eventsResult, newsResult, marketResult] = await Promise.allSettled([
        fetchConflictData(),
        fetchNewsData(),
        fetchMarketData()
      ]);

      // 处理冲突数据
      if (eventsResult.status === 'fulfilled' && eventsResult.value.length > 0) {
        nexusStore.setEvents(eventsResult.value);
        toast.success(`已加载 ${eventsResult.value.length} 条冲突事件`, 'ACLED');
      } else {
        nexusStore.setEvents([]);
        toast.warning('暂无最新冲突数据', 'ACLED');
      }

      // 处理新闻数据
      if (newsResult.status === 'fulfilled' && newsResult.value.length > 0) {
        nexusStore.setNews(newsResult.value);
        toast.success(`已加载 ${newsResult.value.length} 条新闻`, 'GDELT');
      } else {
        nexusStore.setNews([]);
        toast.warning('暂无最新新闻数据', 'GDELT');
      }

      // 处理市场数据
      if (marketResult.status === 'fulfilled' && marketResult.value.indices?.length > 0) {
        nexusStore.setMarketData(marketResult.value);
        toast.success('市场数据已更新', 'Yahoo Finance');
      } else {
        nexusStore.setMarketData(this.getDefaultMarketData());
        toast.warning('使用缓存市场数据', 'Yahoo Finance');
      }

      // 加载AI分析
      await this.loadAIAnalysis();

    } catch (err) {
      console.error('Data initialization failed:', err);
      toast.error('数据加载失败，请检查网络连接');
    } finally {
      nexusStore.setLoading(false);
      this.isLoading = false;
    }
  }

  private async loadAIAnalysis() {
    const cfg = loadConfig();
    if (!cfg.apiKey) {
      toast.info('未配置AI API，跳过AI分析');
      return;
    }

    try {
      const { generateAIAnalysis } = await import('../api/nexusService');
      const events = nexusStore.getState().events;
      const news = nexusStore.getState().newsTimeline;

      const aiResult = await generateAIAnalysis(events, news, 'stocks');

      if (aiResult.stocks && aiResult.stocks.length > 0) {
        nexusStore.setStockRecommendations(aiResult.stocks);
        toast.success(`AI生成 ${aiResult.stocks.length} 条投资建议`, 'MiMo AI');
      }
    } catch (err) {
      console.warn('AI analysis failed:', err);
      toast.warning('AI分析暂时不可用', 'MiMo AI');
    }
  }

  private getDefaultMarketData(): MarketData {
    const now = new Date().toISOString();
    return {
      indices: [
        { symbol: 'SPX', name: '标普500', price: 0, change: 0, changePercent: 0, lastUpdate: now, market: '美股' },
        { symbol: 'IXIC', name: '纳斯达克', price: 0, change: 0, changePercent: 0, lastUpdate: now, market: '美股' },
        { symbol: 'CSI300', name: '沪深300', price: 0, change: 0, changePercent: 0, lastUpdate: now, market: 'A股' }
      ],
      stocks: [],
      commodities: [],
      forex: []
    };
  }
}

export const dataLoader = new DataLoader();
