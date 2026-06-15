/**
 * NexusAI 新闻爬取服务 - 基于 World Monitor 设计思路
 * 使用真实的 RSS 源爬取新闻
 */

import fetch from 'node-fetch';
import { parseString } from 'xml2js';

// ============ 新闻源配置（基于 World Monitor 的 RSS 源）============
const NEWS_FEEDS = {
  // 经济/金融新闻
  finance: [
    { name: 'Reuters Business', url: 'https://feeds.reuters.com/reuters/businessNews', category: '经济' },
    { name: 'CNBC', url: 'https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114', category: '经济' },
    { name: 'MarketWatch', url: 'https://feeds.marketwatch.com/marketwatch/topstories/', category: '金融' },
    { name: 'Yahoo Finance', url: 'https://finance.yahoo.com/news/rssindex', category: '金融' },
    { name: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml', category: '经济' },
  ],

  // 科技新闻
  tech: [
    { name: 'TechCrunch', url: 'https://techcrunch.com/feed/', category: '科技' },
    { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index', category: '科技' },
    { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', category: '科技' },
    { name: 'Hacker News', url: 'https://hnrss.org/frontpage', category: '科技' },
  ],

  // 国际新闻
  world: [
    { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', category: '国际' },
    { name: 'Al Jazeera', url: 'https://www.aljazeera.com/xml/rss/all.xml', category: '国际' },
    { name: 'NPR World', url: 'https://feeds.npr.org/1004/rss.xml', category: '国际' },
  ],

  // 地缘政治
  geopolitical: [
    { name: 'Foreign Policy', url: 'https://foreignpolicy.com/feed/', category: '政治' },
    { name: 'Defense One', url: 'https://www.defenseone.com/rss/', category: '军事' },
    { name: 'The Diplomat', url: 'https://thediplomat.com/feed/', category: '亚洲' },
  ]
};

// ============ RSS 解析器 ============
async function parseRSSFeed(feedUrl: string): Promise<any[]> {
  try {
    const response = await fetch(feedUrl, {
      signal: AbortSignal.timeout(10000),
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NexusAI/1.0)'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const xml = await response.text();

    return new Promise((resolve, reject) => {
      parseString(xml, (err, result) => {
        if (err) {
          reject(err);
          return;
        }

        try {
          const items = result?.rss?.channel?.[0]?.item || [];
          const news = items.map((item: any, idx: number) => ({
            id: `rss-${Date.now()}-${idx}`,
            title: item.title?.[0] || 'No title',
            summary: item.description?.[0]?.substring(0, 200) || '',
            link: item.link?.[0] || '',
            pubDate: item.pubDate?.[0] || new Date().toISOString(),
            source: item.source?.[0] || feedUrl
          }));
          resolve(news);
        } catch (e) {
          reject(e);
        }
      });
    });
  } catch (error) {
    console.warn(`Failed to fetch RSS from ${feedUrl}:`, error.message);
    return [];
  }
}

// ============ 新闻爬取主函数 ============
export async function fetchRealNews(category: string = 'all'): Promise<any[]> {
  console.log(`[News] Fetching real news for category: ${category}`);

  let feeds: Array<{name: string; url: string; category: string}>;

  if (category === 'all') {
    // 获取所有分类的源
    feeds = Object.values(NEWS_FEEDS).flat();
  } else {
    // 获取指定分类的源
    feeds = NEWS_FEEDS[category as keyof typeof NEWS_FEEDS] || NEWS_FEEDS.finance;
  }

  console.log(`[News] Fetching from ${feeds.length} RSS feeds...`);

  // 并行获取所有源
  const results = await Promise.allSettled(
    feeds.map(feed =>
      parseRSSFeed(feed.url).then(items => ({
        source: feed.name,
        category: feed.category,
        items
      }))
    )
  );

  // 合并结果
  const allNews: any[] = [];
  let successCount = 0;

  results.forEach((result, idx) => {
    if (result.status === 'fulfilled' && result.value.items.length > 0) {
      successCount++;
      const feedNews = result.value.items.map((item: any) => ({
        ...item,
        category: result.value.category,
        source: result.value.source,
        fetchedAt: new Date().toISOString()
      }));
      allNews.push(...feedNews);
    }
  });

  // 按发布时间排序（最新的在前）
  allNews.sort((a, b) =>
    new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );

  console.log(`[News] ✓ Fetched ${allNews.length} news from ${successCount}/${feeds.length} sources`);

  // 去重（基于标题）
  const uniqueNews = allNews.filter((item, index, self) =>
    index === self.findIndex(t => t.title === item.title)
  );

  console.log(`[News] ✓ ${uniqueNews.length} unique news items after deduplication`);

  return uniqueNews.slice(0, 50); // 限制返回50条
}

// ============ 快速新闻获取（只获取主要源）============
export async function fetchQuickNews(): Promise<any[]> {
  const quickFeeds = [
    NEWS_FEEDS.finance[0], // Reuters
    NEWS_FEEDS.finance[1], // CNBC
    NEWS_FEEDS.finance[4], // BBC Business
    NEWS_FEEDS.world[0],   // BBC World
  ];

  console.log(`[News] Quick fetch from ${quickFeeds.length} primary sources...`);

  const results = await Promise.allSettled(
    quickFeeds.map(feed =>
      parseRSSFeed(feed.url).then(items => ({
        source: feed.name,
        category: feed.category,
        items
      }))
    )
  );

  const allNews: any[] = [];
  results.forEach(result => {
    if (result.status === 'fulfilled') {
      allNews.push(...result.value.items.map(item => ({
        ...item,
        category: result.value.category,
        source: result.value.source
      })));
    }
  });

  return allNews.sort((a, b) =>
    new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  ).slice(0, 20);
}
