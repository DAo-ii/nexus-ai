export interface ConflictEvent {
  id: string;
  date: string;
  event_type: string;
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
  region: string;
}

export interface EconomicNews {
  id: string;
  title: string;
  summary: string;
  source: string;
  date: string;
  category: '政治' | '经济' | '金融' | '贸易' | '能源' | '科技';
  impact: '正面' | '负面' | '中性';
  relevance: number;
  url?: string;
  region?: string;
}

export interface StockRecommendation {
  symbol: string;
  name: string;
  action: 'BUY' | 'SELL' | 'HOLD';
  confidence: number;
  reason: string;
  targetPrice?: number;
  currentPrice?: number;
  sector: string;
}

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
  riskLevel: '高' | '中' | '低';
  trend: string;
  outlook: string;
  stocks?: StockRecommendation[];
  economicImpact?: string;
}
