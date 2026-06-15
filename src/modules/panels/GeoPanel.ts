/**
 * 态势感知右侧面板
 */

import { nexusStore, type NexusState, type MarketData } from '../../store/useNexusStore';
import type { EconomicNews, StockRecommendation } from '../../types';

type TabType = 'market' | 'prediction' | 'intel';

export class GeoPanelRenderer {
  render(el: HTMLElement, state: NexusState) {
    const activeTab = state.activeRightTab || 'market';

    let html = `
      <div class="glass-panel" style="border-radius:var(--radius-xl);overflow:hidden;display:flex;flex-direction:column;max-height:calc(100vh - 100px);width:100%;max-width:100%;box-sizing:border-box">
        ${this.renderTabs(activeTab)}
        <div style="flex:1;overflow-y:auto;overflow-x:hidden;padding:16px;word-break:break-word;box-sizing:border-box">
    `;

    switch (activeTab) {
      case 'market':
        html += this.renderMarketContent(state.marketData);
        break;
      case 'prediction':
        html += this.renderPredictionContent(state);
        break;
      case 'intel':
        html += this.renderIntelContent(state.newsTimeline);
        break;
    }

    html += `</div></div>`;
    el.innerHTML = html;

    this.bindTabEvents(el);
  }

  private renderTabs(activeTab: TabType): string {
    const tabs = [
      { key: 'market', label: '宏观大盘' },
      { key: 'prediction', label: '投资预测' },
      { key: 'intel', label: '情报流' }
    ];

    return `
      <div style="display:flex;border-bottom:1px solid rgba(255,255,255,0.1);background:rgba(0,0,0,0.2);flex-shrink:0">
        ${tabs.map(tab => `
          <button class="nexus-tab-btn ${activeTab === tab.key ? 'active' : ''}" data-tab="${tab.key}" style="
            flex:1;padding:12px 8px;font-family:var(--font-label);font-size:12px;font-weight:600;border:none;cursor:pointer;transition:all 0.2s;
            border-bottom:2px solid ${activeTab === tab.key ? 'var(--nexus-primary)' : 'transparent'};
            background:${activeTab === tab.key ? 'rgba(192,193,255,0.1)' : 'transparent'};
            color:${activeTab === tab.key ? 'var(--nexus-primary)' : 'var(--nexus-on-surface-variant)'}
          ">${tab.label}</button>
        `).join('')}
      </div>
    `;
  }

  private renderMarketContent(market: MarketData): string {
    if (!market.indices || market.indices.length === 0) {
      return `<div style="text-align:center;padding:40px;color:var(--nexus-on-surface-variant)">暂无市场数据，请检查后端服务</div>`;
    }

    let html = '';

    // 全球股指
    html += `<div style="margin-bottom:16px">
      <span class="nexus-data-label" style="margin-bottom:8px;display:block;font-weight:600">全球股指</span>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        ${market.indices.map(idx => this.renderMarketCard(idx)).join('')}
      </div>
    </div>`;

    // 大宗商品
    if (market.commodities && market.commodities.length > 0) {
      html += `<div style="margin-bottom:16px">
        <span class="nexus-data-label" style="margin-bottom:8px;display:block;font-weight:600">大宗商品</span>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          ${market.commodities.map(idx => this.renderMarketCard(idx)).join('')}
        </div>
      </div>`;
    }

    // 汇率
    if (market.forex && market.forex.length > 0) {
      html += `<div>
        <span class="nexus-data-label" style="margin-bottom:8px;display:block;font-weight:600">汇率</span>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
          ${market.forex.map(idx => this.renderMarketCard(idx)).join('')}
        </div>
      </div>`;
    }

    return html;
  }

  private renderMarketCard(idx: { name: string; price: number; change: number; changePercent: number }): string {
    const cls = idx.changePercent > 0 ? 'positive' : idx.changePercent < 0 ? 'negative' : 'neutral';
    return `
      <div class="nexus-data-card glass-card" style="padding:12px">
        <span style="font-size:11px;color:var(--nexus-on-surface-variant);display:block;margin-bottom:4px">${idx.name}</span>
        <span style="font-size:18px;font-weight:600;color:var(--nexus-${cls === 'positive' ? 'primary' : cls === 'negative' ? 'error' : 'on-surface'});display:block">${idx.price.toFixed(2)}</span>
        <span style="font-size:11px;color:var(--nexus-${cls === 'positive' ? 'primary' : cls === 'negative' ? 'error' : 'on-surface-variant'})">${idx.change >= 0 ? '+' : ''}${idx.change.toFixed(2)} (${idx.changePercent >= 0 ? '+' : ''}${idx.changePercent.toFixed(2)}%)</span>
      </div>
    `;
  }

  private renderPredictionContent(state: NexusState): string {
    const events = state.events;
    const riskScore = Math.min(100, Math.floor(events.reduce((s, e) => s + e.fatalities, 0) / 10));
    const recommendations = state.stockRecommendations;

    let html = `
      <div class="nexus-data-card glass-card" style="border-left:4px solid ${riskScore > 60 ? 'var(--nexus-error)' : riskScore > 30 ? 'var(--nexus-tertiary)' : 'var(--nexus-primary)'};margin-bottom:16px">
        <span class="nexus-data-label">地缘政治风险指数</span>
        <span style="font-size:24px;font-weight:700;color:var(--nexus-${riskScore > 60 ? 'error' : riskScore > 30 ? 'tertiary' : 'primary'})">${riskScore}/100</span>
        <div class="nexus-prob-bar" style="margin-top:8px">
          <div class="nexus-prob-fill" style="width:${riskScore}%;background:${riskScore > 60 ? 'var(--nexus-error)' : riskScore > 30 ? 'var(--nexus-tertiary)' : 'var(--nexus-primary)'}"></div>
        </div>
      </div>
    `;

    html += `<div style="margin-bottom:16px"><span class="nexus-data-label" style="margin-bottom:12px;display:block;font-weight:600">AI 股票推荐</span>`;

    if (recommendations.length > 0) {
      html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">`;
      recommendations.slice(0, 6).forEach(rec => {
        html += this.renderRecommendationCard(rec);
      });
      html += `</div>`;
    } else {
      html += `<div style="text-align:center;padding:20px;color:var(--nexus-on-surface-variant)">暂无推荐，请先配置AI API</div>`;
    }

    html += `</div>`;
    html += `<div style="font-size:10px;color:var(--nexus-on-surface-variant);opacity:0.5;padding:8px;border-top:1px solid rgba(255,255,255,0.05);margin-top:12px">以上推荐基于历史数据统计分析，不构成投资建议。</div>`;

    return html;
  }

  private renderRecommendationCard(rec: StockRecommendation): string {
    const borderColor = rec.action === 'BUY' ? '#22c55e' : rec.action === 'SELL' ? '#ef4444' : '#f59e0b';
    const actionText = rec.action === 'BUY' ? '看多' : rec.action === 'SELL' ? '看空' : '持有';
    const trendIcon = rec.action === 'BUY' ? '↑' : rec.action === 'SELL' ? '↓' : '→';

    return `
      <div class="glass-card" style="border-left:3px solid ${borderColor};padding:12px;border-radius:var(--radius-md);cursor:pointer">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-size:16px;font-weight:700;color:var(--nexus-on-surface)">${rec.symbol}</span>
          <span style="font-size:18px;color:${borderColor}">${trendIcon}</span>
        </div>
        <span style="font-size:11px;color:var(--nexus-on-surface-variant);display:block;margin-bottom:6px">${rec.name} · ${rec.sector}</span>
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px">
          <span style="font-size:11px;padding:2px 8px;border-radius:4px;background:${borderColor}22;color:${borderColor};font-weight:600">${actionText}</span>
          <span style="font-size:10px;color:var(--nexus-on-surface-variant)">置信度 ${Math.round(rec.confidence * 100)}%</span>
        </div>
        <p style="font-size:12px;color:var(--nexus-on-surface);margin:0;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${rec.reason}</p>
      </div>
    `;
  }

  private renderIntelContent(news: EconomicNews[]): string {
    if (news.length === 0) {
      return `<div style="text-align:center;padding:40px;color:var(--nexus-on-surface-variant)">暂无情报数据</div>`;
    }

    let html = `<div style="position:relative">`;
    html += `<div style="position:absolute;left:15px;top:0;bottom:0;width:1px;background:rgba(255,255,255,0.1);z-index:0"></div>`;

    news.slice(0, 20).forEach(item => {
      html += this.renderIntelItem(item);
    });

    html += `</div>`;
    return html;
  }

  private renderIntelItem(item: EconomicNews): string {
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

  private bindTabEvents(el: HTMLElement) {
    el.querySelectorAll('.nexus-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = (btn as HTMLElement).dataset.tab as TabType;
        if (tab) {
          nexusStore.setRightTab(tab);
        }
      });
    });
  }
}

export const geoPanelRenderer = new GeoPanelRenderer();
