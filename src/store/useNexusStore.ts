// NexusAI 全局状态管理 — 发布/订阅模式
import type { ConflictEvent, EconomicNews, StockRecommendation } from '../types';

// ============ 市场数据类型 ============
export interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdate: string;
  market?: string;
  sector?: string;
  unit?: string;
}

export interface MarketData {
  indices: MarketIndex[];      // 股指：标普500、沪深300、斯托克600
  stocks?: MarketIndex[];      // 个股：美股、A股、港股核心标的
  commodities: MarketIndex[];  // 大宗：原油、黄金、铜
  forex: MarketIndex[];        // 汇率：美元指数、人民币
}

// ============ 国家分析数据 ============
export interface CountryAnalysis {
  country: string;
  riskLevel: '极高' | '高' | '中' | '低';
  recentEvents: ConflictEvent[];
  economicOutlook: string;
  keyFactors: string[];
}

// ============ 全局状态定义 ============
export interface NexusState {
  // 地图相关
  activeEvent: ConflictEvent | null;
  selectedCountry: string | null;
  mapCenter: [number, number];
  mapZoom: number;
  hoveredCountry: string | null;
  
  // 数据
  events: ConflictEvent[];
  filteredEvents: ConflictEvent[];
  newsTimeline: EconomicNews[];
  marketData: MarketData;
  stockRecommendations: StockRecommendation[];
  geopoliticalForecasts: GeopoliticalForecast[];
  
  // UI 状态
  activeView: 'geo' | 'stocks' | 'news' | 'ai-chat';
  activeRightTab: 'market' | 'prediction' | 'intel';
  isPanelCollapsed: boolean;
  isAiExpanded: boolean;
  isLoading: boolean;
  searchQuery: string;
  layerFilter: string;
  
  // AI 分析
  aiAnalysis: string;
  aiMode: 'full' | 'summary' | 'stocks' | 'predict';
  aiLoading: boolean;
}

// ============ 地缘政治预测 ============
export interface GeopoliticalForecast {
  id: string;
  event: string;
  region: string;
  probability: number; // 0-100
  timeframe: string;
  impact: string;
  affectedSectors: string[];
  source: string;
}

// ============ 默认状态 ============
const defaultState: NexusState = {
  activeEvent: null,
  selectedCountry: null,
  mapCenter: [30, 25],
  mapZoom: 2.5,
  hoveredCountry: null,
  
  events: [],
  filteredEvents: [],
  newsTimeline: [],
  marketData: {
    indices: [],
    commodities: [],
    forex: [],
  },
  stockRecommendations: [],
  geopoliticalForecasts: [],
  
  activeView: 'geo',
  activeRightTab: 'market',
  isPanelCollapsed: false,
  isAiExpanded: false,
  isLoading: true,
  searchQuery: '',
  layerFilter: 'all',
  
  aiAnalysis: '',
  aiMode: 'full',
  aiLoading: false,
};

// ============ 订阅者类型 ============
type Listener = (state: NexusState) => void;
type Unsubscribe = () => void;

// ============ 全局 Store 类 ============
class NexusStore {
  private state: NexusState;
  private listeners: Set<Listener>;
  private static instance: NexusStore;

  private constructor() {
    this.state = { ...defaultState };
    this.listeners = new Set();
  }

  // 单例模式
  static getInstance(): NexusStore {
    if (!NexusStore.instance) {
      NexusStore.instance = new NexusStore();
    }
    return NexusStore.instance;
  }

  // 获取当前状态
  getState(): NexusState {
    return { ...this.state };
  }

  // 更新状态并通知订阅者
  setState(partial: Partial<NexusState>): void {
    this.state = { ...this.state, ...partial };
    this.notify();
  }

  // 订阅状态变化
  subscribe(listener: Listener): Unsubscribe {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  // 通知所有订阅者
  private notify(): void {
    const state = this.getState();
    this.listeners.forEach(listener => listener(state));
  }

  // ============ 业务操作方法 ============

  // 选中事件 → 联动地图飞行
  selectEvent(event: ConflictEvent): void {
    this.setState({
      activeEvent: event,
      selectedCountry: event.country,
      mapCenter: [event.longitude, event.latitude],
      mapZoom: 6,
    });
  }

  // 选中国家 → 右侧面板联动
  selectCountry(country: string): void {
    const countryEvents = this.state.events.filter(e => e.country === country);
    this.setState({
      selectedCountry: country,
      filteredEvents: countryEvents,
    });
  }

  // 清除选中
  clearSelection(): void {
    this.setState({
      activeEvent: null,
      selectedCountry: null,
      filteredEvents: this.state.events,
    });
  }

  // 切换视图
  setView(view: NexusState['activeView']): void {
    this.setState({ activeView: view });
  }

  // 切换右侧选项卡
  setRightTab(tab: NexusState['activeRightTab']): void {
    this.setState({ activeRightTab: tab });
  }

  // 设置悬停国家
  setHoveredCountry(country: string | null): void {
    this.setState({ hoveredCountry: country });
  }

  // 设置地缘政治预测
  setGeopoliticalForecasts(forecasts: GeopoliticalForecast[]): void {
    this.setState({ geopoliticalForecasts: forecasts });
  }

  // 搜索
  setSearch(query: string): void {
    const q = query.toLowerCase().trim();
    if (!q) {
      this.setState({
        searchQuery: '',
        filteredEvents: this.state.events,
      });
      return;
    }

    const filtered = this.state.events.filter(ev =>
      ev.country.toLowerCase().includes(q) ||
      ev.location.toLowerCase().includes(q) ||
      ev.actor1.toLowerCase().includes(q) ||
      ev.event_type.toLowerCase().includes(q) ||
      ev.notes?.toLowerCase().includes(q)
    );

    this.setState({
      searchQuery: query,
      filteredEvents: filtered,
    });
  }

  // 图层筛选
  setLayerFilter(layer: string): void {
    const filtered = layer === 'all'
      ? this.state.events
      : this.state.events.filter(e => e.event_type === layer);

    this.setState({
      layerFilter: layer,
      filteredEvents: filtered,
    });
  }

  // 设置事件数据
  setEvents(events: ConflictEvent[]): void {
    const filtered = this.state.layerFilter === 'all'
      ? events
      : events.filter(e => e.event_type === this.state.layerFilter);

    this.setState({
      events,
      filteredEvents: filtered,
    });
  }

  // 设置新闻数据
  setNews(news: EconomicNews[]): void {
    this.setState({ newsTimeline: news });
  }

  // 设置市场数据
  setMarketData(data: Partial<MarketData>): void {
    this.setState({
      marketData: { ...this.state.marketData, ...data },
    });
  }

  // 设置股票推荐
  setStockRecommendations(recs: StockRecommendation[]): void {
    this.setState({ stockRecommendations: recs });
  }

  // 设置AI分析
  setAiAnalysis(analysis: string, mode?: NexusState['aiMode']): void {
    this.setState({
      aiAnalysis: analysis,
      aiMode: mode || this.state.aiMode,
    });
  }

  // 设置加载状态
  setLoading(loading: boolean): void {
    this.setState({ isLoading: loading });
  }

  // 设置AI加载状态
  setAiLoading(loading: boolean): void {
    this.setState({ aiLoading: loading });
  }

  // 切换面板折叠
  togglePanel(): void {
    this.setState({ isPanelCollapsed: !this.state.isPanelCollapsed });
  }

  // 切换AI面板放大
  toggleAiExpand(): void {
    this.setState({ isAiExpanded: !this.state.isAiExpanded });
  }
}

// ============ 导出单例 ============
export const nexusStore = NexusStore.getInstance();

// ============ React风格的Hook（可选，用于TypeScript项目）============
// 如果未来迁移到React，可以直接使用这个hook
export function useNexusStore(): NexusStore {
  return nexusStore;
}
