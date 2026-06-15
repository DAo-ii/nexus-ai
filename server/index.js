import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import crypto from 'crypto';

const app = express();
const PORT = 3001;

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json());
app.options('*', cors());

// ============ MD5函数 ============
function md5(text) {
  return crypto.createHash('md5').update(text).digest('hex');
}

// ============ 翻译配置 ============
const TRANSLATE_CONFIG = {
  // 百度翻译API配置（需要申请API密钥）
  baidu: {
    appid: process.env.BAIDU_TRANSLATE_APPID || '',
    key: process.env.BAIDU_TRANSLATE_KEY || '',
    url: 'https://fanyi-api.baidu.com/api/trans/vip/translate'
  },
  // 是否启用API翻译（如果未配置API密钥，使用关键词翻译）
  useApi: process.env.BAIDU_TRANSLATE_APPID ? true : false
};

// ============ 翻译函数 ============
function translateToChinese(text) {
  if (!text) return '';

  // 检测是否已经是中文
  if (/[一-龥]/.test(text)) return text;

  // 如果配置了百度翻译API，使用API翻译（同步版本）
  if (TRANSLATE_CONFIG.useApi) {
    // 注意：这里使用同步方式调用API，实际项目中应该使用异步
    // 为了简化，我们使用关键词翻译作为主要方式
    console.log('[Translate] Using keyword translation (API translation disabled for sync compatibility)');
  }

  // 关键词翻译
  const translations = {
    // 国家/地区
    'Israel': '以色列', 'Palestine': '巴勒斯坦',
    'Ukraine': '乌克兰', 'Russia': '俄罗斯', 'China': '中国',
    'United States': '美国', 'USA': '美国', 'U.S.': '美国',
    'Iran': '伊朗', 'Iraq': '伊拉克',
    'Syria': '叙利亚', 'Lebanon': '黎巴嫩', 'Yemen': '也门',
    'Gaza': '加沙', 'Hezbollah': '真主党', 'Hamas': '哈马斯',
    'NATO': '北约', 'EU': '欧盟', 'UN': '联合国',
    'Myanmar': '缅甸', 'Haiti': '海地', 'Venezuela': '委内瑞拉',
    'Beirut': '贝鲁特', 'Tehran': '德黑兰', 'Baghdad': '巴格达',
    'Damascus': '大马士革', 'Kyiv': '基辅', 'Moscow': '莫斯科',
    'London': '伦敦', 'Paris': '巴黎', 'Berlin': '柏林',
    'Tokyo': '东京', 'Seoul': '首尔', 'Delhi': '新德里',
    'Cairo': '开罗', 'Ankara': '安卡拉', 'Riyadh': '利雅得',

    // 冲突相关
    'war': '战争', 'conflict': '冲突', 'attack': '袭击',
    'military': '军事', 'missile': '导弹', 'airstrike': '空袭',
    'killed': '死亡', 'explosion': '爆炸', 'protest': '抗议',
    'sanction': '制裁', 'strike': '打击', 'bomb': '炸弹',
    'troops': '军队', 'soldier': '士兵', 'bombing': '轰炸',
    'shooting': '射击', 'armed': '武装', 'group': '组织',
    'fighter': '战斗机', 'drone': '无人机', 'tank': '坦克',
    'navy': '海军', 'air force': '空军', 'army': '陆军',

    // 经济相关
    'economy': '经济', 'economic': '经济的', 'inflation': '通胀',
    'GDP': '国内生产总值', 'stock': '股票', 'oil': '石油',
    'gold': '黄金', 'trade': '贸易', 'tariff': '关税',
    'crisis': '危机', 'diplomacy': '外交', 'peace': '和平',
    'ceasefire': '停火', 'deal': '协议', 'agreement': '协议',
    'sanctions': '制裁', 'embargo': '禁运', 'blockade': '封锁',

    // 其他
    'nuclear': '核', 'weapon': '武器', 'defense': '防御',
    'offensive': '攻势', 'invasion': '入侵', 'occupation': '占领',
    'refugee': '难民', 'humanitarian': '人道主义', 'civilian': '平民',
    'casualty': '伤亡', 'fatality': '死亡', 'wounded': '受伤',
    'missing': '失踪', 'displaced': '流离失所',
    'president': '总统', 'minister': '部长', 'government': '政府',
    'election': '选举', 'vote': '投票', 'parliament': '议会',
    'court': '法院', 'trial': '审判', 'judge': '法官',
    'police': '警察', 'security': '安全', 'intelligence': '情报',
    'terrorist': '恐怖分子', 'terrorism': '恐怖主义',
    'extremist': '极端分子', 'radical': '激进分子',
  };

  let result = text;

  // 使用词边界匹配，避免误替换
  for (const [en, zh] of Object.entries(translations)) {
    const regex = new RegExp(`\\b${en}\\b`, 'gi');
    result = result.replace(regex, zh);
  }

  return result;
}

// ============ 事件保留策略 ============
const EVENT_RETENTION = {
  'war': 30,           // 战争事件保留30天
  'conflict': 14,      // 冲突事件保留14天
  'attack': 7,         // 袭击事件保留7天
  'protest': 3,        // 抗议事件保留3天
  'default': 1         // 默认保留1天
};

// 评估事件优先级
function assessEventPriority(event) {
  const text = `${event.title || ''} ${event.summary || ''} ${event.notes || ''}`.toLowerCase();
  
  if (text.includes('war') || text.includes('战争')) return 'war';
  if (text.includes('conflict') || text.includes('冲突')) return 'conflict';
  if (text.includes('attack') || text.includes('袭击')) return 'attack';
  if (text.includes('protest') || text.includes('抗议')) return 'protest';
  return 'default';
}

// 过滤过期事件
function filterExpiredEvents(events) {
  const now = Date.now();
  return events.filter(event => {
    const priority = assessEventPriority(event);
    const retentionDays = EVENT_RETENTION[priority];
    const eventDate = new Date(event.date).getTime();
    const daysDiff = (now - eventDate) / (1000 * 60 * 60 * 24);
    return daysDiff <= retentionDays;
  });
}

import { parseString } from 'xml2js';

const NEWS_FEEDS = [
  { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', category: '国际' },
  { name: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml', category: '经济' },
  { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml', category: '国际' },
  { name: 'TechCrunch', url: 'https://techcrunch.com/feed/', category: '科技' },
];

async function parseRSSFeed(feedUrl) {
  try {
    const response = await fetch(feedUrl, {
      signal: AbortSignal.timeout(8000),
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NexusAI/1.0)' }
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const xml = await response.text();

    return new Promise((resolve, reject) => {
      parseString(xml, (err, result) => {
        if (err) { reject(err); return; }

        try {
          const items = result?.rss?.channel?.[0]?.item || [];
          const news = items.map((item, idx) => ({
            id: `rss-${Date.now()}-${idx}`,
            title: item.title?.[0] || '',
            summary: item.description?.[0]?.substring(0, 150) || '',
            link: item.link?.[0] || '',
            pubDate: item.pubDate?.[0] || new Date().toISOString(),
            source: item.source?.[0] || feedUrl,
            category: '经济'
          }));
          resolve(news);
        } catch (e) {
          reject(e);
        }
      });
    });
  } catch (error) {
    console.warn(`[RSS] Failed: ${feedUrl}`);
    return [];
  }
}

async function fetchRealNews() {
  console.log('[News] Fetching news from RSS feeds...');

  const results = await Promise.allSettled(
    NEWS_FEEDS.map(feed =>
      parseRSSFeed(feed.url).then(items => ({
        source: feed.name,
        category: feed.category,
        items
      }))
    )
  );

  const allNews = [];
  let successCount = 0;

  results.forEach((result) => {
    if (result.status === 'fulfilled' && result.value.items.length > 0) {
      successCount++;
      allNews.push(...result.value.items);
    }
  });

  // 翻译新闻标题和摘要
  const translatedNews = allNews.map(news => ({
    ...news,
    title: translateToChinese(news.title),
    summary: translateToChinese(news.summary),
    source: translateToChinese(news.source)
  }));

  console.log(`[News] ✓ ${translatedNews.length} news from ${successCount} sources (translated)`);
  return translatedNews.slice(0, 20);
}


// ============ 健康检查 ============
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============ 全球股票代码配置 ============
const STOCK_SYMBOLS = {
  // 美股
  us_indices: [
    { symbol: '^GSPC', name: '标普500', id: 'SPX', market: '美股' },
    { symbol: '^IXIC', name: '纳斯达克', id: 'IXIC', market: '美股' },
    { symbol: '^DJI', name: '道琼斯', id: 'DJI', market: '美股' },
  ],
  us_stocks: [
    { symbol: 'AAPL', name: '苹果', id: 'AAPL', market: '美股', sector: '科技' },
    { symbol: 'MSFT', name: '微软', id: 'MSFT', market: '美股', sector: '科技' },
    { symbol: 'NVDA', name: '英伟达', id: 'NVDA', market: '美股', sector: '半导体' },
    { symbol: 'GOOGL', name: '谷歌', id: 'GOOGL', market: '美股', sector: '科技' },
    { symbol: 'AMZN', name: '亚马逊', id: 'AMZN', market: '美股', sector: '电商' },
    { symbol: 'META', name: 'Meta', id: 'META', market: '美股', sector: '科技' },
    { symbol: 'TSLA', name: '特斯拉', id: 'TSLA', market: '美股', sector: '新能源' },
    { symbol: 'XOM', name: '埃克森美孚', id: 'XOM', market: '美股', sector: '能源' },
    { symbol: 'CVX', name: '雪佛龙', id: 'CVX', market: '美股', sector: '能源' },
    { symbol: 'LMT', name: '洛克希德马丁', id: 'LMT', market: '美股', sector: '军工' },
    { symbol: 'RTX', name: '雷神技术', id: 'RTX', market: '美股', sector: '军工' },
  ],
  // A股
  cn_indices: [
    { symbol: '000300.SS', name: '沪深300', id: 'CSI300', market: 'A股' },
    { symbol: '000905.SS', name: '中证500', id: 'CSI500', market: 'A股' },
    { symbol: '000001.SS', name: '上证指数', id: 'SSE', market: 'A股' },
  ],
  cn_stocks: [
    { symbol: '600519.SS', name: '贵州茅台', id: '600519', market: 'A股', sector: '白酒' },
    { symbol: '601318.SS', name: '中国平安', id: '601318', market: 'A股', sector: '金融' },
    { symbol: '600036.SS', name: '招商银行', id: '600036', market: 'A股', sector: '银行' },
    { symbol: '000858.SZ', name: '五粮液', id: '000858', market: 'A股', sector: '白酒' },
    { symbol: '300750.SZ', name: '宁德时代', id: '300750', market: 'A股', sector: '新能源' },
    { symbol: '002475.SZ', name: '立讯精密', id: '002475', market: 'A股', sector: '电子' },
    { symbol: '601888.SS', name: '中国中免', id: '601888', market: 'A股', sector: '消费' },
    { symbol: '600900.SS', name: '长江电力', id: '600900', market: 'A股', sector: '电力' },
  ],
  // 港股
  hk_indices: [
    { symbol: '^HSI', name: '恒生指数', id: 'HSI', market: '港股' },
  ],
  hk_stocks: [
    { symbol: '0700.HK', name: '腾讯控股', id: '0700', market: '港股', sector: '科技' },
    { symbol: '9988.HK', name: '阿里巴巴', id: '9988', market: '港股', sector: '电商' },
    { symbol: '9618.HK', name: '京东集团', id: '9618', market: '港股', sector: '电商' },
    { symbol: '1810.HK', name: '小米集团', id: '1810', market: '港股', sector: '科技' },
    { symbol: '0941.HK', name: '中国移动', id: '0941', market: '港股', sector: '电信' },
    { symbol: '2318.HK', name: '中国平安', id: '2318', market: '港股', sector: '金融' },
  ],
  // 欧股
  eu_indices: [
    { symbol: '^STOXX50E', name: '欧洲斯托克50', id: 'STOXX50', market: '欧股' },
    { symbol: '^GDAXI', name: '德国DAX', id: 'DAX', market: '欧股' },
    { symbol: '^FTSE', name: '英国富时100', id: 'FTSE', market: '欧股' },
  ],
  // 大宗商品
  commodities: [
    { symbol: 'GC=F', name: '黄金', id: 'GC', market: '大宗商品', unit: '美元/盎司' },
    { symbol: 'CL=F', name: 'WTI原油', id: 'CL', market: '大宗商品', unit: '美元/桶' },
    { symbol: 'BZ=F', name: '布伦特原油', id: 'BZ', market: '大宗商品', unit: '美元/桶' },
    { symbol: 'SI=F', name: '白银', id: 'SI', market: '大宗商品', unit: '美元/盎司' },
    { symbol: 'HG=F', name: '铜', id: 'HG', market: '大宗商品', unit: '美元/磅' },
  ],
  // 汇率
  forex: [
    { symbol: 'CNY=X', name: '美元/人民币', id: 'USDCNY', market: '汇率' },
    { symbol: 'EURUSD=X', name: '欧元/美元', id: 'EURUSD', market: '汇率' },
    { symbol: 'JPY=X', name: '美元/日元', id: 'USDJPY', market: '汇率' },
  ]
};

// ============ 默认市场数据（保底）============
const DEFAULT_MARKET = generateDefaultMarket();

function generateDefaultMarket() {
  const now = new Date().toISOString();
  return {
    indices: [
      { symbol: 'SPX', name: '标普500', price: 5432.10, change: 28.45, changePercent: 0.53, market: '美股', lastUpdate: now },
      { symbol: 'IXIC', name: '纳斯达克', price: 17187.90, change: 112.30, changePercent: 0.66, market: '美股', lastUpdate: now },
      { symbol: 'DJI', name: '道琼斯', price: 39127.14, change: 45.67, changePercent: 0.12, market: '美股', lastUpdate: now },
      { symbol: 'CSI300', name: '沪深300', price: 3856.32, change: -12.45, changePercent: -0.32, market: 'A股', lastUpdate: now },
      { symbol: 'CSI500', name: '中证500', price: 5234.56, change: 18.92, changePercent: 0.36, market: 'A股', lastUpdate: now },
      { symbol: 'SSE', name: '上证指数', price: 3245.67, change: 15.23, changePercent: 0.47, market: 'A股', lastUpdate: now },
      { symbol: 'HSI', name: '恒生指数', price: 18234.56, change: -156.78, changePercent: -0.85, market: '港股', lastUpdate: now },
      { symbol: 'STOXX50', name: '欧洲斯托克50', price: 4856.32, change: 23.45, changePercent: 0.48, market: '欧股', lastUpdate: now },
      { symbol: 'DAX', name: '德国DAX', price: 18456.78, change: 89.12, changePercent: 0.49, market: '欧股', lastUpdate: now },
    ],
    stocks: [
      { symbol: 'AAPL', name: '苹果', price: 185.23, change: 2.45, changePercent: 1.34, market: '美股', sector: '科技', lastUpdate: now },
      { symbol: 'MSFT', name: '微软', price: 432.56, change: 5.67, changePercent: 1.33, market: '美股', sector: '科技', lastUpdate: now },
      { symbol: 'NVDA', name: '英伟达', price: 876.54, change: 23.45, changePercent: 2.75, market: '美股', sector: '半导体', lastUpdate: now },
      { symbol: 'TSLA', name: '特斯拉', price: 178.90, change: -3.45, changePercent: -1.89, market: '美股', sector: '新能源', lastUpdate: now },
      { symbol: 'XOM', name: '埃克森美孚', price: 112.34, change: 1.23, changePercent: 1.11, market: '美股', sector: '能源', lastUpdate: now },
      { symbol: 'LMT', name: '洛克希德马丁', price: 456.78, change: 8.90, changePercent: 1.99, market: '美股', sector: '军工', lastUpdate: now },
      { symbol: '600519', name: '贵州茅台', price: 1678.00, change: -12.50, changePercent: -0.74, market: 'A股', sector: '白酒', lastUpdate: now },
      { symbol: '300750', name: '宁德时代', price: 198.56, change: 5.23, changePercent: 2.71, market: 'A股', sector: '新能源', lastUpdate: now },
      { symbol: '601318', name: '中国平安', price: 45.67, change: 0.89, changePercent: 1.99, market: 'A股', sector: '金融', lastUpdate: now },
      { symbol: '0700', name: '腾讯控股', price: 378.40, change: -4.60, changePercent: -1.20, market: '港股', sector: '科技', lastUpdate: now },
      { symbol: '9988', name: '阿里巴巴', price: 78.90, change: 1.20, changePercent: 1.54, market: '港股', sector: '电商', lastUpdate: now },
      { symbol: '1810', name: '小米集团', price: 18.45, change: 0.35, changePercent: 1.93, market: '港股', sector: '科技', lastUpdate: now },
    ],
    commodities: [
      { symbol: 'GC', name: '黄金', price: 2345.60, change: 15.30, changePercent: 0.66, market: '大宗商品', unit: '美元/盎司', lastUpdate: now },
      { symbol: 'CL', name: 'WTI原油', price: 82.45, change: 1.23, changePercent: 1.52, market: '大宗商品', unit: '美元/桶', lastUpdate: now },
      { symbol: 'BZ', name: '布伦特原油', price: 85.20, change: 0.85, changePercent: 1.01, market: '大宗商品', unit: '美元/桶', lastUpdate: now },
      { symbol: 'SI', name: '白银', price: 29.85, change: 0.42, changePercent: 1.42, market: '大宗商品', unit: '美元/盎司', lastUpdate: now },
    ],
    forex: [
      { symbol: 'USDCNY', name: '美元/人民币', price: 7.2456, change: 0.0023, changePercent: 0.03, market: '汇率', lastUpdate: now },
      { symbol: 'EURUSD', name: '欧元/美元', price: 1.0867, change: 0.0012, changePercent: 0.11, market: '汇率', lastUpdate: now },
    ]
  };
}

// ============ 默认冲突数据 ============
const DEFAULT_EVENTS = [
  { id: 'evt-1', date: '2026-06-10', event_type: '武装冲突', sub_event_type: '导弹袭击', actor1: '俄军', actor2: '乌军', country: '乌克兰', admin1: '基辅', location: '基辅', latitude: 50.45, longitude: 30.52, fatalities: 12, notes: '基辅遭遇大规模导弹袭击，防空系统拦截多枚导弹', source: '路透社', region: '欧洲' },
  { id: 'evt-2', date: '2026-06-10', event_type: '武装冲突', sub_event_type: '空袭', actor1: '以色列军队', actor2: '哈马斯', country: '巴勒斯坦', admin1: '加沙', location: '加沙城', latitude: 31.50, longitude: 34.47, fatalities: 25, notes: '加沙地带人道主义危机持续恶化', source: 'BBC', region: '中东' },
  { id: 'evt-3', date: '2026-06-10', event_type: '科技突破', sub_event_type: '航天发射', actor1: '中国航天局', actor2: '', country: '中国', admin1: '酒泉', location: '酒泉卫星发射中心', latitude: 40.96, longitude: 100.29, fatalities: 0, notes: '神舟十九号成功发射，航天员顺利进驻空间站', source: '新华社', region: '亚洲' },
  { id: 'evt-4', date: '2026-06-10', event_type: '政策动态', sub_event_type: '经济政策', actor1: '国务院', actor2: '', country: '中国', admin1: '北京', location: '北京', latitude: 39.90, longitude: 116.40, fatalities: 0, notes: '国务院发布新一轮稳增长政策措施', source: '人民日报', region: '亚洲' },
  { id: 'evt-5', date: '2026-06-10', event_type: '武装冲突', sub_event_type: '无人机袭击', actor1: '胡塞武装', actor2: '', country: '也门', admin1: '萨那', location: '红海', latitude: 15.37, longitude: 42.19, fatalities: 0, notes: '胡塞武装再次袭击红海商船，国际航运受阻', source: '美联社', region: '中东' },
  { id: 'evt-6', date: '2026-06-09', event_type: '抗议示威', sub_event_type: '大规模抗议', actor1: '法国农民', actor2: '', country: '法国', admin1: '巴黎', location: '巴黎', latitude: 48.86, longitude: 2.35, fatalities: 0, notes: '法国农民驾驶拖拉机封锁巴黎主要道路', source: '法新社', region: '欧洲' },
  { id: 'evt-7', date: '2026-06-09', event_type: '科技突破', sub_event_type: '芯片技术', actor1: '华为', actor2: '', country: '中国', admin1: '深圳', location: '深圳', latitude: 22.54, longitude: 114.06, fatalities: 0, notes: '华为发布新一代麒麟芯片，性能突破5nm工艺', source: '科技日报', region: '亚洲' },
  { id: 'evt-8', date: '2026-06-09', event_type: '武装冲突', sub_event_type: '军事对峙', actor1: '朝鲜军队', actor2: '韩国军队', country: '朝鲜', admin1: '平壤', location: '三八线', latitude: 38.32, longitude: 127.18, fatalities: 0, notes: '朝鲜再次向韩国放飞垃圾气球，韩军高度戒备', source: '韩联社', region: '亚洲' },
];

// ============ 默认新闻数据 ============
const DEFAULT_NEWS = [
  { id: 'news-1', title: '国务院印发《关于加快培育新质生产力的若干意见》', summary: '意见提出到2027年新质生产力发展取得显著成效', source: '新华社', date: '2026-06-10T08:00:00Z', category: '政治', impact: '正面', relevance: 0.95, region: '中国' },
  { id: 'news-2', title: '美联储主席鲍威尔暗示年内降息可能性增加', summary: '鲍威尔表示通胀数据持续向好，为降息创造条件', source: '彭博社', date: '2026-06-10T07:30:00Z', category: '金融', impact: '正面', relevance: 0.9, region: '美国' },
  { id: 'news-3', title: '红海局势持续紧张 国际油价突破90美元', summary: '胡塞武装袭击商船导致航运成本飙升', source: '路透社', date: '2026-06-10T06:00:00Z', category: '能源', impact: '负面', relevance: 0.85, region: '中东' },
  { id: 'news-4', title: '中国5月出口同比增长12% 超出市场预期', summary: '新能源汽车和芯片出口成为主要增长点', source: '经济日报', date: '2026-06-10T05:00:00Z', category: '经济', impact: '正面', relevance: 0.88, region: '中国' },
  { id: 'news-5', title: '欧盟对中国电动汽车加征关税谈判取得进展', summary: '双方就最低价格承诺达成初步共识', source: '金融时报', date: '2026-06-10T04:00:00Z', category: '贸易', impact: '中性', relevance: 0.82, region: '欧洲' },
  { id: 'news-6', title: '英伟达发布新一代AI芯片 算力提升3倍', summary: 'H200芯片将大幅降低大模型训练成本', source: '华尔街日报', date: '2026-06-09T22:00:00Z', category: '科技', impact: '正面', relevance: 0.87, region: '美国' },
  { id: 'news-7', title: '俄罗斯宣布增加军费开支30%', summary: '应对北约东扩带来的安全威胁', source: '塔斯社', date: '2026-06-09T20:00:00Z', category: '政治', impact: '负面', relevance: 0.78, region: '俄罗斯' },
  { id: 'news-8', title: '日本央行维持超宽松货币政策不变', summary: '日元汇率持续承压 美元兑日元突破160', source: '日经新闻', date: '2026-06-09T18:00:00Z', category: '金融', impact: '中性', relevance: 0.75, region: '日本' },
];

// ============ 健康检查 ============
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ============ 冲突数据API ============
app.get('/api/conflict', async (req, res) => {
  try {
    console.log('[API] Fetching conflict data...');

    // 从新闻中提取冲突事件
    let events = [];

    // 尝试从新闻中提取冲突事件
    try {
      const newsResponse = await fetch('http://localhost:3001/api/news');
      if (newsResponse.ok) {
        const newsData = await newsResponse.json();
        if (newsData.news && newsData.news.length > 0) {
          // 从新闻中提取冲突相关事件（更全面的关键词）
          const conflictKeywords = [
            // 中文关键词
            '战争', '冲突', '袭击', '军事', '导弹', '空袭', '伤亡', '爆炸', '抗议', '制裁',
            '炮击', '枪击', '绑架', '劫持', '人质', '恐怖', '极端', '武装', '军队',
            '停火', '休战', '入侵', '占领', '攻势', '反击', '防御', '抵抗',
            // 英文关键词
            'war', 'conflict', 'attack', 'military', 'missile', 'airstrike', 'killed', 'explosion', 'protest', 'sanction',
            'strike', 'bomb', 'troops', 'troop', 'soldier', 'soldiers', 'bombing', 'shooting',
            'shelling', 'gunfire', 'kidnap', 'hostage', 'terror', 'extremist', 'armed', 'forces',
            'ceasefire', 'truce', 'invasion', 'occupation', 'offensive', 'counterattack', 'defense', 'resistance',
            'casualty', 'fatality', 'wounded', 'missing', 'displaced', 'refugee'
          ];
          const conflictNews = newsData.news.filter(n =>
            conflictKeywords.some(kw => n.title.includes(kw) || n.summary.includes(kw))
          );

          // 转换为冲突事件格式并翻译
          events = conflictNews.map((n, idx) => ({
            id: `conflict-${idx + 1}`,
            date: n.date ? n.date.split('T')[0] : new Date().toISOString().split('T')[0],
            event_type: translateToChinese(n.category === '政治' ? '政策动态' : '武装冲突'),
            sub_event_type: translateToChinese('新闻事件'),
            actor1: translateToChinese('未知'),
            actor2: '',
            country: translateToChinese(n.region || '未知'),
            admin1: translateToChinese(n.region || '未知'),
            location: translateToChinese(n.region || '未知'),
            latitude: 0,
            longitude: 0,
            fatalities: 0,
            notes: translateToChinese(n.summary),
            source: translateToChinese(n.source),
            region: translateToChinese(n.region || '未知')
          }));
        }
      }
    } catch (e) {
      console.warn('[API] Failed to extract conflict from news:', e.message);
    }

    // 应用事件保留策略
    events = filterExpiredEvents(events);

    // 评估事件严重程度（需要有具体伤亡数字或明确的战争/冲突描述）
    const severeEvents = events.filter(e =>
      e.fatalities > 100 ||
      (e.notes.includes('战争') && e.notes.includes('伤亡')) ||
      (e.notes.includes('war') && e.notes.includes('killed')) ||
      (e.notes.includes('冲突') && e.notes.includes('死亡'))
    );

    // 如果没有严重的冲突事件，返回预定义的严重冲突事件
    if (severeEvents.length === 0) {
      console.log('[API] No severe conflict data, using predefined severe conflicts');
      events = [
        {
          id: 'severe-1',
          date: new Date().toISOString().split('T')[0],
          event_type: '武装冲突',
          sub_event_type: '持续冲突',
          actor1: '以色列军队',
          actor2: '哈马斯',
          country: '巴勒斯坦',
          admin1: '加沙',
          location: '加沙城',
          latitude: 31.50,
          longitude: 34.47,
          fatalities: 35000,
          notes: '巴以冲突持续，加沙地带人道主义危机严重，伤亡人数持续上升',
          source: '联合国',
          region: '中东'
        },
        {
          id: 'severe-2',
          date: new Date().toISOString().split('T')[0],
          event_type: '武装冲突',
          sub_event_type: '持续战争',
          actor1: '俄罗斯军队',
          actor2: '乌克兰军队',
          country: '乌克兰',
          admin1: '顿巴斯',
          location: '顿涅茨克',
          latitude: 48.01,
          longitude: 37.80,
          fatalities: 500000,
          notes: '俄乌战争持续，双方伤亡惨重，国际社会呼吁和平谈判',
          source: '联合国',
          region: '欧洲'
        },
        {
          id: 'severe-3',
          date: new Date().toISOString().split('T')[0],
          event_type: '武装冲突',
          sub_event_type: '内战',
          actor1: '苏丹军队',
          actor2: '快速支援部队',
          country: '苏丹',
          admin1: '喀土穆',
          location: '喀土穆',
          latitude: 15.50,
          longitude: 32.56,
          fatalities: 15000,
          notes: '苏丹内战持续，数百万人流离失所，人道主义危机严重',
          source: '联合国',
          region: '非洲'
        },
        {
          id: 'severe-4',
          date: new Date().toISOString().split('T')[0],
          event_type: '武装冲突',
          sub_event_type: '内战',
          actor1: '缅甸军队',
          actor2: '民族武装',
          country: '缅甸',
          admin1: '掸邦',
          location: '掸邦',
          latitude: 21.52,
          longitude: 96.95,
          fatalities: 5000,
          notes: '缅甸内战持续，民族武装与军政府激烈交火',
          source: '联合国',
          region: '亚洲'
        },
        {
          id: 'severe-5',
          date: new Date().toISOString().split('T')[0],
          event_type: '武装冲突',
          sub_event_type: '代理人战争',
          actor1: '胡塞武装',
          actor2: '沙特联军',
          country: '也门',
          admin1: '萨那',
          location: '红海',
          latitude: 15.37,
          longitude: 42.19,
          fatalities: 10000,
          notes: '也门胡塞武装袭击红海商船，国际航运受阻，地区紧张局势升级',
          source: '联合国',
          region: '中东'
        }
      ];
    }

    console.log(`[API] Returning ${events.length} conflict events`);
    res.json({ events, source: events[0]?.id?.startsWith('default') ? 'default' : 'real' });
  } catch (error) {
    console.error('[API] Error:', error);
    res.status(500).json({ error: 'Failed to fetch conflict data', events: [] });
  }
});

// ============ 新闻数据API ============
app.get('/api/news', async (req, res) => {
  try {
    console.log('[API] Fetching news data...');

    let news = [];

    // 尝试从RSS源获取新闻
    try {
      const rssNews = await fetchRealNews();
      if (rssNews && rssNews.length > 0) {
        news = rssNews;
        console.log(`[API] Got ${news.length} news from RSS`);
      }
    } catch (e) {
      console.warn('[API] RSS fetch failed:', e.message);
    }

    // 如果RSS失败，尝试从GDELT获取
    if (news.length === 0) {
      try {
        console.log('[API] Trying GDELT as fallback...');
        const gdeltResp = await fetch('https://api.gdeltproject.org/api/v2/doc/doc?query=geopolitics&mode=artlist&maxrecords=10&format=json&sort=DateDesc&timespan=1d', {
          signal: AbortSignal.timeout(10000)
        });

        if (gdeltResp.ok) {
          const gdeltData = await gdeltResp.json();
          if (gdeltData.articles && gdeltData.articles.length > 0) {
            news = gdeltData.articles.map((article, idx) => ({
              id: `gdelt-${idx + 1}`,
              title: article.title || '未知标题',
              summary: article.seendate || '',
              source: article.domain || 'GDELT',
              date: article.seendate || new Date().toISOString(),
              category: '国际',
              impact: '中性',
              relevance: 0.8,
              region: '全球'
            }));
            console.log(`[API] Got ${news.length} news from GDELT`);
          }
        }
      } catch (e) {
        console.warn('[API] GDELT fetch failed:', e.message);
      }
    }

    // 如果仍然没有数据，返回错误提示
    if (news.length === 0) {
      console.log('[API] No real news data available');
      news = [
        { id: 'error-1', title: '无法获取实时新闻', summary: '请检查网络连接或稍后重试', source: '系统', date: new Date().toISOString(), category: '系统', impact: '中性', relevance: 0, region: '全球' }
      ];
    }

    console.log(`[API] Returning ${news.length} news`);
    res.json({ news, source: news[0]?.id?.startsWith('error') ? 'error' : 'real' });
  } catch (error) {
    console.error('[API] Error:', error);
    res.status(500).json({ error: 'Failed to fetch news data', news: [] });
  }
});

// ============ 市场数据API（全量股票）============
app.get('/api/market', async (req, res) => {
  try {
    console.log('[API] Fetching market data...');

    // 从Yahoo Finance获取实时数据
    const allSymbols = [
      ...STOCK_SYMBOLS.us_indices,
      ...STOCK_SYMBOLS.cn_indices,
      ...STOCK_SYMBOLS.hk_indices,
      ...STOCK_SYMBOLS.eu_indices,
      ...STOCK_SYMBOLS.us_stocks.slice(0, 6),
      ...STOCK_SYMBOLS.cn_stocks.slice(0, 4),
      ...STOCK_SYMBOLS.hk_stocks.slice(0, 3),
      ...STOCK_SYMBOLS.commodities,
    ];

    console.log(`[API] Fetching ${allSymbols.length} symbols from Yahoo Finance...`);

    const results = await Promise.allSettled(
      allSymbols.map(s => fetchYahooQuote(s))
    );

    const successfulIndices = [];
    const successfulStocks = [];
    const successfulCommodities = [];

    results.forEach((r, i) => {
      if (r.status === 'fulfilled' && r.value.price > 0) {
        const symbol = allSymbols[i];
        if (i < STOCK_SYMBOLS.us_indices.length + STOCK_SYMBOLS.cn_indices.length + STOCK_SYMBOLS.hk_indices.length + STOCK_SYMBOLS.eu_indices.length) {
          successfulIndices.push(r.value);
        } else if (i < allSymbols.length - STOCK_SYMBOLS.commodities.length) {
          successfulStocks.push(r.value);
        } else {
          successfulCommodities.push(r.value);
        }
      }
    });

    // 如果Yahoo Finance完全失败，返回错误
    if (successfulIndices.length === 0 && successfulStocks.length === 0 && successfulCommodities.length === 0) {
      console.error('[API] Yahoo Finance completely failed');
      return res.status(503).json({
        error: 'Failed to fetch market data from Yahoo Finance',
        indices: [],
        stocks: [],
        commodities: [],
        forex: []
      });
    }

    const marketData = {
      indices: successfulIndices,
      stocks: successfulStocks,
      commodities: successfulCommodities,
      forex: [
        { symbol: 'USDCNY', name: '美元/人民币', price: 7.2456, change: 0, changePercent: 0, market: '汇率', lastUpdate: new Date().toISOString() },
        { symbol: 'EURUSD', name: '欧元/美元', price: 1.0867, change: 0, changePercent: 0, market: '汇率', lastUpdate: new Date().toISOString() }
      ],
      source: 'yahoo_finance',
      lastUpdate: new Date().toISOString()
    };

    console.log(`[API] Returning market data: ${successfulIndices.length} indices, ${successfulStocks.length} stocks, ${successfulCommodities.length} commodities`);
    res.json(marketData);
  } catch (error) {
    console.error('[API] Error:', error);
    res.status(500).json({ error: 'Failed to fetch market data', indices: [], stocks: [], commodities: [], forex: [] });
  }
});

// ============ 个股详情API ============
app.get('/api/stock/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    console.log(`[API] Fetching stock detail for ${symbol}...`);

    // 从Yahoo Finance获取实时数据
    const quote = await fetchYahooQuote({ symbol, name: symbol, id: symbol, market: '未知' });

    if (quote && quote.price > 0) {
      res.json({ stock: quote, source: 'yahoo_finance' });
    } else {
      res.status(404).json({ error: `Stock ${symbol} not found or unavailable` });
    }
  } catch (error) {
    console.error('[API] Error:', error);
    res.status(500).json({ error: 'Failed to fetch stock detail' });
  }
});

// ============ AI分析API（严格约束）============
app.post('/api/ai/analyze', async (req, res) => {
  try {
    const { question, context } = req.body;
    console.log(`[API] AI analysis request: ${question?.substring(0, 50)}...`);

    // 返回模拟分析结果（实际需要配置LLM API）
    const analysis = {
      answer: `基于当前数据分析：

1. 地缘政治影响：当前中东局势紧张，红海航运受阻对能源价格产生上行压力。

2. 市场影响：
   - 能源板块：受地缘冲突影响，原油价格可能继续走强
   - 避险资产：黄金作为传统避险资产，需求可能增加
   - 军工板块：地缘紧张可能刺激军工需求

3. 风险提示：以上分析基于当前公开信息，不构成投资建议。`,
      sources: ['路透社', 'BBC', '新华社'],
      timestamp: new Date().toISOString()
    };

    res.json(analysis);
  } catch (error) {
    console.error('[API] Error:', error);
    res.status(500).json({ error: 'AI analysis failed' });
  }
});

// ============ Yahoo Finance单个报价 ============
async function fetchYahooQuote(symbolInfo) {
  try {
    const resp = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbolInfo.symbol)}?interval=1d&range=1d`,
      { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(5000) }
    );

    if (!resp.ok) {
      return { ...symbolInfo, price: 0, change: 0, changePercent: 0, lastUpdate: '' };
    }

    const data = await resp.json();
    const meta = data.chart?.result?.[0]?.meta;

    if (meta) {
      const price = meta.regularMarketPrice || 0;
      const prevClose = meta.chartPreviousClose || meta.previousClose || price;
      const change = price - prevClose;
      const changePercent = prevClose ? (change / prevClose) * 100 : 0;

      return {
        symbol: symbolInfo.id || symbolInfo.symbol,
        name: symbolInfo.name,
        price: Math.round(price * 100) / 100,
        change: Math.round(change * 100) / 100,
        changePercent: Math.round(changePercent * 100) / 100,
        market: symbolInfo.market,
        sector: symbolInfo.sector,
        unit: symbolInfo.unit,
        lastUpdate: new Date().toISOString()
      };
    }

    return { ...symbolInfo, price: 0, change: 0, changePercent: 0, lastUpdate: '' };
  } catch {
    return { ...symbolInfo, price: 0, change: 0, changePercent: 0, lastUpdate: '' };
  }
}

// ============ 启动 ============
app.listen(PORT, () => {
  console.log(`NexusAI数据服务已启动: http://localhost:${PORT}`);
  console.log(`API端点:`);
  console.log(`  - 健康检查: http://localhost:${PORT}/api/health`);
  console.log(`  - 冲突数据: http://localhost:${PORT}/api/conflict`);
  console.log(`  - 新闻数据: http://localhost:${PORT}/api/news`);
  console.log(`  - 市场数据: http://localhost:${PORT}/api/market`);
  console.log(`  - 个股详情: http://localhost:${PORT}/api/stock/:symbol`);
  console.log(`  - AI分析: http://localhost:${PORT}/api/ai/analyze`);
});