/**
 * 底部滚动条渲染器
 */

import { nexusStore, type NexusState } from '../store/useNexusStore';

export class TickerRenderer {
  render(state: NexusState) {
    const el = document.getElementById('ticker-content');
    if (!el) return;

    const events = state.events;
    const news = state.newsTimeline;

    const items: string[] = [];

    // 系统状态
    items.push(`<span style="color:var(--nexus-primary);margin:0 32px">NEXUS AI 系统状态：正常运行</span>`);

    // 高风险事件警报
    events
      .filter(e => e.fatalities >= 10)
      .slice(0, 3)
      .forEach(ev => {
        items.push(`<span style="color:var(--nexus-error);margin:0 32px">警报：${ev.country} ${ev.location} ${ev.notes}</span>`);
      });

    // 新闻滚动
    news.slice(0, 5).forEach(n => {
      const color = n.impact === '负面' ? 'var(--nexus-error)' :
                    n.impact === '正面' ? 'var(--nexus-primary)' :
                    'var(--nexus-on-surface)';
      items.push(`<span style="color:${color};margin:0 32px">${n.title}</span>`);
    });

    // 循环显示
    items.push(...items);
    el.innerHTML = items.join('<span style="margin:0 16px;color:rgba(255,255,255,0.3)">|</span>');
  }
}

export const tickerRenderer = new TickerRenderer();
