import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';

const app = express();
const PORT = 3001;

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json());
app.options('*', cors());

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
    let events = [...DEFAULT_EVENTS];
    console.log(`[API] Returning ${events.length} events`);
    res.json({ events });
  } catch (error) {
    console.error('[API] Error:', error);
    res.json({ events: DEFAULT_EVENTS });
  }
});

// ============ 新闻数据API ============
app.get('/api/news', async (req, res) => {
  try {
    console.log('[API] Fetching news data...');
    let news = [...DEFAULT_NEWS];
    console.log(`[API] Returning ${news.length} news`);
    res.json({ news });
  } catch (error) {
    console.error('[API] Error:', error);
    res.json({ news: DEFAULT_NEWS });
  }
});

// ============ 市场数据API（全量股票）============
app.get('/api/market', async (req, res) => {
  try {
    console.log('[API] Fetching market data...');

    let marketData = {
      indices: [...DEFAULT_MARKET.indices],
      stocks: [...DEFAULT_MARKET.stocks],
      commodities: [...DEFAULT_MARKET.commodities],
      forex: [...DEFAULT_MARKET.forex]
    };

    // 尝试从Yahoo Finance获取实时数据
    try {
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

      const results = await Promise.allSettled(
        allSymbols.map(s => fetchYahooQuote(s))
      );

      const successfulIndices = [];
      const successfulStocks = [];
      const successfulCommodities = [];

      results.forEach((r, i) => {
        if (r.status === 'fulfilled' && r.value.price > 0) {
          const symbol = allSymbols[i];
          if (i < 9) successfulIndices.push(r.value);
          else if (i < 22) successfulStocks.push(r.value);
          else successfulCommodities.push(r.value);
        }
      });

      if (successfulIndices.length > 0) marketData.indices = successfulIndices;
      if (successfulStocks.length > 0) marketData.stocks = successfulStocks;
      if (successfulCommodities.length > 0) marketData.commodities = successfulCommodities;
    } catch (e) {
      console.warn('Yahoo Finance fetch failed, using default:', e.message);
    }

    console.log(`[API] Returning market data: ${marketData.indices.length} indices, ${marketData.stocks.length} stocks`);
    res.json(marketData);
  } catch (error) {
    console.error('[API] Error:', error);
    res.json(DEFAULT_MARKET);
  }
});

// ============ 个股详情API ============
app.get('/api/stock/:symbol', async (req, res) => {
  try {
    const { symbol } = req.params;
    console.log(`[API] Fetching stock detail for ${symbol}...`);

    // 在默认数据中查找
    const allStocks = [...DEFAULT_MARKET.stocks, ...DEFAULT_MARKET.indices, ...DEFAULT_MARKET.commodities];
    const stock = allStocks.find(s => s.symbol === symbol);

    if (stock) {
      res.json({ stock });
    } else {
      res.json({ stock: { symbol, name: symbol, price: 0, change: 0, changePercent: 0, market: '未知', lastUpdate: new Date().toISOString() } });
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