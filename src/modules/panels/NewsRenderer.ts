/**
 * 新闻面板渲染器
 */

import { nexusStore, type NexusState } from '../../store/useNexusStore';
import type { EconomicNews } from '../../types';

export class NewsRenderer {
  render(el: HTMLElement, state: NexusState) {
    const news = state.newsTimeline;

    el.innerHTML = `
      <div style="max-width:800px;margin:0 auto">
        <h2 style="font-family:var(--font-headline);font-size:20px;font-weight:600;color:var(--nexus-on-surface);margin:0 0 16px">实时情报流</h2>
        ${this.renderNewsList(news)}
      </div>
    `;
  }

  private renderNewsList(news: EconomicNews[]): string {
    if (news.length === 0) {
      return `<div style="text-align:center;padding:40px;color:var(--nexus-on-surface-variant)">暂无新闻数据</div>`;
    }

    let html = `<div style="position:relative">`;
    html += `<div style="position:absolute;left:15px;top:0;bottom:0;width:1px;background:rgba(255,255,255,0.1);z-index:0"></div>`;

    news.slice(0, 20).forEach(item => {
      html += this.renderNewsItem(item);
    });

    html += `</div>`;
    return html;
  }

  private renderNewsItem(item: EconomicNews): string {
    const impactCls = item.impact === '负面' ? 'error' : item.impact === '正面' ? 'primary' : 'tertiary';
    const impactText = item.impact === '负面' ? '利空' : item.impact === '正面' ? '利多' : '中性';
    const time = new Date(item.date).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

    return `
      <div class="nexus-intel-item" data-id="${item.id}" style="cursor:pointer;display:flex;gap:12px;padding:10px;border-radius:var(--radius-md);transition:background 0.2s;position:relative;z-index:1">
        <div style="width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex-shrink:0;background:rgba(${impactCls === 'error' ? '255,180,171' : impactCls === 'primary' ? '192,193,255' : '255,183,131'},0.2);border:1px solid rgba(${impactCls === 'error' ? '255,180,171' : impactCls === 'primary' ? '192,193,255' : '255,183,131'},0.3);color:var(--nexus-${impactCls})">
          ${item.impact === '负面' ? '!' : item.impact === '正面' ? '+' : '~'}
        </div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <span style="font-size:11px;color:var(--nexus-on-surface-variant)">${time} · ${item.category}</span>
            <span style="font-size:10px;padding:2px 6px;border-radius:4px;background:rgba(${impactCls === 'error' ? '255,180,171' : impactCls === 'primary' ? '192,193,255' : '255,183,131'},0.2);color:var(--nexus-${impactCls})">${impactText}</span>
          </div>
          <p style="font-size:13px;color:var(--nexus-on-surface);margin:0;line-height:1.4">${item.title}</p>
          <span style="font-size:11px;color:var(--nexus-on-surface-variant);opacity:0.7">来源: ${item.source}${item.region ? ` · ${item.region}` : ''}</span>
        </div>
      </div>
    `;
  }
}

export const newsRenderer = new NewsRenderer();
