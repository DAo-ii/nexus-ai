import type { ConflictEvent, EconomicNews, StockRecommendation, AiAnalysis } from '../types';
import { nexusStore, type MarketData, type MarketIndex } from '../store/useNexusStore';
import { loadConfig } from '../config';
import { toast } from '../modules/ToastManager';
import {
  translateToChinese as i18nTranslate,
  
  EVENT_TYPE_MAP,
  COUNTRY_MAP,
  REGION_MAP
} from '../utils/i18n';

const LOCAL_API_BASE = '/api';

// ============ 中文翻译函数（统一使用i18n） ============
function translateToChinese(text: string): string {
  if (!text) return '';

  // 检测是否已经是中文
  if (/[一-龥]/.test(text)) return text;

  // 优先使用i18n的翻译
  const translated = i18nTranslate(text);
  if (translated !== text) return translated;

  // 如果i18n没有翻译，使用简单的关键词替换
  const simpleTranslations: Record<string, string> = {
    'conflict': '冲突', 'war': '战争', 'battle': '战斗', 'attack': '袭击',
    'explosion': '爆炸', 'military': '军事', 'protest': '抗议', 'riot': '骚乱',
    'killed': '死亡', 'wounded': '受伤', 'fatalities': '伤亡', 'casualties': '伤亡',
    'crisis': '危机', 'sanctions': '制裁', 'diplomacy': '外交',
  };

  let result = text;
  for (const [en, zh] of Object.entries(simpleTranslations)) {
    result = result.replace(new RegExp(`\b${en}\b`, 'gi'), zh);
  }

  return result;
}

function translateNewsCategory(category: string): string {
  // 使用i18n的翻译功能
  return i18nTranslate(category);
}

function translateImpact(impact: string): '正面' | '负面' | '中性' {
  const lower = impact.toLowerCase();

  // 英文关键词
  if (lower.includes('positive') || lower.includes('good') || lower.includes('rise') || lower.includes('gain')) return '正面';
  if (lower.includes('negative') || lower.includes('bad') || lower.includes('fall') || lower.includes('drop')) return '负面';

  // 中文关键词
  if (lower.includes('上涨') || lower.includes('增长') || lower.includes('利好') || lower.includes('突破')) return '正面';
  if (lower.includes('下跌') || lower.includes('下降') || lower.includes('利空') || lower.includes('崩盘')) return '负面';
  if (lower.includes('危机') || lower.includes('制裁') || lower.includes('冲突') || lower.includes('战争')) return '负面';

  return '中性';

}
// ============ 冲突数据拉取 ============
export async function fetchConflictData(): Promise<ConflictEvent[]> {
  try {
    console.log('[nexusService] Fetching conflict data from API...');
    const resp = await fetch(`${LOCAL_API_BASE}/conflict`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const events = data.events || [];

    console.log(`[nexusService] Received ${events.length} conflict events from API`);

    // 强制中文翻译
    const translatedEvents = events.map((e: any) => ({
      ...e,
      event_type: translateToChinese(e.event_type || ''),
      sub_event_type: translateToChinese(e.sub_event_type || ''),
      country: translateToChinese(e.country || ''),
      location: translateToChinese(e.location || ''),
      notes: translateToChinese(e.notes || ''),
      region: translateToChinese(e.region || ''),
    }));

    console.log(`[nexusService] Translated ${translatedEvents.length} events`);
    return translatedEvents;
  } catch (e) {
    console.error('[nexusService] Failed to fetch conflict data:', e);
    toast.error('冲突数据加载失败: ' + (e instanceof Error ? e.message : '网络错误'));
    return [];
  }
}

// ============ 新闻数据拉取 ============
export async function fetchNewsData(): Promise<EconomicNews[]> {
  try {
    const resp = await fetch(`${LOCAL_API_BASE}/news`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}: ${resp.statusText}`);
    const data = await resp.json();
    const news = data.news || [];

    // 映射字段名 + 翻译
    return news.map((n: any) => ({
      id: n.id,
      title: translateToChinese(n.title || ''),
      summary: translateToChinese(n.summary || ''),
      source: translateToChinese(n.source || ''),
      date: n.pubDate || n.date || new Date().toISOString(),  // 映射 pubDate -> date
      url: n.link || n.url || '',  // 映射 link -> url
      category: translateNewsCategory(n.category || ''),
      impact: translateImpact(n.impact || n.title || ''),  // 从标题推断 impact
      relevance: n.relevance || 0.8,  // 默认相关性
      region: n.region || '全球',
    }));
  } catch (e) {
    console.error('Failed to fetch news data:', e);
    toast.error('新闻数据加载失败: ' + (e instanceof Error ? e.message : '网络错误'));
    return [];
  }
}

// ============ 市场数据拉取 ============
export async function fetchMarketData(): Promise<MarketData> {
  try {
    const resp = await fetch(`${LOCAL_API_BASE}/market`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    return {
      indices: data.indices || [],
      stocks: data.stocks || [],
      commodities: data.commodities || [],
      forex: data.forex || [],
    };
  } catch (e) {
    console.error('Failed to fetch market data:', e);
    toast.error('市场数据加载失败: ' + (e instanceof Error ? e.message : '网络错误'));
    return { indices: [], stocks: [], commodities: [], forex: [] };
  }
}

// ============ AI分析（强制JSON输出）============
export async function generateAIAnalysis(
  events: ConflictEvent[],
  news: EconomicNews[],
  mode: 'full' | 'summary' | 'stocks' | 'predict'
): Promise<AiAnalysis> {
  const cfg = loadConfig();

  if (!cfg.apiKey) {
    return { summary: '请先配置API Key', hotspots: [], riskLevel: '中', trend: '', outlook: '' };
  }

  const eventSummary = events.slice(0, 15).map(e =>
    `[${e.date}] ${e.event_type} | ${e.country} ${e.location} | 伤亡: ${e.fatalities} | ${e.notes}`
  ).join('\n');

  const newsSummary = news.slice(0, 15).map(n =>
    `[${n.date}] ${n.title} | 来源: ${n.source} | 影响: ${n.impact}`
  ).join('\n');

  const systemPrompt = `你是NexusAI全球态势分析系统。你的分析必须严格遵循以下原则：

【核心红线 - 绝对禁止违反】
1. 只输出抓取到的真实文献、新闻与大盘数据中存在的内容
2. 严禁胡编乱造、严禁无端猜测推理
3. 所有结论必须附带事实来源（新闻标题、机构名称、日期、数据指标）
4. 不确定的内容必须标注"待确认"或"数据不足"
5. 股票推荐必须注明是基于历史数据的统计分析，不构成投资建议

【输出要求】
- 输出风格正式、专业
- 每个观点必须引用具体数据来源
- 使用"根据[来源]报道..."、"数据显示..."等表述
- 避免绝对化表述，使用"可能"、"预计"、"分析表明"等谨慎措辞

【输出格式 - 必须严格JSON】
当用户请求股票推荐时：
{
  "stocks": [
    {"symbol": "股票代码", "name": "中文名称", "trend": "看多/看空/持有", "reason": "简短中文原因(50字内)", "confidence": 0.8, "sector": "行业"}
  ]
}

当用户请求分析时：
{
  "summary": "分析摘要",
  "trend": "趋势分析",
  "outlook": "展望"
}

【免责声明】
- 所有分析基于历史数据和公开信息
- 不构成投资建议，投资有风险，入市需谨慎`;

  const userPrompt = mode === 'stocks'
    ? `基于以下数据，推荐3-5只股票，输出JSON格式：

冲突数据：
${eventSummary}

新闻数据：
${newsSummary}

要求：每个推荐必须引用具体数据来源，reason控制在50字以内`
    : `基于以下数据进行分析：

冲突数据：
${eventSummary}

新闻数据：
${newsSummary}

请输出JSON格式的分析结果`;

  try {
    const resp = await fetch(`${cfg.apiUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({
        model: cfg.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 2000
      })
    });

    if (!resp.ok) throw new Error(`API error: ${resp.status}`);
    const data = await resp.json();
    const content = data.choices?.[0]?.message?.content || '';

    // 尝试解析JSON
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          summary: parsed.summary || content,
          hotspots: [],
          riskLevel: '中',
          trend: parsed.trend || '',
          outlook: parsed.outlook || '',
          stocks: parsed.stocks?.map((s: any) => ({
            symbol: s.symbol,
            name: s.name || s.symbol,
            action: s.trend === '看多' ? 'BUY' : s.trend === '看空' ? 'SELL' : 'HOLD',
            confidence: s.confidence || 0.7,
            reason: s.reason || '',
            sector: s.sector || '未知'
          }))
        };
      }
    } catch (parseErr) {
      console.warn('JSON parse failed, using raw content');
    }

    return {
      summary: content,
      hotspots: [],
      riskLevel: '中',
      trend: '',
      outlook: ''
    };
  } catch (err) {
    console.error('AI analysis failed:', err);
    return { summary: 'AI分析失败，请检查API配置', hotspots: [], riskLevel: '中', trend: '', outlook: '' };
  }
}