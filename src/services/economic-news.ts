// Economic news service - fetches economic and political news from multiple sources
import type { EconomicNews } from '../types';

// GDELT API for news
const GDELT_API = 'https://api.gdeltproject.org/api/v2/doc/doc';

// NewsAPI (free tier)
const NEWS_API = 'https://newsapi.org/v2';

// GNews API
const GNEWS_API = 'https://gnews.io/api/v4';

// 国外权威媒体源列表
const INTERNATIONAL_SOURCES = [
  { name: '路透社', nameEn: 'Reuters', domain: 'reuters.com', region: '国际' },
  { name: '彭博社', nameEn: 'Bloomberg', domain: 'bloomberg.com', region: '金融' },
  { name: '华尔街日报', nameEn: 'Wall Street Journal', domain: 'wsj.com', region: '金融' },
  { name: '金融时报', nameEn: 'Financial Times', domain: 'ft.com', region: '金融' },
  { name: '纽约时报', nameEn: 'New York Times', domain: 'nytimes.com', region: '美国' },
  { name: '华盛顿邮报', nameEn: 'Washington Post', domain: 'washingtonpost.com', region: '美国' },
  { name: '英国广播公司', nameEn: 'BBC', domain: 'bbc.com', region: '英国' },
  { name: '美国有线电视新闻网', nameEn: 'CNN', domain: 'cnn.com', region: '美国' },
  { name: '美联社', nameEn: 'Associated Press', domain: 'apnews.com', region: '国际' },
  { name: '法新社', nameEn: 'AFP', domain: 'afp.com', region: '国际' },
  { name: '德国之声', nameEn: 'Deutsche Welle', domain: 'dw.com', region: '欧洲' },
  { name: '日本经济新闻', nameEn: 'Nikkei', domain: 'nikkei.com', region: '亚洲' },
  { name: '韩国时报', nameEn: 'Korea Times', domain: 'koreatimes.co.kr', region: '亚洲' },
  { name: '海峡时报', nameEn: 'Straits Times', domain: 'straitstimes.com', region: '亚洲' },
  { name: '澳大利亚金融评论', nameEn: 'Australian Financial Review', domain: 'afr.com', region: '大洋洲' },
  { name: '半岛电视台', nameEn: 'Al Jazeera', domain: 'aljazeera.com', region: '中东' },
  { name: '印度时报', nameEn: 'Times of India', domain: 'timesofindia.com', region: '亚洲' },
  { name: '巴西环球报', nameEn: 'O Globo', domain: 'oglobo.com.br', region: '美洲' },
];

// 国内媒体源列表
const DOMESTIC_SOURCES = [
  { name: '新华社', domain: 'xinhuanet.com', region: '中国' },
  { name: '人民日报', domain: 'people.com.cn', region: '中国' },
  { name: '中国日报', domain: 'chinadaily.com.cn', region: '中国' },
  { name: '环球时报', domain: 'globaltimes.cn', region: '中国' },
  { name: '财新网', domain: 'caixin.com', region: '中国' },
  { name: '第一财经', domain: 'yicai.com', region: '中国' },
  { name: '经济观察报', domain: 'eeo.com.cn', region: '中国' },
  { name: '21世纪经济报道', domain: '21jingji.com', region: '中国' },
  { name: '央视新闻', domain: 'cctv.com', region: '中国' },
  { name: '中国新闻网', domain: 'chinanews.com', region: '中国' },
];

// Fetch economic news from multiple sources
export async function fetchEconomicNews(): Promise<EconomicNews[]> {
  const news: EconomicNews[] = [];
  
  // 并行请求多个数据源
  const promises = [
    fetchFromGDELT().catch(e => { console.warn('GDELT fetch failed:', e); return []; }),
    fetchFromNewsAPI().catch(e => { console.warn('NewsAPI fetch failed:', e); return []; }),
    fetchFromGNews().catch(e => { console.warn('GNews fetch failed:', e); return []; }),
  ];
  
  const results = await Promise.all(promises);
  results.forEach(result => news.push(...result));
  
  // If no news fetched, use demo data
  if (news.length === 0) {
    return getDemoEconomicNews();
  }
  
  // Sort by date (newest first) and remove duplicates
  return news
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .filter((item, index, self) => 
      index === self.findIndex(t => t.title === item.title)
    )
    .slice(0, 150);
}

// Fetch from GDELT with more queries
async function fetchFromGDELT(): Promise<EconomicNews[]> {
  const queries = [
    // 经济类
    'economy OR economic OR GDP OR inflation OR 贸易 OR 关税 OR 经济',
    'trade OR tariff OR import OR export OR 经济 OR 增长 OR 贸易',
    'stock market OR wall street OR investing OR 股市 OR 投资 OR 股票',
    'central bank OR interest rate OR monetary policy OR 央行 OR 利率 OR 货币',
    'oil price OR energy OR crude oil OR 能源 OR 石油 OR 天然气',
    'unemployment OR jobs OR employment OR 失业 OR 就业 OR 劳动力',
    'consumer spending OR retail sales OR 消费 OR 零售',
    'manufacturing OR industrial production OR 制造业 OR 工业',
    'supply chain OR logistics OR 供应链 OR 物流',
    'GDP growth OR economic outlook OR 经济增长 OR 经济前景',
    // 政治类
    'geopolitics OR political crisis OR sanctions OR 地缘政治 OR 制裁 OR 政治',
    'election OR government OR policy OR 选举 OR 政府 OR 政策',
    'summit OR diplomacy OR treaty OR 峰会 OR 外交 OR 条约',
    'parliament OR congress OR legislation OR 议会 OR 国会 OR 立法',
    'president OR prime minister OR 总统 OR 总理 OR 首相',
    'protest OR demonstration OR 抗议 OR 示威 OR 游行',
    'corruption OR scandal OR 腐败 OR 丑闻',
    // 地区类
    'China economy OR Chinese market OR 中国经济 OR 中国贸易',
    'US economy OR American market OR 美国经济 OR 美联储',
    'European economy OR EU market OR 欧洲经济 OR 欧盟',
    'Japan economy OR Japanese market OR 日本经济 OR 日本央行',
    'India economy OR Indian market OR 印度经济',
    'Middle East oil OR OPEC OR 中东石油 OR 欧佩克',
    'Russia economy OR Russian market OR 俄罗斯经济',
    'Brazil economy OR Latin America OR 巴西经济 OR 拉美',
    'Africa economy OR African development OR 非洲经济',
    'ASEAN OR Southeast Asia OR 东盟 OR 东南亚',
    'Korea economy OR Korean market OR 韩国经济',
    'UK economy OR British market OR 英国经济',
    'German economy OR German market OR 德国经济',
    // 科技类（增加）
    'semiconductor OR chip OR 半导体 OR 芯片 OR 集成电路',
    'artificial intelligence OR AI OR 人工智能 OR 机器学习 OR 深度学习',
    'electric vehicle OR EV OR 新能源 OR 电动汽车 OR 特斯拉',
    'cryptocurrency OR bitcoin OR blockchain OR 加密货币 OR 比特币 OR 区块链',
    'real estate OR housing OR property OR 房地产 OR 房价 OR 住房',
    '5G OR telecommunications OR 5G OR 电信 OR 通信',
    'cloud computing OR data center OR 云计算 OR 数据中心',
    'quantum computing OR 量子计算',
    'robotics OR automation OR 机器人 OR 自动化',
    'biotech OR pharmaceutical OR 生物科技 OR 制药 OR 医药',
    'space OR satellite OR aerospace OR 航天 OR 卫星 OR 航空',
    'cybersecurity OR hacking OR 网络安全 OR 黑客',
    'social media OR metaverse OR 社交媒体 OR 元宇宙',
    'renewable energy OR solar OR wind OR 可再生能源 OR 太阳能 OR 风能',
    'nuclear energy OR 核能 OR 核电',
    'startup OR venture capital OR 创业 OR 风险投资',
    'IPO OR initial public offering OR 首次公开募股 OR 上市',
    'tech layoffs OR tech hiring OR 科技裁员 OR 科技招聘',
    'Apple OR Google OR Microsoft OR Amazon OR Meta OR 苹果 OR 谷歌 OR 微软',
    'NVIDIA OR AMD OR Intel OR 英伟达 OR 英特尔',
    'Tesla OR BYD OR 特斯拉 OR 比亚迪',
    'Samsung OR TSMC OR 三星 OR 台积电',
    'ChatGPT OR OpenAI OR 大模型 OR 生成式AI',
    'autonomous driving OR self-driving OR 自动驾驶 OR 无人驾驶',
    'Internet of Things OR IoT OR 物联网',
    'digital currency OR digital yuan OR 数字货币 OR 数字人民币',
    'e-commerce OR online retail OR 电子商务 OR 网上零售',
    'gaming OR esports OR 游戏 OR 电子竞技',
    'streaming OR video platform OR 流媒体 OR 视频平台',
    'electric battery OR battery technology OR 电池 OR 电池技术',
    'chip shortage OR semiconductor supply OR 芯片短缺 OR 半导体供应',
    'data privacy OR GDPR OR 数据隐私',
    'antitrust OR monopoly OR 反垄断',
    // 国际关系
    'NATO OR military OR 北约 OR 军事',
    'United Nations OR UN OR 联合国',
    'BRICS OR 金砖',
    'G7 OR G20',
    'World Bank OR IMF OR 世界银行 OR 国际货币基金',
    'WTO OR World Trade Organization OR 世贸组织',
    'WHO OR World Health Organization OR 世界卫生组织',
    'climate change OR global warming OR 气候变暖 OR 碳排放',
    'Paris Agreement OR carbon neutrality OR 巴黎协定 OR 碳中和',
    'refugee OR migration OR 难民 OR 移民',
    'terrorism OR counterterrorism OR 恐怖主义 OR 反恐',
    'nuclear weapons OR disarmament OR 核武器 OR 裁军',
    'South China Sea OR Taiwan Strait OR 南海 OR 台海',
    'Ukraine war OR Russia Ukraine OR 俄乌冲突',
    'Israel Palestine OR Gaza OR 以色列 巴勒斯坦 OR 加沙',
    'India China border OR 中印边境',
    'Arctic OR Antarctic OR 北极 OR 南极',
    'trade war OR tariff war OR 贸易战 OR 关税战',
    'decoupling OR de-risking OR 脱钩 OR 去风险',
  ];
  
  const allNews: EconomicNews[] = [];
  
  // 并行请求所有查询
  const promises = queries.map(async (query) => {
    try {
      const params = new URLSearchParams({
        query,
        mode: 'artlist',
        maxrecords: '10',
        format: 'json',
        sort: 'DateDesc',
        timespan: '3d',
      });
      
      const resp = await fetch(`${GDELT_API}?${params}`);
      if (!resp.ok) return [];
      
      const data = await resp.json();
      if (data.articles?.length) {
        return data.articles.map((a: any, i: number) => {
          const sourceInfo = findSourceInfo(a.domain || '');
          return {
            id: `gdelt-${query.substring(0, 10)}-${i}`,
            title: translateTitle(a.title || ''),
            summary: translateTitle(a.title || ''),
            source: sourceInfo.name || a.domain || 'GDELT',
            date: a.seendate || new Date().toISOString(),
            category: categorizeNews(a.title || ''),
            impact: analyzeImpact(a.title || ''),
            relevance: calculateRelevance(a.title || ''),
            url: a.url || '',
            region: sourceInfo.region || extractRegion(a.title || ''),
          };
        });
      }
    } catch (e) {
      console.warn(`GDELT query failed for ${query}:`, e);
    }
    return [];
  });
  
  const results = await Promise.all(promises);
  results.forEach(result => allNews.push(...result));
  
  return allNews;
}

// Fetch from NewsAPI
async function fetchFromNewsAPI(): Promise<EconomicNews[]> {
  const apiKey = localStorage.getItem('newsapi-key');
  if (!apiKey) return [];
  
  try {
    // 获取多个类别的新闻
    const categories = ['business', 'general', 'science', 'technology'];
    const promises = categories.map(async (category) => {
      const resp = await fetch(`${NEWS_API}/top-headlines?category=${category}&language=zh&pageSize=20&apiKey=${apiKey}`);
      if (!resp.ok) return [];
      
      const data = await resp.json();
      if (data.articles?.length) {
        return data.articles.map((a: any, i: number) => ({
          id: `newsapi-${category}-${i}`,
          title: a.title || '',
          summary: a.description || '',
          source: a.source?.name || 'NewsAPI',
          date: a.publishedAt || new Date().toISOString(),
          category: categorizeNews(a.title || ''),
          impact: analyzeImpact(a.title || ''),
          relevance: calculateRelevance(a.title || ''),
          url: a.url || '',
          region: extractRegion(a.title || ''),
        }));
      }
      return [];
    });
    
    const results = await Promise.all(promises);
    const allNews: EconomicNews[] = [];
    results.forEach(result => allNews.push(...result));
    return allNews;
  } catch (e) {
    console.warn('NewsAPI fetch failed:', e);
    return [];
  }
}

// Fetch from GNews
async function fetchFromGNews(): Promise<EconomicNews[]> {
  const apiKey = localStorage.getItem('gnews-key');
  if (!apiKey) return [];
  
  try {
    const queries = ['economy', 'politics', 'finance', 'trade', 'technology'];
    const promises = queries.map(async (query) => {
      const params = new URLSearchParams({
        q: query,
        lang: 'zh',
        country: 'any',
        max: '10',
        apikey: apiKey
      });
      
      const resp = await fetch(`${GNEWS_API}/search?${params}`);
      if (!resp.ok) return [];
      
      const data = await resp.json();
      if (data.articles?.length) {
        return data.articles.map((a: any, i: number) => ({
          id: `gnews-${query}-${i}`,
          title: a.title || '',
          summary: a.description || '',
          source: a.source?.name || 'GNews',
          date: a.publishedAt || new Date().toISOString(),
          category: categorizeNews(a.title || ''),
          impact: analyzeImpact(a.title || ''),
          relevance: calculateRelevance(a.title || ''),
          url: a.url || '',
          region: extractRegion(a.title || ''),
        }));
      }
      return [];
    });
    
    const results = await Promise.all(promises);
    const allNews: EconomicNews[] = [];
    results.forEach(result => allNews.push(...result));
    return allNews;
  } catch (e) {
    console.warn('GNews fetch failed:', e);
    return [];
  }
}

// 查找媒体源信息
function findSourceInfo(domain: string): { name: string; region: string } {
  for (const source of INTERNATIONAL_SOURCES) {
    if (domain.includes(source.domain) || domain.includes(source.nameEn.toLowerCase())) {
      return { name: source.name, region: source.region };
    }
  }
  
  for (const source of DOMESTIC_SOURCES) {
    if (domain.includes(source.domain)) {
      return { name: source.name, region: source.region };
    }
  }
  
  return { name: domain, region: '国际' };
}

// 翻译标题
function translateTitle(title: string): string {
  if (/[\u4e00-\u9fa5]/.test(title)) {
    return title;
  }
  
  const translations: Record<string, string> = {
    'China': '中国', 'US': '美国', 'United States': '美国', 'Europe': '欧洲',
    'Japan': '日本', 'economy': '经济', 'economic': '经济', 'trade': '贸易',
    'tariff': '关税', 'stock': '股票', 'market': '市场', 'oil': '石油',
    'energy': '能源', 'inflation': '通胀', 'interest rate': '利率',
    'central bank': '央行', 'GDP': 'GDP', 'growth': '增长', 'recession': '衰退',
    'crisis': '危机', 'sanctions': '制裁', 'geopolitical': '地缘政治',
    'war': '战争', 'conflict': '冲突', 'peace': '和平', 'summit': '峰会',
    'agreement': '协议', 'treaty': '条约', 'policy': '政策', 'reform': '改革',
    'development': '发展', 'investment': '投资', 'banking': '银行',
    'financial': '金融', 'technology': '科技', 'innovation': '创新',
    'digital': '数字', 'climate': '气候', 'environment': '环境',
    'pandemic': '疫情', 'health': '健康', 'vaccine': '疫苗',
    'election': '选举', 'government': '政府', 'military': '军事',
    'NATO': '北约', 'United Nations': '联合国', 'BRICS': '金砖',
    'semiconductor': '半导体', 'chip': '芯片', 'artificial intelligence': '人工智能',
    'electric vehicle': '电动汽车', 'cryptocurrency': '加密货币',
    'bitcoin': '比特币', 'real estate': '房地产', 'housing': '住房',
    'unemployment': '失业', 'jobs': '就业', 'consumer': '消费者',
    'retail': '零售', 'manufacturing': '制造业', 'services': '服务业',
    'supply chain': '供应链', 'exports': '出口', 'imports': '进口',
    'deficit': '赤字', 'surplus': '盈余', 'debt': '债务',
    'budget': '预算', 'fiscal': '财政', 'monetary': '货币',
    'stimulus': '刺激', 'bailout': '救助', 'regulation': '监管',
    'deregulation': '放松管制', 'privatization': '私有化',
    'nationalization': '国有化', 'subsidy': '补贴', 'tax': '税收',
    'corporate': '企业', 'multinational': '跨国', 'startup': '初创',
    'venture capital': '风险投资', 'IPO': '首次公开募股',
    'merger': '合并', 'acquisition': '收购', 'bankruptcy': '破产',
    'default': '违约', 'restructuring': '重组',
  };
  
  let translated = title;
  
  for (const [en, zh] of Object.entries(translations)) {
    const regex = new RegExp(en, 'gi');
    translated = translated.replace(regex, zh);
  }
  
  if (!/[\u4e00-\u9fa5]/.test(translated)) {
    return title;
  }
  
  return translated;
}

// Categorize news based on title
function categorizeNews(title: string): '政治' | '经济' | '金融' | '贸易' | '能源' | '科技' {
  const lower = title.toLowerCase();
  
  if (lower.includes('政治') || lower.includes('政策') || lower.includes('选举') || lower.includes('政府') || 
      lower.includes('political') || lower.includes('election') || lower.includes('government') ||
      lower.includes('军事') || lower.includes('北约') || lower.includes('制裁')) {
    return '政治';
  }
  if (lower.includes('股票') || lower.includes('股市') || lower.includes('华尔街') || lower.includes('投资') ||
      lower.includes('stock') || lower.includes('wall street') || lower.includes('investing') ||
      lower.includes('银行') || lower.includes('利率') || lower.includes('央行')) {
    return '金融';
  }
  if (lower.includes('贸易') || lower.includes('关税') || lower.includes('进口') || lower.includes('出口') ||
      lower.includes('trade') || lower.includes('tariff') || lower.includes('import') || lower.includes('export') ||
      lower.includes('供应链') || lower.includes('供应链')) {
    return '贸易';
  }
  if (lower.includes('石油') || lower.includes('能源') || lower.includes('原油') || lower.includes('天然气') ||
      lower.includes('oil') || lower.includes('energy') || lower.includes('crude') || lower.includes('natural gas') ||
      lower.includes('欧佩克') || lower.includes('opec')) {
    return '能源';
  }
  if (lower.includes('科技') || lower.includes('技术') || lower.includes('创新') || lower.includes('数字') ||
      lower.includes('technology') || lower.includes('innovation') || lower.includes('digital') ||
      lower.includes('半导体') || lower.includes('芯片') || lower.includes('人工智能') || lower.includes('ai')) {
    return '科技';
  }
  
  return '经济';
}

// 分析新闻影响
function analyzeImpact(title: string): '正面' | '负面' | '中性' {
  const lower = title.toLowerCase();
  
  const positiveWords = [
    '增长', '上涨', '突破', '创新高', '利好', '复苏', '繁荣', '发展', '合作', '协议', '和平', '稳定',
    'growth', 'rise', 'surge', 'record', 'positive', 'recovery', 'boom', 'development',
    '降息', '刺激', '扩张', '减税', '放松', '改革',
    'rate cut', 'stimulus', 'expansion', 'tax cut', 'deregulation', 'reform'
  ];
  
  const negativeWords = [
    '下跌', '下降', '衰退', '危机', '冲突', '战争', '制裁', '通胀', '风险', '不确定性', '紧张', '动荡',
    'decline', 'fall', 'recession', 'crisis', 'conflict', 'war', 'sanctions', 'inflation',
    '暴动', '抗议', '罢工', '违约', '破产', '赤字', '债务',
    'risk', 'uncertainty', 'tension', 'turmoil', 'default', 'bankruptcy', 'deficit', 'debt'
  ];
  
  const positiveCount = positiveWords.filter(word => lower.includes(word)).length;
  const negativeCount = negativeWords.filter(word => lower.includes(word)).length;
  
  if (positiveCount > negativeCount) return '正面';
  if (negativeCount > positiveCount) return '负面';
  return '中性';
}

// 计算相关度
function calculateRelevance(title: string): number {
  const lower = title.toLowerCase();
  let relevance = 0.5;
  
  const importantWords = [
    '中国', '美国', '经济', '贸易', '股市', '石油', '战争', '危机',
    'China', 'US', 'economy', 'trade', 'stock', 'oil', 'war', 'crisis',
    '央行', '利率', '通胀', 'GDP', '制裁', '关税',
    'central bank', 'interest rate', 'inflation', 'sanctions', 'tariff'
  ];
  
  importantWords.forEach(word => {
    if (lower.includes(word.toLowerCase())) {
      relevance += 0.08;
    }
  });
  
  return Math.min(1, relevance);
}

// Extract region from title
function extractRegion(title: string): string {
  const regionMap: Record<string, string> = {
    'China': '中国', 'Chinese': '中国', 'US': '美国', 'United States': '美国', 'America': '美国',
    'Europe': '欧洲', 'European': '欧洲', 'EU': '欧洲', 'Germany': '德国', 'France': '法国',
    'UK': '英国', 'Britain': '英国', 'United Kingdom': '英国',
    'Japan': '日本', 'Korea': '韩国', 'South Korea': '韩国',
    'Russia': '俄罗斯', 'Ukraine': '乌克兰',
    'India': '印度', 'Brazil': '巴西', 'Australia': '澳大利亚',
    'Middle East': '中东', 'Saudi': '沙特', 'Iran': '伊朗', 'Iraq': '伊拉克',
    'Africa': '非洲', 'Nigeria': '尼日利亚', 'South Africa': '南非',
    'Israel': '以色列', 'Palestine': '巴勒斯坦', 'Gaza': '加沙',
    'Turkey': '土耳其', 'Egypt': '埃及', 'Pakistan': '巴基斯坦',
    'Indonesia': '印度尼西亚', 'Thailand': '泰国', 'Vietnam': '越南',
    'Singapore': '新加坡', 'Malaysia': '马来西亚', 'Philippines': '菲律宾',
    'Taiwan': '台湾', 'Hong Kong': '香港',
  };
  
  for (const [en, zh] of Object.entries(regionMap)) {
    if (title.toLowerCase().includes(en.toLowerCase())) {
      return zh;
    }
  }
  
  return '全球';
}

// Demo economic news data
function getDemoEconomicNews(): EconomicNews[] {
  return [
    {
      id: 'demo-1',
      title: '美联储维持利率不变，暗示年内可能降息',
      summary: '美联储在最新货币政策会议上决定维持基准利率不变，但暗示如果通胀继续下降，年内可能开始降息周期。会议纪要显示，多数委员认为经济正在软着陆。',
      source: '美联储',
      date: new Date().toISOString(),
      category: '金融',
      impact: '正面',
      relevance: 0.95,
      region: '美国',
    },
    {
      id: 'demo-2',
      title: '中国制造业PMI连续三个月扩张',
      summary: '中国官方制造业采购经理人指数(PMI)连续第三个月保持在荣枯线上方，显示经济复苏势头稳固。新订单指数和生产指数均有所改善。',
      source: '国家统计局',
      date: new Date(Date.now() - 3600000).toISOString(),
      category: '经济',
      impact: '正面',
      relevance: 0.9,
      region: '中国',
    },
    {
      id: 'demo-3',
      title: '欧盟对中国电动汽车加征临时关税',
      summary: '欧盟委员会宣布对中国进口电动汽车加征临时反补贴关税，税率从17.4%至38.1%不等。此举可能影响中欧贸易关系。',
      source: '欧盟委员会',
      date: new Date(Date.now() - 7200000).toISOString(),
      category: '贸易',
      impact: '负面',
      relevance: 0.85,
      region: '欧洲',
    },
    {
      id: 'demo-4',
      title: '国际油价突破85美元关口',
      summary: '受中东地缘政治紧张局势影响，国际原油价格突破85美元/桶，创近三个月新高。欧佩克+可能延长减产协议。',
      source: '路透社',
      date: new Date(Date.now() - 10800000).toISOString(),
      category: '能源',
      impact: '负面',
      relevance: 0.8,
      region: '中东',
    },
    {
      id: 'demo-5',
      title: '日本央行结束负利率时代',
      summary: '日本央行宣布将基准利率从-0.1%上调至0.1%，正式结束长达8年的负利率政策。日元汇率应声上涨。',
      source: '日本央行',
      date: new Date(Date.now() - 14400000).toISOString(),
      category: '金融',
      impact: '中性',
      relevance: 0.85,
      region: '日本',
    },
    {
      id: 'demo-6',
      title: '全球半导体供应链紧张局势加剧',
      summary: '地缘政治紧张导致全球半导体供应链面临新挑战，芯片短缺问题可能持续到明年。台积电和三星面临产能压力。',
      source: '彭博社',
      date: new Date(Date.now() - 18000000).toISOString(),
      category: '科技',
      impact: '负面',
      relevance: 0.75,
      region: '全球',
    },
    {
      id: 'demo-7',
      title: '印度经济增长超预期',
      summary: '印度第一季度GDP同比增长7.8%，超出市场预期，成为全球增长最快的主要经济体。制造业和服务业表现强劲。',
      source: '印度统计局',
      date: new Date(Date.now() - 21600000).toISOString(),
      category: '经济',
      impact: '正面',
      relevance: 0.7,
      region: '印度',
    },
    {
      id: 'demo-8',
      title: '英国通胀率降至2%目标',
      summary: '英国5月消费者价格指数(CPI)同比上涨2.0%，达到英格兰银行设定的通胀目标。市场预期英国央行可能降息。',
      source: '英国国家统计局',
      date: new Date(Date.now() - 25200000).toISOString(),
      category: '经济',
      impact: '正面',
      relevance: 0.75,
      region: '英国',
    },
    {
      id: 'demo-9',
      title: '美国就业数据强劲',
      summary: '美国5月非农就业人数增加27.2万人，远超市场预期。失业率维持在3.9%的低位，显示劳动力市场依然紧张。',
      source: '华尔街日报',
      date: new Date(Date.now() - 28800000).toISOString(),
      category: '金融',
      impact: '正面',
      relevance: 0.8,
      region: '美国',
    },
    {
      id: 'demo-10',
      title: '德国工业产出连续两个月下滑',
      summary: '德国4月工业产出环比下降1.2%，连续第二个月下滑，显示欧洲最大经济体面临挑战。汽车行业表现疲软。',
      source: '德国联邦统计局',
      date: new Date(Date.now() - 32400000).toISOString(),
      category: '经济',
      impact: '负面',
      relevance: 0.7,
      region: '欧洲',
    },
    {
      id: 'demo-11',
      title: '澳大利亚与中国贸易关系回暖',
      summary: '澳大利亚总理访华期间，两国签署多项贸易协议，双边贸易关系出现积极信号。葡萄酒和煤炭出口有望恢复。',
      source: '澳大利亚金融评论',
      date: new Date(Date.now() - 36000000).toISOString(),
      category: '贸易',
      impact: '正面',
      relevance: 0.75,
      region: '大洋洲',
    },
    {
      id: 'demo-12',
      title: '韩国半导体出口创历史新高',
      summary: '韩国5月半导体出口额达到120亿美元，创历史新高，主要得益于全球AI芯片需求激增。三星和SK海力士受益。',
      source: '韩国关税厅',
      date: new Date(Date.now() - 39600000).toISOString(),
      category: '科技',
      impact: '正面',
      relevance: 0.8,
      region: '亚洲',
    },
    {
      id: 'demo-13',
      title: '俄罗斯与乌克兰冲突持续',
      summary: '俄乌冲突进入第三年，双方在东部前线激烈交火。国际社会呼吁和平谈判，但进展缓慢。',
      source: '美联社',
      date: new Date(Date.now() - 43200000).toISOString(),
      category: '政治',
      impact: '负面',
      relevance: 0.9,
      region: '欧洲',
    },
    {
      id: 'demo-14',
      title: '中东局势紧张，油价波动',
      summary: '以色列与哈马斯冲突持续，红海航运受到威胁。国际油价波动加剧，能源市场不确定性增加。',
      source: '半岛电视台',
      date: new Date(Date.now() - 46800000).toISOString(),
      category: '能源',
      impact: '负面',
      relevance: 0.85,
      region: '中东',
    },
    {
      id: 'demo-15',
      title: '全球AI投资热潮持续',
      summary: '全球人工智能投资持续升温，科技巨头纷纷加大AI基础设施投入。英伟达市值突破3万亿美元。',
      source: '金融时报',
      date: new Date(Date.now() - 50400000).toISOString(),
      category: '科技',
      impact: '正面',
      relevance: 0.8,
      region: '全球',
    },
    {
      id: 'demo-16',
      title: '金砖国家扩容，影响力提升',
      summary: '金砖国家组织吸纳新成员，覆盖全球40%以上人口。成员国加强本币结算合作，减少对美元依赖。',
      source: '新华社',
      date: new Date(Date.now() - 54000000).toISOString(),
      category: '政治',
      impact: '中性',
      relevance: 0.75,
      region: '全球',
    },
    {
      id: 'demo-17',
      title: '加密货币市场监管加强',
      summary: '全球多个国家加强加密货币监管，比特币价格波动。美国SEC对多家交易所提起诉讼。',
      source: '彭博社',
      date: new Date(Date.now() - 57600000).toISOString(),
      category: '金融',
      impact: '负面',
      relevance: 0.7,
      region: '全球',
    },
    {
      id: 'demo-18',
      title: '中国新能源汽车出口增长',
      summary: '中国新能源汽车出口持续增长，比亚迪等品牌加速海外布局。欧洲成为中国电动车最大出口市场。',
      source: '第一财经',
      date: new Date(Date.now() - 61200000).toISOString(),
      category: '贸易',
      impact: '正面',
      relevance: 0.8,
      region: '中国',
    },
    {
      id: 'demo-19',
      title: '全球粮食价格上涨',
      summary: '受极端天气和地缘政治影响，全球粮食价格指数连续三个月上涨。小麦和玉米价格涨幅明显。',
      source: '联合国粮农组织',
      date: new Date(Date.now() - 64800000).toISOString(),
      category: '经济',
      impact: '负面',
      relevance: 0.75,
      region: '全球',
    },
    {
      id: 'demo-20',
      title: '东盟经济增长稳健',
      summary: '东盟国家经济保持稳健增长，越南和印度尼西亚表现突出。区域经济一体化进程加快。',
      source: '海峡时报',
      date: new Date(Date.now() - 68400000).toISOString(),
      category: '经济',
      impact: '正面',
      relevance: 0.7,
      region: '亚洲',
    },
  ];
}

// Fetch stock market data
export async function fetchStockData(symbols: string[]): Promise<StockData[]> {
  return symbols.map(symbol => ({
    symbol,
    name: getStockName(symbol),
    price: Math.random() * 1000 + 100,
    change: (Math.random() - 0.5) * 20,
    changePercent: (Math.random() - 0.5) * 5,
    volume: Math.floor(Math.random() * 10000000),
    marketCap: Math.floor(Math.random() * 1000000000000),
    sector: getStockSector(symbol),
  }));
}

function getStockName(symbol: string): string {
  const names: Record<string, string> = {
    'AAPL': '苹果公司', 'MSFT': '微软公司', 'GOOGL': '谷歌母公司', 'AMZN': '亚马逊',
    'TSLA': '特斯拉', 'NVDA': '英伟达', 'META': 'Meta平台', 'JPM': '摩根大通',
    'V': '维萨公司', 'JNJ': '强生公司', 'WMT': '沃尔玛', 'PG': '宝洁公司',
    'MA': '万事达卡', 'UNH': '联合健康集团', 'HD': '家得宝', 'BAC': '美国银行',
    'XOM': '埃克森美孚', 'PFE': '辉瑞制药', 'LLY': '礼来公司', 'ABBV': '艾伯维公司',
  };
  return names[symbol] || symbol;
}

function getStockSector(symbol: string): string {
  const sectors: Record<string, string> = {
    'AAPL': '科技', 'MSFT': '科技', 'GOOGL': '科技', 'AMZN': '消费',
    'TSLA': '汽车', 'NVDA': '半导体', 'META': '科技', 'JPM': '金融',
    'V': '金融', 'JNJ': '医疗', 'WMT': '零售', 'PG': '消费',
    'MA': '金融', 'UNH': '医疗', 'HD': '零售', 'BAC': '金融',
    'XOM': '能源', 'PFE': '医疗', 'LLY': '医疗', 'ABBV': '医疗',
  };
  return sectors[symbol] || '其他';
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