// Stock analysis service - Enhanced version
import type { ConflictEvent, EconomicNews, StockRecommendation, StockData } from '../types';

// 股票数据库
const STOCK_DATABASE: Record<string, { name: string; sector: string; description: string }> = {
  // 军工
  'LMT': { name: '洛克希德·马丁', sector: '军工', description: '全球最大军工企业，F-35战斗机制造商' },
  'RTX': { name: '雷神技术', sector: '军工', description: '导弹系统和航空发动机制造商' },
  'NOC': { name: '诺斯罗普·格鲁曼', sector: '军工', description: 'B-21轰炸机和太空系统制造商' },
  'GD': { name: '通用动力', sector: '军工', description: '坦克和潜艇制造商' },
  'BA': { name: '波音', sector: '军工', description: '军用和民用飞机制造商' },
  
  // 能源
  'XOM': { name: '埃克森美孚', sector: '能源', description: '全球最大石油公司之一' },
  'CVX': { name: '雪佛龙', sector: '能源', description: '美国第二大石油公司' },
  'COP': { name: '康菲石油', sector: '能源', description: '全球最大独立勘探生产公司' },
  'SLB': { name: '斯伦贝谢', sector: '能源', description: '全球最大油田服务公司' },
  'HAL': { name: '哈里伯顿', sector: '能源', description: '油田服务巨头' },
  
  // 贵金属
  'GLD': { name: '黄金ETF', sector: '贵金属', description: '追踪黄金价格的ETF' },
  'SLV': { name: '白银ETF', sector: '贵金属', description: '追踪白银价格的ETF' },
  'GOLD': { name: '巴里克黄金', sector: '贵金属', description: '全球最大金矿公司之一' },
  'NEM': { name: '纽蒙特矿业', sector: '贵金属', description: '全球最大金矿公司' },
  
  // 科技
  'AAPL': { name: '苹果公司', sector: '科技', description: 'iPhone和Mac制造商' },
  'MSFT': { name: '微软公司', sector: '科技', description: 'Windows和Azure云服务' },
  'GOOGL': { name: '谷歌母公司', sector: '科技', description: '搜索引擎和云计算巨头' },
  'AMZN': { name: '亚马逊', sector: '科技', description: '电商和云计算巨头' },
  'META': { name: 'Meta平台', sector: '科技', description: 'Facebook和Instagram母公司' },
  'NVDA': { name: '英伟达', sector: '半导体', description: 'AI芯片领导者' },
  'AMD': { name: 'AMD', sector: '半导体', description: 'CPU和GPU制造商' },
  'INTC': { name: '英特尔', sector: '半导体', description: '全球最大芯片制造商之一' },
  'TSM': { name: '台积电', sector: '半导体', description: '全球最大芯片代工厂' },
  'AVGO': { name: '博通', sector: '半导体', description: '网络芯片巨头' },
  
  // 电动车
  'TSLA': { name: '特斯拉', sector: '电动车', description: '电动汽车领导者' },
  'NIO': { name: '蔚来汽车', sector: '电动车', description: '中国高端电动车品牌' },
  'LI': { name: '理想汽车', sector: '电动车', description: '中国增程式电动车品牌' },
  'XPEV': { name: '小鹏汽车', sector: '电动车', description: '中国智能电动车品牌' },
  
  // 金融
  'JPM': { name: '摩根大通', sector: '金融', description: '美国最大银行' },
  'BAC': { name: '美国银行', sector: '金融', description: '美国第二大银行' },
  'GS': { name: '高盛集团', sector: '金融', description: '全球顶级投行' },
  'MS': { name: '摩根士丹利', sector: '金融', description: '全球顶级投行' },
  'V': { name: '维萨公司', sector: '金融', description: '全球最大支付网络' },
  'MA': { name: '万事达卡', sector: '金融', description: '全球第二大支付网络' },
  
  // 医疗
  'JNJ': { name: '强生公司', sector: '医疗', description: '全球最大医疗保健公司' },
  'PFE': { name: '辉瑞制药', sector: '医疗', description: '全球最大制药公司之一' },
  'UNH': { name: '联合健康集团', sector: '医疗', description: '美国最大医疗保险公司' },
  'LLY': { name: '礼来公司', sector: '医疗', description: '糖尿病药物巨头' },
  'ABBV': { name: '艾伯维公司', sector: '医疗', description: '免疫学药物领导者' },
  
  // 消费
  'WMT': { name: '沃尔玛', sector: '零售', description: '全球最大零售商' },
  'COST': { name: '好市多', sector: '零售', description: '会员制仓储零售商' },
  'PG': { name: '宝洁公司', sector: '消费', description: '日用消费品巨头' },
  'KO': { name: '可口可乐', sector: '消费', description: '全球最大饮料公司' },
  'PEP': { name: '百事公司', sector: '消费', description: '饮料和零食巨头' },
  'MCD': { name: '麦当劳', sector: '消费', description: '全球最大快餐连锁' },
  'NKE': { name: '耐克公司', sector: '消费', description: '全球最大运动品牌' },
  
  // 中概股
  'BABA': { name: '阿里巴巴', sector: '电商', description: '中国电商和云计算巨头' },
  'JD': { name: '京东', sector: '电商', description: '中国第二大电商' },
  'PDD': { name: '拼多多', sector: '电商', description: '中国社交电商领导者' },
  'BIDU': { name: '百度', sector: '科技', description: '中国搜索引擎和AI巨头' },
  'NTES': { name: '网易', sector: '游戏', description: '中国游戏和音乐巨头' },
  'TME': { name: '腾讯音乐', sector: '娱乐', description: '中国在线音乐平台' },
  'BILI': { name: '哔哩哔哩', sector: '视频', description: '中国年轻人视频社区' },
  
  // 网络安全
  'CRWD': { name: 'CrowdStrike', sector: '网络安全', description: '云端安全领导者' },
  'PANW': { name: 'Palo Alto Networks', sector: '网络安全', description: '网络安全巨头' },
  'ZS': { name: 'Zscaler', sector: '网络安全', description: '云安全平台' },
  
  // 云计算
  'NOW': { name: 'ServiceNow', sector: '云计算', description: '企业服务管理平台' },
  'CRM': { name: 'Salesforce', sector: '云计算', description: 'CRM领导者' },
  'SNOW': { name: 'Snowflake', sector: '云计算', description: '数据仓库平台' },
  
  // AI相关
  'PLTR': { name: 'Palantir', sector: 'AI', description: '大数据分析平台' },
  'AI': { name: 'C3.ai', sector: 'AI', description: '企业AI软件平台' },
  'SOUN': { name: 'SoundHound AI', sector: 'AI', description: '语音AI平台' },
};

// Analyze impact of geopolitical events on stocks
export function analyzeGeopoliticalImpact(
  events: ConflictEvent[],
  news: EconomicNews[]
): StockRecommendation[] {
  const recommendations: StockRecommendation[] = [];
  
  // 1. 分析冲突事件影响
  const conflictImpact = analyzeConflictImpact(events);
  recommendations.push(...conflictImpact);
  
  // 2. 分析经济新闻影响
  const newsImpact = analyzeNewsImpact(news);
  recommendations.push(...newsImpact);
  
  // 3. 分析地区风险
  const regionImpact = analyzeRegionRisk(events);
  recommendations.push(...regionImpact);
  
  // 4. 分析行业趋势
  const sectorImpact = analyzeSectorTrends(news);
  recommendations.push(...sectorImpact);
  
  // 去重并排序
  return recommendations
    .filter((item, index, self) => 
      index === self.findIndex(t => t.symbol === item.symbol)
    )
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 15);
}

// 分析冲突事件影响
function analyzeConflictImpact(events: ConflictEvent[]): StockRecommendation[] {
  const recommendations: StockRecommendation[] = [];
  
  // 统计地区事件
  const regionCounts: Record<string, number> = {};
  const regionFatalities: Record<string, number> = {};
  
  events.forEach(event => {
    regionCounts[event.region] = (regionCounts[event.region] || 0) + 1;
    regionFatalities[event.region] = (regionFatalities[event.region] || 0) + event.fatalities;
  });
  
  // 高风险地区
  const highRiskRegions = Object.entries(regionCounts)
    .filter(([_, count]) => count > 5)
    .map(([region]) => region);
  
  const totalFatalities = events.reduce((sum, event) => sum + event.fatalities, 0);
  
  // 中东冲突影响能源
  if (highRiskRegions.includes('中东') || regionFatalities['中东'] > 50) {
    recommendations.push({
      symbol: 'XOM',
      name: '埃克森美孚',
      action: 'BUY',
      confidence: 0.85,
      reason: '中东地缘政治紧张推高油价，能源公司将受益',
      sector: '能源',
    });
    
    recommendations.push({
      symbol: 'CVX',
      name: '雪佛龙',
      action: 'BUY',
      confidence: 0.8,
      reason: '油价上涨将提升能源公司盈利能力',
      sector: '能源',
    });
    
    recommendations.push({
      symbol: 'SLB',
      name: '斯伦贝谢',
      action: 'BUY',
      confidence: 0.75,
      reason: '油价上涨将增加油田服务需求',
      sector: '能源',
    });
  }
  
  // 军事冲突影响军工
  if (totalFatalities > 100) {
    recommendations.push({
      symbol: 'LMT',
      name: '洛克希德·马丁',
      action: 'BUY',
      confidence: 0.9,
      reason: '全球冲突升级将增加国防开支，军工企业受益',
      sector: '军工',
    });
    
    recommendations.push({
      symbol: 'RTX',
      name: '雷神技术',
      action: 'BUY',
      confidence: 0.85,
      reason: '导弹系统需求增加',
      sector: '军工',
    });
    
    recommendations.push({
      symbol: 'NOC',
      name: '诺斯罗普·格鲁曼',
      action: 'BUY',
      confidence: 0.8,
      reason: '国防合同增加将推动业绩增长',
      sector: '军工',
    });
    
    recommendations.push({
      symbol: 'GD',
      name: '通用动力',
      action: 'BUY',
      confidence: 0.75,
      reason: '装甲车和潜艇需求增加',
      sector: '军工',
    });
  }
  
  // 不确定性增加避险需求
  if (events.length > 30 || totalFatalities > 200) {
    recommendations.push({
      symbol: 'GLD',
      name: '黄金ETF',
      action: 'BUY',
      confidence: 0.9,
      reason: '地缘政治不确定性增加，避险资产需求上升',
      sector: '贵金属',
    });
    
    recommendations.push({
      symbol: 'GOLD',
      name: '巴里克黄金',
      action: 'BUY',
      confidence: 0.75,
      reason: '金价上涨将提升黄金开采公司利润',
      sector: '贵金属',
    });
  }
  
  return recommendations;
}

// 分析经济新闻影响
function analyzeNewsImpact(news: EconomicNews[]): StockRecommendation[] {
  const recommendations: StockRecommendation[] = [];
  
  // 统计新闻类别
  const categoryCounts: Record<string, number> = {};
  const positiveNews = news.filter(n => n.impact === '正面');
  const negativeNews = news.filter(n => n.impact === '负面');
  
  news.forEach(n => {
    categoryCounts[n.category] = (categoryCounts[n.category] || 0) + 1;
  });
  
  // 科技新闻影响
  if (categoryCounts['科技'] > 5) {
    const aiNews = news.filter(n => 
      n.title.includes('AI') || n.title.includes('人工智能') || 
      n.title.includes('芯片') || n.title.includes('半导体')
    );
    
    if (aiNews.length > 3) {
      recommendations.push({
        symbol: 'NVDA',
        name: '英伟达',
        action: 'BUY',
        confidence: 0.85,
        reason: 'AI芯片需求持续增长，英伟达是领导者',
        sector: '半导体',
      });
      
      recommendations.push({
        symbol: 'AMD',
        name: 'AMD',
        action: 'BUY',
        confidence: 0.75,
        reason: 'AI芯片市场竞争加剧，AMD有机会',
        sector: '半导体',
      });
      
      recommendations.push({
        symbol: 'TSM',
        name: '台积电',
        action: 'BUY',
        confidence: 0.8,
        reason: 'AI芯片代工需求增加',
        sector: '半导体',
      });
    }
  }
  
  // 金融新闻影响
  if (categoryCounts['金融'] > 5) {
    const rateNews = news.filter(n => 
      n.title.includes('利率') || n.title.includes('央行') || 
      n.title.includes('美联储') || n.title.includes('降息')
    );
    
    if (rateNews.length > 3) {
      recommendations.push({
        symbol: 'JPM',
        name: '摩根大通',
        action: 'BUY',
        confidence: 0.7,
        reason: '利率变化将影响银行净息差',
        sector: '金融',
      });
    }
  }
  
  // 贸易新闻影响
  if (categoryCounts['贸易'] > 3) {
    const chinaTradeNews = news.filter(n => 
      n.title.includes('中国') && (n.title.includes('贸易') || n.title.includes('关税'))
    );
    
    if (chinaTradeNews.length > 2) {
      // 贸易紧张可能影响中概股
      recommendations.push({
        symbol: 'BABA',
        name: '阿里巴巴',
        action: 'HOLD',
        confidence: 0.6,
        reason: '贸易紧张可能影响中概股表现',
        sector: '电商',
      });
    }
  }
  
  // 能源新闻影响
  if (categoryCounts['能源'] > 3) {
    const oilNews = news.filter(n => 
      n.title.includes('石油') || n.title.includes('油价') || 
      n.title.includes('原油') || n.title.includes('OPEC')
    );
    
    if (oilNews.length > 2) {
      recommendations.push({
        symbol: 'XOM',
        name: '埃克森美孚',
        action: 'BUY',
        confidence: 0.75,
        reason: '能源市场动态将影响石油公司',
        sector: '能源',
      });
    }
  }
  
  return recommendations;
}

// 分析地区风险
function analyzeRegionRisk(events: ConflictEvent[]): StockRecommendation[] {
  const recommendations: StockRecommendation[] = [];
  
  // 分析台湾海峡风险
  const taiwanEvents = events.filter(e => 
    e.country === '台湾' || e.country === 'Taiwan' ||
    e.notes?.includes('台湾') || e.notes?.includes('Taiwan')
  );
  
  if (taiwanEvents.length > 0) {
    recommendations.push({
      symbol: 'TSM',
      name: '台积电',
      action: 'SELL',
      confidence: 0.6,
      reason: '台湾海峡紧张可能影响台积电运营',
      sector: '半导体',
    });
    
    recommendations.push({
      symbol: 'INTC',
      name: '英特尔',
      action: 'BUY',
      confidence: 0.5,
      reason: '供应链转移可能使英特尔受益',
      sector: '半导体',
    });
  }
  
  // 分析乌克兰风险
  const ukraineEvents = events.filter(e => 
    e.country === '乌克兰' || e.country === 'Ukraine'
  );
  
  if (ukraineEvents.length > 5) {
    recommendations.push({
      symbol: 'LMT',
      name: '洛克希德·马丁',
      action: 'BUY',
      confidence: 0.8,
      reason: '乌克兰冲突持续，军工企业受益',
      sector: '军工',
    });
  }
  
  return recommendations;
}

// 分析行业趋势
function analyzeSectorTrends(news: EconomicNews[]): StockRecommendation[] {
  const recommendations: StockRecommendation[] = [];
  
  // 电动车趋势
  const evNews = news.filter(n => 
    n.title.includes('电动车') || n.title.includes('新能源') || 
    n.title.includes('特斯拉') || n.title.includes('比亚迪')
  );
  
  if (evNews.length > 3) {
    recommendations.push({
      symbol: 'TSLA',
      name: '特斯拉',
      action: 'BUY',
      confidence: 0.7,
      reason: '电动车市场持续增长',
      sector: '电动车',
    });
  }
  
  // AI趋势
  const aiNews = news.filter(n => 
    n.title.includes('AI') || n.title.includes('人工智能') || 
    n.title.includes('大模型') || n.title.includes('ChatGPT')
  );
  
  if (aiNews.length > 5) {
    recommendations.push({
      symbol: 'NVDA',
      name: '英伟达',
      action: 'BUY',
      confidence: 0.85,
      reason: 'AI热潮推动芯片需求',
      sector: '半导体',
    });
    
    recommendations.push({
      symbol: 'MSFT',
      name: '微软',
      action: 'BUY',
      confidence: 0.75,
      reason: 'AI投资将提升微软云服务收入',
      sector: '科技',
    });
    
    recommendations.push({
      symbol: 'GOOGL',
      name: '谷歌母公司',
      action: 'BUY',
      confidence: 0.7,
      reason: 'AI技术领先，搜索和云业务受益',
      sector: '科技',
    });
  }
  
  // 网络安全趋势
  const cyberNews = news.filter(n => 
    n.title.includes('网络安全') || n.title.includes('黑客') || 
    n.title.includes('数据泄露') || n.title.includes('网络攻击')
  );
  
  if (cyberNews.length > 2) {
    recommendations.push({
      symbol: 'CRWD',
      name: 'CrowdStrike',
      action: 'BUY',
      confidence: 0.7,
      reason: '网络安全威胁增加，安全支出将增长',
      sector: '网络安全',
    });
    
    recommendations.push({
      symbol: 'PANW',
      name: 'Palo Alto Networks',
      action: 'BUY',
      confidence: 0.65,
      reason: '企业网络安全需求持续增长',
      sector: '网络安全',
    });
  }
  
  return recommendations;
}

// Generate stock analysis report
export function generateStockReport(
  recommendations: StockRecommendation[],
  events: ConflictEvent[],
  news: EconomicNews[]
): string {
  let report = '## 投资分析报告\n\n';
  
  // 执行摘要
  report += '### 执行摘要\n';
  report += `基于 ${events.length} 个地缘政治事件和 ${news.length} 条经济新闻的分析，`;
  report += `当前市场面临 ${events.length > 30 ? '较高' : events.length > 15 ? '中等' : '较低'} 的地缘政治风险。\n\n`;
  
  // 地缘政治风险评估
  report += '### 地缘政治风险评估\n';
  const regionCounts: Record<string, number> = {};
  events.forEach(e => {
    regionCounts[e.region] = (regionCounts[e.region] || 0) + 1;
  });
  
  const topRegions = Object.entries(regionCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  
  topRegions.forEach(([region, count]) => {
    report += `- **${region}**：${count} 起事件\n`;
  });
  report += '\n';
  
  // 行业影响分析
  report += '### 行业影响分析\n';
  const sectorGroups: Record<string, StockRecommendation[]> = {};
  recommendations.forEach(rec => {
    if (!sectorGroups[rec.sector]) {
      sectorGroups[rec.sector] = [];
    }
    sectorGroups[rec.sector].push(rec);
  });
  
  Object.entries(sectorGroups).forEach(([sector, recs]) => {
    const buyCount = recs.filter(r => r.action === 'BUY').length;
    const sellCount = recs.filter(r => r.action === 'SELL').length;
    const holdCount = recs.filter(r => r.action === 'HOLD').length;
    
    report += `**${sector}**：`;
    if (buyCount > sellCount) {
      report += '看涨';
    } else if (sellCount > buyCount) {
      report += '看跌';
    } else {
      report += '中性';
    }
    report += ` (买入: ${buyCount}, 卖出: ${sellCount}, 持有: ${holdCount})\n`;
  });
  report += '\n';
  
  // 重点推荐
  report += '### 重点推荐\n';
  const buyRecommendations = recommendations.filter(r => r.action === 'BUY').slice(0, 5);
  buyRecommendations.forEach(rec => {
    report += `- **${rec.symbol}** (${rec.name})：${rec.reason}\n`;
  });
  report += '\n';
  
  // 风险提示
  report += '### 风险提示\n';
  const highRiskEvents = events.filter(e => e.fatalities > 20);
  if (highRiskEvents.length > 0) {
    report += `- 高风险事件：${highRiskEvents.length} 个\n`;
    report += '- 建议增加避险资产配置\n';
  }
  
  const negativeNews = news.filter(n => n.impact === '负面');
  if (negativeNews.length > news.length / 2) {
    report += '- 负面新闻占比较高，市场情绪可能承压\n';
  }
  report += '\n';
  
  // 投资建议
  report += '### 投资建议\n';
  if (events.length > 30) {
    report += '1. 增加防御性资产配置（黄金、国债）\n';
    report += '2. 关注军工和能源板块\n';
    report += '3. 减少对出口依赖型企业的投资\n';
    report += '4. 保持适度仓位，做好风险管理\n';
  } else if (events.length > 15) {
    report += '1. 保持均衡资产配置\n';
    report += '2. 关注受益于地缘政治变化的行业\n';
    report += '3. 适当增加黄金等避险资产\n';
    report += '4. 关注科技和AI板块的长期机会\n';
  } else {
    report += '1. 可适当增加风险资产配置\n';
    report += '2. 关注经济复苏受益板块\n';
    report += '3. 保持适度流动性\n';
    report += '4. 关注科技创新带来的投资机会\n';
  }
  
  return report;
}

// Calculate portfolio risk score
export function calculatePortfolioRisk(
  recommendations: StockRecommendation[],
  events: ConflictEvent[]
): number {
  let riskScore = 0;
  
  // 基础风险来自地缘政治事件
  const totalFatalities = events.reduce((sum, event) => sum + event.fatalities, 0);
  riskScore += Math.min(30, totalFatalities / 10);
  
  // 事件数量风险
  riskScore += Math.min(20, events.length / 5);
  
  // 推荐风险
  const sellCount = recommendations.filter(r => r.action === 'SELL').length;
  const buyCount = recommendations.filter(r => r.action === 'BUY').length;
  
  if (sellCount > buyCount) {
    riskScore += 15;
  }
  
  // 高风险地区事件
  const highRiskRegions = ['中东', '欧洲', '亚洲'];
  highRiskRegions.forEach(region => {
    const regionEvents = events.filter(e => e.region === region);
    if (regionEvents.length > 10) {
      riskScore += 10;
    }
  });
  
  return Math.min(100, Math.max(0, riskScore));
}