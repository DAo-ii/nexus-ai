// NexusAI 底部新闻滚动条
// 严格遵循 nexusai_6/code.html 设计

import type { EconomicNews, ConflictEvent } from '../types';

// ============ 创建底部滚动条HTML ============
export function createBottomTicker(): string {
  return `
    <footer class="nexus-ticker">
      <div class="ticker-wrap" style="height:100%;display:flex;align-items:center">
        <div id="ticker-content" class="ticker" style="font-family:var(--font-body);font-size:14px;color:var(--nexus-on-surface-variant);padding:0 16px"></div>
      </div>
    </footer>
  `;
}

// ============ 渲染滚动内容 ============
export function renderTicker(events: ConflictEvent[], news: EconomicNews[]): void {
  const el = document.getElementById('ticker-content');
  if (!el) return;

  const items: string[] = [];

  // 系统状态
  items.push(`<span style="color:var(--nexus-primary);margin:0 32px">NEXUS AI 系统状态：正常运行</span>`);

  // 高风险事件
  const highRisk = events.filter(e => e.fatalities >= 10).slice(0, 3);
  highRisk.forEach(ev => {
    items.push(`<span style="color:var(--nexus-error);margin:0 32px">警报：${ev.country} ${ev.location} 伤亡${ev.fatalities}人</span>`);
  });

  // 最新新闻
  const latestNews = news.slice(0, 5);
  latestNews.forEach(n => {
    const color = n.impact === '负面' ? 'var(--nexus-error)' : n.impact === '正面' ? 'var(--nexus-primary)' : 'var(--nexus-on-surface)';
    items.push(`<span style="color:${color};margin:0 32px">${n.title}</span>`);
  });

  // 市场数据占位
  items.push(`<span style="color:var(--nexus-tertiary);margin:0 32px">市场快讯：数据加载中...</span>`);

  // 重复一次以实现无缝滚动
  items.push(...items);

  el.innerHTML = items.join('<span style="margin:0 16px;color:rgba(255,255,255,0.3)">|</span>');
}
