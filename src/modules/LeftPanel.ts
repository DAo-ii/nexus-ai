/**
 * 左侧面板渲染器
 * 负责渲染态势雷达面板 - 整合所有信息流
 */

import { nexusStore, type NexusState } from '../store/useNexusStore';
import type { ConflictEvent, EconomicNews } from '../types';
import { mapModule } from './MapModule';

export class LeftPanelRenderer {
  render(state: NexusState) {
    const el = document.getElementById('left-panel-content');
    if (!el) return;

    if (state.activeView !== 'geo') {
      el.innerHTML = '';
      return;
    }

    // 获取所有数据
    const events = state.events;
    const news = state.newsTimeline || [];
    const marketData = state.marketData;

    // 如果没有任何数据，显示空状态
    if (events.length === 0 && news.length === 0 && !marketData) {
      el.innerHTML = this.getEmptyState();
      return;
    }

    // 渲染完整内容
    el.innerHTML = this.renderContent(events, news, marketData);
    this.bindEvents(el, events);
  }

  private getEmptyState(): string {
    return `
      <div class="glass-panel" style="border-radius:var(--radius-xl);padding:var(--gutter);text-align:center">
        <p style="color:var(--nexus-on-surface-variant);font-size:14px">暂无数据</p>
        <p style="color:var(--nexus-on-surface-variant);font-size:12px;margin-top:8px">正在加载信息流...</p>
      </div>
    `;
  }

  private renderContent(events: ConflictEvent[], news: EconomicNews[], marketData: any): string {
    let html = `
      <div class="glass-panel" style="border-radius:var(--radius-xl);padding:var(--gutter);display:flex;flex-direction:column;gap:var(--gutter)">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:8px">
          <h2 style="font-family:var(--font-headline);font-size:var(--text-headline-md);font-weight:500;color:var(--nexus-on-surface);margin:0">态势雷达</h2>
          <span style="color:var(--nexus-primary);font-size:20px">◎</span>
        </div>
    `;

    // 1. 冲突事件（显示所有5个）
    if (events.length > 0) {
      html += this.renderConflictSection(events);
    }

    // 2. 最新新闻
    if (news.length > 0) {
      html += this.renderNewsSection(news);
    }

    // 3. 市场动态
    if (marketData) {
      html += this.renderMarketSection(marketData);
    }

    // 4. 热点地区统计
    if (events.length > 0) {
      html += this.renderHotspotSection(events);
    }

    html += `</div>`;
    return html;
  }

  private renderConflictSection(events: ConflictEvent[]): string {
    // 显示所有冲突事件（最多5个）
    const allEvents = [...events].slice(0, 5);

    let html = `
      <div style="border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:12px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
          <span style="font-size:16px">⚔️</span>
          <span style="font-family:var(--font-label);font-size:var(--text-label-sm);font-weight:600;color:var(--nexus-on-surface)">
            冲突事件 <span style="color:var(--nexus-error)">(${events.length})</span>
          </span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
    `;

    allEvents.forEach(ev => {
      html += this.renderAlertItem(ev);
    });

    html += `</div></div>`;
    return html;
  }

  private renderNewsSection(news: EconomicNews[]): string {
    const recentNews = news.slice(0, 3);

    let html = `
      <div style="border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:12px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
          <span style="font-size:16px">📰</span>
          <span style="font-family:var(--font-label);font-size:var(--text-label-sm);font-weight:600;color:var(--nexus-on-surface)">
            最新新闻 <span style="color:var(--nexus-primary)">(${news.length})</span>
          </span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
    `;

    recentNews.forEach(item => {
      html += `
        <div class="glass-card" style="padding:10px;cursor:pointer" onclick="window.nexusStore?.selectNews?.('${item.id}')">
          <div style="display:flex;align-items:start;gap:8px">
            <span style="font-size:12px;margin-top:2px">${this.getNewsIcon(item.category)}</span>
            <div style="flex:1;min-width:0">
              <p style="font-family:var(--font-body);font-size:13px;color:var(--nexus-on-surface);margin:0;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">
                ${item.title}
              </p>
              <div style="display:flex;align-items:center;gap:8px;margin-top:4px">
                <span style="font-size:11px;color:var(--nexus-on-surface-variant)">${item.source}</span>
                <span style="font-size:11px;color:var(--nexus-on-surface-variant)">·</span>
                <span style="font-size:11px;color:var(--nexus-on-surface-variant)">${this.getImpactLabel(item.impact)}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    html += `</div></div>`;
    return html;
  }

  private renderMarketSection(marketData: any): string {
    const indices = marketData.indices || [];

    if (indices.length === 0) return '';

    let html = `
      <div style="border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:12px">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
          <span style="font-size:16px">📈</span>
          <span style="font-family:var(--font-label);font-size:var(--text-label-sm);font-weight:600;color:var(--nexus-on-surface)">
            市场动态
          </span>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
    `;

    indices.slice(0, 4).forEach((index: any) => {
      const changeColor = index.changePercent >= 0 ? 'var(--nexus-success)' : 'var(--nexus-error)';
      const changeIcon = index.changePercent >= 0 ? '↑' : '↓';

      html += `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;background:rgba(255,255,255,0.03);border-radius:8px">
          <span style="font-family:var(--font-body);font-size:13px;color:var(--nexus-on-surface)">${index.name || index.symbol}</span>
          <div style="display:flex;align-items:center;gap:8px">
            <span style="font-family:var(--font-data);font-size:13px;color:var(--nexus-on-surface)">${index.price?.toFixed(2)}</span>
            <span style="font-family:var(--font-data);font-size:12px;color:${changeColor}">
              ${changeIcon} ${Math.abs(index.changePercent || 0).toFixed(2)}%
            </span>
          </div>
        </div>
      `;
    });

    html += `</div></div>`;
    return html;
  }

  private renderHotspotSection(events: ConflictEvent[]): string {
    // 按地区分组统计
    const regionStats: Record<string, { count: number; fatalities: number }> = {};
    events.forEach(e => {
      if (!regionStats[e.region]) regionStats[e.region] = { count: 0, fatalities: 0 };
      regionStats[e.region].count++;
      regionStats[e.region].fatalities += e.fatalities;
    });

    const topRegions = Object.entries(regionStats)
      .sort((a, b) => b[1].fatalities - a[1].fatalities)
      .slice(0, 3);

    if (topRegions.length === 0) return '';

    let html = `
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">
          <span style="font-size:16px">🗺️</span>
          <span style="font-family:var(--font-label);font-size:var(--text-label-sm);font-weight:600;color:var(--nexus-on-surface)">
            热点地区
          </span>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
    `;

    topRegions.forEach(([region, stats]) => {
      html += `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05)">
          <span style="font-family:var(--font-body);font-size:13px;color:var(--nexus-on-surface)">${region}</span>
          <span style="font-family:var(--font-data);font-size:12px;color:var(--nexus-error)">${stats.count}起 · ${stats.fatalities}人伤亡</span>
        </div>
      `;
    });

    html += `</div></div>`;
    return html;
  }

  private renderAlertItem(ev: ConflictEvent): string {
    const riskLevel = ev.fatalities >= 20 ? 'error' : ev.fatalities >= 10 ? 'tertiary' : 'primary';
    const riskText = ev.fatalities >= 20 ? '严重风险' : ev.fatalities >= 10 ? '高风险' : '中等风险';
    const eventTypeIcon = this.getEventTypeIcon(ev.event_type);

    return `
      <div class="nexus-alert-item glass-card ${riskLevel}" data-id="${ev.id}" style="cursor:pointer">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
          <div class="nexus-alert-dot ${riskLevel} pulse-dot"></div>
          <span style="font-family:var(--font-label);font-size:var(--text-label-sm);font-weight:600;color:var(--nexus-${riskLevel})">
            ${eventTypeIcon} ${riskText} · ${ev.region}
          </span>
        </div>
        <p style="font-family:var(--font-body);font-size:13px;color:var(--nexus-on-surface);margin:0;line-height:1.4">
          <strong>${ev.country} ${ev.location}</strong>：${ev.sub_event_type}，${ev.fatalities > 0 ? '伤亡' + ev.fatalities + '人' : '无伤亡'}
        </p>
        <p style="font-size:11px;color:var(--nexus-on-surface-variant);margin:4px 0 0;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${ev.notes}</p>
      </div>
    `;
  }

  private getEventTypeIcon(eventType: string): string {
    switch (eventType) {
      case '科技突破': return '🔬';
      case '政策动态': return '📋';
      case '爆炸袭击': return '💥';
      case '暴力事件': return '⚠️';
      case '抗议示威': return '✊';
      default: return '⚔️';
    }
  }

  private getNewsIcon(category: string): string {
    switch (category) {
      case '政治': return '🏛️';
      case '经济': return '💹';
      case '金融': return '🏦';
      case '贸易': return '🚢';
      case '能源': return '⚡';
      case '科技': return '💻';
      default: return '📰';
    }
  }

  private getImpactLabel(impact: string): string {
    switch (impact) {
      case '正面': return '🟢 正面影响';
      case '负面': return '🔴 负面影响';
      case '中性': return '⚪ 中性';
      default: return '';
    }
  }

  private bindEvents(el: HTMLElement, events: ConflictEvent[]) {
    el.querySelectorAll('.nexus-alert-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = (item as HTMLElement).dataset.id;
        const event = events.find(e => e.id === id);
        if (event) {
          // 选中事件
          nexusStore.selectEvent(event);

          // 跳转到地图对应位置
          if (event.latitude && event.longitude) {
            mapModule.flyTo(event.longitude, event.latitude, 8);
          }

          // 显示事件详情
          mapModule.showEventDetails(event);
        }
      });
    });
  }
}

export const leftPanelRenderer = new LeftPanelRenderer();
