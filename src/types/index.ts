/**
 * NexusAI 完整类型定义
 * 消除所有any类型，增强类型安全
 */

// ============ 核心数据类型 ============

export interface ConflictEvent {
  id: string;
  date: string;
  event_type: EventType;
  sub_event_type: string;
  actor1: string;
  actor2: string;
  country: string;
  admin1: string;
  location: string;
  latitude: number;
  longitude: number;
  fatalities: number;
  notes: string;
  source: string;
  region: Region;
}

export type EventType =
  | '武装冲突'
  | '爆炸袭击'
  | '暴力事件'
  | '抗议示威'
  | '科技突破'
  | '政策动态';

export type Region =
  | '亚洲'
  | '欧洲'
  | '中东'
  | '非洲'
  | '美洲'
  | '大洋洲';

export interface EconomicNews {
  id: string;
  title: string;
  summary: string;
  source: string;
  date: string;
  category: NewsCategory;
  impact: ImpactLevel;
  relevance: number;
  url?: string;
  region?: string;
}

export type NewsCategory = '政治' | '经济' | '金融' | '贸易' | '能源' | '科技';

export type ImpactLevel = '正面' | '负面' | '中性';

export interface StockRecommendation {
  symbol: string;
  name: string;
  action: TradeAction;
  confidence: number;
  reason: string;
  targetPrice?: number;
  currentPrice?: number;
  sector: string;
}

export type TradeAction = 'BUY' | 'SELL' | 'HOLD';

export interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  sector: string;
}

export interface AiAnalysis {
  summary: string;
  hotspots: string[];
  riskLevel: RiskLevel;
  trend: string;
  outlook: string;
  stocks?: StockRecommendation[];
  economicImpact?: string;
}

export type RiskLevel = '高' | '中' | '低';

// ============ 市场数据类型 ============

export interface MarketIndex {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdate: string;
  market?: MarketType;
  sector?: string;
  unit?: string;
}

export type MarketType = '美股' | 'A股' | '港股' | '欧股' | '大宗商品' | '汇率';

export interface MarketData {
  indices: MarketIndex[];
  stocks?: MarketIndex[];
  commodities: MarketIndex[];
  forex: MarketIndex[];
}

// ============ UI 状态类型 ============

export type ViewType = 'geo' | 'stocks' | 'news';

export type TabType = 'market' | 'prediction' | 'intel';

export type AiMode = 'full' | 'summary' | 'stocks' | 'predict';

export type LayerFilter = 'all' | EventType;

// ============ API 响应类型 ============

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  timestamp: string;
}

export interface ConflictResponse {
  events: ConflictEvent[];
  count: number;
  lastUpdate: string;
}

export interface NewsResponse {
  news: EconomicNews[];
  count: number;
  lastUpdate: string;
}

export interface MarketResponse {
  indices: MarketIndex[];
  stocks: MarketIndex[];
  commodities: MarketIndex[];
  forex: MarketIndex[];
  lastUpdate: string;
}

export interface AiChatRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AiChatResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

// ============ 地缘政治预测类型 ============

export interface GeopoliticalForecast {
  id: string;
  event: string;
  region: Region;
  probability: number; // 0-100
  timeframe: string;
  impact: string;
  affectedSectors: string[];
  source: string;
}

export interface CountryAnalysis {
  country: string;
  riskLevel: RiskLevel;
  recentEvents: ConflictEvent[];
  economicOutlook: string;
  keyFactors: string[];
}

// ============ 配置类型 ============

export interface ApiConfig {
  apiKey: string;
  apiUrl: string;
  model: string;
}

export interface AppConfig {
  enableMockData: boolean;
  apiBaseUrl: string;
  pollingInterval: number;
  showDebugInfo: boolean;
  maxEvents: number;
  maxNews: number;
}

// ============ 工具类型 ============

export type Nullable<T> = T | null;

export type Optional<T> = T | undefined;

export type AsyncFunction<T> = () => Promise<T>;

export type EventHandler<T = void> = (event: T) => void;

// ============ 组件Props类型（如果使用组件化）============

export interface ToastOptions {
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
  source?: string;
}

export interface MapConfig {
  center: [number, number];
  zoom: number;
  minZoom: number;
  maxZoom: number;
}

export interface PanelConfig {
  width: number;
  minWidth: number;
  maxWidth: number;
  padding: number;
}
