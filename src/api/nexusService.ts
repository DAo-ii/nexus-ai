import type { ConflictEvent, EconomicNews, StockRecommendation, AiAnalysis } from '../types';
import { nexusStore, type MarketData, type MarketIndex } from '../store/useNexusStore';
import { loadConfig } from '../config';

const LOCAL_API_BASE = 'http://localhost:3001/api';

// ============ 中文翻译函数 ============
function translateToChinese(text: string): string {
  if (!text) return '';

  // 检测是否已经是中文
  if (/[\u4e00-\u9fa5]/.test(text)) return text;

  // 常见英文关键词翻译映射
  const translations: Record<string, string> = {
    'conflict': '冲突', 'war': '战争', 'battle': '战斗', 'attack': '袭击',
    'explosion': '爆炸', 'military': '军事', 'protest': '抗议', 'riot': '骚乱',
    'killed': '死亡', 'wounded': '受伤', 'fatalities': '伤亡', 'casualties': '伤亡',
    'Ukraine': '乌克兰', 'Russia': '俄罗斯', 'Israel': '以色列', 'Palestine': '巴勒斯坦',
    'China': '中国', 'United States': '美国', 'Japan': '日本', 'Korea': '韩国',
    'economy': '经济', 'inflation': '通胀', 'GDP': '国内生产总值', 'stock': '股票',
    'oil': '石油', 'gold': '黄金', 'trade': '贸易', 'tariff': '关税',
    'central bank': '央行', 'interest rate': '利率', 'policy': '政策',
    'technology': '科技', 'AI': '人工智能', 'semiconductor': '半导体',
    'crisis': '危机', 'sanctions': '制裁', 'diplomacy': '外交',
    'BREAKING': '突发', 'UPDATE': '最新', 'ANALYSIS': '分析',
  };

  let result = text;
  for (const [en, zh] of Object.entries(translations)) {
    result = result.replace(new RegExp(en, 'gi'), zh);
  }

  return result;
}

function translateNewsCategory(category: string): string {
  const map: Record<string, string> = {
    'politics': '政治', 'Politics': '政治', 'POLITICS': '政治',
    'economy': '经济', 'Economy': '经济', 'ECONOMY': '经济',
    'finance': '金融', 'Finance': '金融', 'FINANCE': '金融',
    'trade': '贸易', 'Trade': '贸易', 'TRADE': '贸易',
    'energy': '能源', 'Energy': '能源', 'ENERGY': '能源',
    'technology': '科技', 'Technology': '科技', 'TECHNOLOGY': '科技',
    'military': '军事', 'Military': '军事', 'MILITARY': '军事',
    'world': '国际', 'World': '国际', 'WORLD': '国际',
    'business': '财经', 'Business': '财经', 'BUSINESS': '财经',
  };
  return map[category] || category;
}

function translateImpact(impact: string): '正面' | '负面' | '中性' {
  const lower = impact.toLowerCase();
  if (lower.includes('positive') || lower.includes('good') || lower.includes('rise') || lower.includes('gain')) return '正面';
  if (lower.includes('negative') || lower.includes('bad') || lower.includes('fall') || lower.includes('drop')) return '负面';
  return '中性';
}

// ============ 冲突数据拉取 ============
export async function fetchConflictData(): Promise<ConflictEvent[]> {
  try {
    const resp = await fetch(`${LOCAL_API_BASE}/conflict`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const events = data.events || [];

    // 强制中文翻译
    return events.map((e: any) => ({
      ...e,
      event_type: translateToChinese(e.event_type || ''),
      sub_event_type: translateToChinese(e.sub_event_type || ''),
      country: translateToChinese(e.country || ''),
      location: translateToChinese(e.location || ''),
      notes: translateToChinese(e.notes || ''),
      region: translateToChinese(e.region || ''),
    }));
  } catch (e) {
    console.warn('Failed to fetch conflict data:', e);
    return [];
  }
}

// ============ 新闻数据拉取 ============
export async function fetchNewsData(): Promise<EconomicNews[]> {
  try {
    const resp = await fetch(`${LOCAL_API_BASE}/news`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    const news = data.news || [];

    // 强制中文翻译
    return news.map((n: any) => ({
      ...n,
      title: translateToChinese(n.title || ''),
      summary: translateToChinese(n.summary || ''),
      category: translateNewsCategory(n.category || ''),
      impact: translateImpact(n.impact || ''),
      source: translateToChinese(n.source || ''),
    }));
  } catch (e) {
    console.warn('Failed to fetch news data:', e);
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
    console.warn('Failed to fetch market data:', e);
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