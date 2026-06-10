// AI Engine — MiMo API integration
import type { ConflictEvent, EconomicNews, AiAnalysis, StockRecommendation } from '../types';
import type { Config } from '../config';
import { analyzeGeopoliticalImpact, generateStockReport, calculatePortfolioRisk } from './stock-analysis';

export async function generateAnalysis(
  events: ConflictEvent[],
  config: Config,
  mode: 'summary' | 'stocks' | 'predict' | 'full' = 'full',
  economicNews: EconomicNews[] = []
): Promise<AiAnalysis> {
  if (!config.apiKey) {
    return getLocalAnalysis(events, mode, economicNews);
  }

  // 准备更详细的数据
  const eventText = events.slice(0, 50).map(e =>
    `[${e.date}] ${e.event_type} - ${e.country} (${e.admin1}): ${e.actor1}${e.actor2 ? ' vs ' + e.actor2 : ''}, 伤亡${e.fatalities}人. ${e.notes}`
  ).join('\n');

  const newsText = economicNews.slice(0, 50).map(n =>
    `[${n.date}] ${n.category} - ${n.source} - ${n.title}: ${n.summary}`
  ).join('\n');

  const prompts: Record<string, string> = {
    summary: `你是资深地缘政治分析师。基于以下冲突数据和经济新闻，生成详细的中文态势报告。

## 冲突数据（共${events.length}条）:
${eventText}

## 经济新闻（共${economicNews.length}条）:
${newsText}

请按以下格式输出详细报告(使用markdown格式):

## 全球态势概览
(用3-5句话总结当前全球地缘政治和经济形势)

## 冲突热点分析
(分析主要冲突地区，每个地区单独列出，说明原因和影响)

## 经济形势分析
(分析当前经济形势，包括主要经济体的表现)

## 风险评估
(评估当前全球风险等级，说明主要原因)

## 未来趋势展望
(预测未来1-4周的发展趋势)

## 需要关注的重点事件
(列出5-10个需要重点关注的事件或地区)`,

    stocks: `你是资深投资分析师。基于以下地缘政治冲突数据和经济新闻，进行全面的投资分析。

## 冲突数据（共${events.length}条）:
${eventText}

## 经济新闻（共${economicNews.length}条）:
${newsText}

请按以下格式输出详细的投资分析报告(使用markdown格式):

## 地缘政治对市场的影响
(分析冲突事件如何影响全球市场)

## 经济新闻解读
(解读重要经济新闻的含义和影响)

## 行业影响分析
(分析哪些行业会受益或受损)

## 投资机会
(列出5-10个投资机会，说明理由)

## 风险提示
(列出主要风险因素)

## 投资建议
(给出具体的投资建议，包括资产配置建议)`,

    predict: `你是地缘政治预测专家。基于以下冲突数据和经济新闻，预测未来发展趋势。

## 冲突数据（共${events.length}条）:
${eventText}

## 经济新闻（共${economicNews.length}条）:
${newsText}

请按以下格式输出详细的预测报告(使用markdown格式):

## 当前局势评估
(全面评估当前全球局势)

## 短期预测（1-2周）
(预测近期可能发生的重要事件)

## 中期预测（1-3月）
(预测中期发展趋势)

## 长期展望（3-12月）
(预测长期发展方向)

## 关键转折点
(分析可能改变局势的关键因素)

## 风险预警
(列出需要警惕的风险信号)

## 应对建议
(给出应对建议)`,

    full: `你是全球局势分析专家。基于以下全部数据，进行全面深入的综合分析。

## 冲突数据（共${events.length}条）:
${eventText}

## 经济新闻（共${economicNews.length}条）:
${newsText}

请按以下格式输出全面的综合分析报告(使用markdown格式，务必详细):

## 一、全球局势综述
(用5-8句话全面总结当前全球地缘政治、经济、安全形势)

## 二、地缘政治分析

### 2.1 主要冲突热点
(详细分析每个冲突热点，包括起因、现状、影响)

### 2.2 国际关系动态
(分析主要国家之间的关系变化)

### 2.3 地缘政治风险评估
(评估各地区风险等级)

## 三、经济形势分析

### 3.1 全球经济概览
(分析全球经济增长、通胀、就业等)

### 3.2 主要经济体表现
(分别分析美国、中国、欧洲、日本等主要经济体)

### 3.3 重要经济指标解读
(解读GDP、PMI、CPI等重要指标)

## 四、金融市场分析

### 4.1 股票市场
(分析全球股票市场走势)

### 4.2 债券市场
(分析债券市场和利率变化)

### 4.3 大宗商品
(分析石油、黄金等大宗商品)

### 4.4 外汇市场
(分析主要货币汇率)

## 五、行业影响分析

### 5.1 受益行业
(分析哪些行业可能受益)

### 5.2 受损行业
(分析哪些行业可能受损)

### 5.3 投资机会
(列出具体的投资机会)

## 六、风险预警

### 6.1 地缘政治风险
(列出地缘政治风险)

### 6.2 经济风险
(列出经济风险)

### 6.3 市场风险
(列出市场风险)

## 七、未来展望

### 7.1 短期展望（1-2周）
(预测近期发展)

### 7.2 中期展望（1-3月）
(预测中期发展)

### 7.3 长期展望（3-12月）
(预测长期发展)

## 八、投资建议

### 8.1 资产配置建议
(给出资产配置建议)

### 8.2 行业配置建议
(给出行业配置建议)

### 8.3 风险管理建议
(给出风险管理建议)

## 九、重点关注事件
(列出10-15个需要重点关注的事件)

## 十、总结
(总结全文要点)`,
  };

  try {
    const resp = await fetch(`${config.apiUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          { 
            role: 'system', 
            content: '你是全球局势分析专家，擅长地缘政治、经济、金融分析。请用中文输出详细、专业、深入的分析报告。报告要有数据支撑，分析要有逻辑性，建议要有可操作性。' 
          },
          { role: 'user', content: prompts[mode] },
        ],
        temperature: 0.5,
        max_tokens: 4000,
      }),
    });

    if (!resp.ok) throw new Error(`API error: ${resp.status}`);
    const data = await resp.json();
    const content = data.choices?.[0]?.message?.content || '';

    return {
      summary: content,
      hotspots: extractHotspots(content),
      riskLevel: extractRisk(content),
      trend: extractSection(content, '趋势'),
      outlook: extractSection(content, '展望'),
      stocks: mode === 'stocks' || mode === 'full' ? extractStocks(content) : undefined,
      economicImpact: extractSection(content, '经济'),
    };
  } catch (err) {
    console.error('AI error:', err);
    return getLocalAnalysis(events, mode, economicNews);
  }
}

function getLocalAnalysis(events: ConflictEvent[], mode: string, economicNews: EconomicNews[] = []): AiAnalysis {
  const byCountry: Record<string, number> = {};
  const byRegion: Record<string, number> = {};
  let total = 0;

  events.forEach(e => {
    byCountry[e.country] = (byCountry[e.country] || 0) + 1;
    byRegion[e.region] = (byRegion[e.region] || 0) + 1;
    total += e.fatalities;
  });

  const top = Object.entries(byCountry).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const risk = total > 100 ? '高' : total > 50 ? '中' : '低';

  // 生成详细报告
  let summary = `## 全球态势分析报告\n\n`;
  summary += `### 数据概览\n`;
  summary += `- 冲突事件总数：${events.length} 起\n`;
  summary += `- 涉及国家/地区：${Object.keys(byCountry).length} 个\n`;
  summary += `- 总伤亡人数：${total} 人\n`;
  summary += `- 经济新闻数量：${economicNews.length} 条\n\n`;
  
  summary += `### 冲突热点地区\n`;
  top.forEach(([country, count], i) => {
    summary += `${i + 1}. **${country}**：${count} 起事件\n`;
  });
  
  summary += `\n### 风险评估\n`;
  summary += `当前全球风险等级：**${risk}**\n`;
  summary += `- 高风险地区：${top.slice(0, 3).map(([c]) => c).join('、')}\n`;
  summary += `- 主要风险因素：地缘政治冲突、经济不确定性、能源价格波动\n`;
  
  if (economicNews.length > 0) {
    const positiveNews = economicNews.filter(n => n.impact === '正面').length;
    const negativeNews = economicNews.filter(n => n.impact === '负面').length;
    summary += `\n### 经济新闻分析\n`;
    summary += `- 正面新闻：${positiveNews} 条\n`;
    summary += `- 负面新闻：${negativeNews} 条\n`;
    summary += `- 市场情绪：${positiveNews > negativeNews ? '偏乐观' : negativeNews > positiveNews ? '偏悲观' : '中性'}\n`;
  }
  
  summary += `\n### 投资建议\n`;
  summary += `- 建议关注军工、能源、避险资产\n`;
  summary += `- 注意地缘政治风险对市场的冲击\n`;
  summary += `- 保持适度仓位，做好风险管理\n`;

  if (mode === 'stocks' || mode === 'full') {
    const stockRecommendations = analyzeGeopoliticalImpact(events, economicNews);
    return {
      summary,
      hotspots: top.map(([c]) => c),
      riskLevel: risk,
      trend: '冲突持续，市场波动加剧',
      outlook: '建议关注军工、能源板块，谨慎对待风险资产',
      stocks: stockRecommendations.length > 0 ? stockRecommendations : [
        { symbol: 'LMT', name: '洛克希德·马丁', action: 'BUY', confidence: 0.8, reason: '军工龙头，冲突升级受益', sector: '军工' },
        { symbol: 'RTX', name: '雷神技术', action: 'BUY', confidence: 0.75, reason: '导弹系统需求增加', sector: '军工' },
        { symbol: 'XOM', name: '埃克森美孚', action: 'BUY', confidence: 0.7, reason: '能源供应紧张推高油价', sector: '能源' },
        { symbol: 'GLD', name: '黄金ETF', action: 'BUY', confidence: 0.85, reason: '避险需求上升', sector: '贵金属' },
      ],
    };
  }

  return {
    summary,
    hotspots: top.map(([c]) => c),
    riskLevel: risk,
    trend: `${top[0]?.[0] || '热点地区'} 冲突可能持续`,
    outlook: '建议持续关注主要冲突区域的安全态势',
  };
}

function extractHotspots(text: string): string[] {
  const hotspots: string[] = [];
  const lines = text.split('\n');
  
  let inHotspotSection = false;
  for (const line of lines) {
    if (line.includes('热点') || line.includes('冲突地区') || line.includes('重点关注')) {
      inHotspotSection = true;
      continue;
    }
    if (inHotspotSection && line.startsWith('#')) {
      break;
    }
    if (inHotspotSection && (line.startsWith('-') || line.startsWith('*') || line.startsWith('1.') || line.startsWith('2.'))) {
      hotspots.push(line.replace(/^[-*\d.]\s*/, '').trim());
    }
  }
  
  return hotspots.length > 0 ? hotspots : ['数据不足'];
}

function extractRisk(text: string): '高' | '中' | '低' {
  if (text.includes('高风险') || text.includes('风险高') || text.includes('非常严峻')) return '高';
  if (text.includes('中风险') || text.includes('风险中') || text.includes('存在一定风险')) return '中';
  return '低';
}

function extractSection(text: string, keyword: string): string {
  const lines = text.split('\n');
  let capturing = false;
  let result = '';
  
  for (const line of lines) {
    if (line.includes(keyword)) {
      capturing = true;
      continue;
    }
    if (capturing && line.startsWith('#')) {
      break;
    }
    if (capturing) {
      result += line + '\n';
    }
  }
  
  return result.trim().slice(0, 500) || '持续观察中';
}

function extractStocks(text: string): StockRecommendation[] {
  const stocks: StockRecommendation[] = [];
  const lines = text.split('\n');
  
  for (const line of lines) {
    // 尝试提取股票信息
    const symbolMatch = line.match(/([A-Z]{2,5})/);
    if (symbolMatch) {
      const symbol = symbolMatch[1];
      const isBuy = line.includes('买入') || line.includes('BUY') || line.includes('推荐');
      const isSell = line.includes('卖出') || line.includes('SELL');
      
      stocks.push({
        symbol,
        name: getStockName(symbol),
        action: isBuy ? 'BUY' : isSell ? 'SELL' : 'HOLD',
        confidence: 0.7,
        reason: line.replace(/^[*-]\s*/, '').trim(),
        sector: getStockSector(symbol),
      });
    }
  }
  
  return stocks.length > 0 ? stocks : [
    { symbol: 'LMT', name: '洛克希德·马丁', action: 'BUY', confidence: 0.8, reason: '军工龙头，冲突升级受益', sector: '军工' },
    { symbol: 'GLD', name: '黄金ETF', action: 'BUY', confidence: 0.85, reason: '避险需求上升', sector: '贵金属' },
  ];
}

function getStockName(symbol: string): string {
  const names: Record<string, string> = {
    'LMT': '洛克希德·马丁', 'RTX': '雷神技术', 'NOC': '诺斯罗普·格鲁曼',
    'XOM': '埃克森美孚', 'CVX': '雪佛龙', 'GLD': '黄金ETF',
    'AAPL': '苹果公司', 'MSFT': '微软公司', 'GOOGL': '谷歌母公司',
    'AMZN': '亚马逊', 'TSLA': '特斯拉', 'NVDA': '英伟达',
  };
  return names[symbol] || symbol;
}

function getStockSector(symbol: string): string {
  const sectors: Record<string, string> = {
    'LMT': '军工', 'RTX': '军工', 'NOC': '军工',
    'XOM': '能源', 'CVX': '能源', 'GLD': '贵金属',
    'AAPL': '科技', 'MSFT': '科技', 'GOOGL': '科技',
    'AMZN': '消费', 'TSLA': '汽车', 'NVDA': '半导体',
  };
  return sectors[symbol] || '其他';
}