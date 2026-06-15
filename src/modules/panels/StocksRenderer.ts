/**
 * 资产配置面板渲染器
 */

import { nexusStore, type NexusState, type MarketData } from '../../store/useNexusStore';

interface StockData {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  lastUpdate: string;
  market: string;
  sector?: string;
}

export class StocksRenderer {
  render(el: HTMLElement, state: NexusState) {
    const market = state.marketData;
    const stocks = (market as any).stocks || [];

    const usStocks = stocks.filter((s: StockData) => s.market === '美股');
    const cnStocks = stocks.filter((s: StockData) => s.market === 'A股');
    const hkStocks = stocks.filter((s: StockData) => s.market === '港股');

    el.innerHTML = `
      <div style="width:100%;box-sizing:border-box">
        <h2 style="font-family:var(--font-headline);font-size:20px;font-weight:600;color:var(--nexus-on-surface);margin:0 0 16px">全球市场概览</h2>
        ${this.renderMarketOverview(market)}

        ${usStocks.length > 0 ? this.renderStockSection('🇺🇸 美股核心标的', usStocks) : ''}
        ${cnStocks.length > 0 ? this.renderStockSection('🇨🇳 A股核心标的', cnStocks) : ''}
        ${hkStocks.length > 0 ? this.renderStockSection('🇭🇰 港股核心标的', hkStocks) : ''}
      </div>
    `;

    this.bindCardEvents(el, stocks);
  }

  private renderMarketOverview(market: MarketData): string {
    if (!market.indices || market.indices.length === 0) {
      return `<div style="text-align:center;padding:20px;color:var(--nexus-on-surface-variant)">暂无市场数据</div>`;
    }

    let html = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:24px">`;
    market.indices.forEach(idx => {
      const cls = idx.changePercent > 0 ? 'positive' : idx.changePercent < 0 ? 'negative' : 'neutral';
      html += `
        <div class="nexus-data-card glass-card" style="padding:12px">
          <span style="font-size:11px;color:var(--nexus-on-surface-variant);display:block;margin-bottom:4px">${idx.name}</span>
          <span style="font-size:18px;font-weight:600;color:var(--nexus-${cls === 'positive' ? 'primary' : cls === 'negative' ? 'error' : 'on-surface'});display:block">${idx.price.toFixed(2)}</span>
          <span style="font-size:11px;color:var(--nexus-${cls === 'positive' ? 'primary' : cls === 'negative' ? 'error' : 'on-surface-variant'})">${idx.changePercent >= 0 ? '+' : ''}${idx.changePercent.toFixed(2)}%</span>
        </div>
      `;
    });
    html += `</div>`;
    return html;
  }

  private renderStockSection(title: string, stocks: StockData[]): string {
    return `
      <div style="margin-top:24px">
        <h3 style="font-family:var(--font-headline);font-size:16px;font-weight:600;color:var(--nexus-on-surface);margin:0 0 12px">${title}</h3>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
          ${stocks.map(s => this.renderStockCard(s)).join('')}
        </div>
      </div>
    `;
  }

  private renderStockCard(stock: StockData): string {
    const borderColor = stock.changePercent > 0 ? '#22c55e' : stock.changePercent < 0 ? '#ef4444' : '#6b7280';
    const trendIcon = stock.changePercent > 0 ? '↑' : stock.changePercent < 0 ? '↓' : '→';
    const sectorColor = this.getSectorColor(stock.sector);

    return `
      <div class="stock-card-clickable glass-card" data-symbol="${stock.symbol}" style="cursor:pointer;padding:12px;border-radius:var(--radius-md);border-left:3px solid ${borderColor};transition:all 0.2s">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">
          <div>
            <span style="font-size:15px;font-weight:700;color:var(--nexus-on-surface)">${stock.symbol}</span>
            <span style="font-size:11px;color:var(--nexus-on-surface-variant);margin-left:6px">${stock.name}</span>
          </div>
          <span style="font-size:16px;color:${borderColor}">${trendIcon}</span>
        </div>
        <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:6px">
          <span style="font-size:20px;font-weight:700;color:var(--nexus-on-surface)">${stock.price.toFixed(2)}</span>
          <span style="font-size:12px;color:${borderColor};font-weight:600">${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center">
          <span style="font-size:10px;padding:2px 6px;border-radius:4px;background:${sectorColor}22;color:${sectorColor}">${stock.sector || stock.market}</span>
          <span style="font-size:10px;color:var(--nexus-on-surface-variant)">点击查看详情</span>
        </div>
      </div>
    `;
  }

  private getSectorColor(sector?: string): string {
    switch (sector) {
      case '能源': return '#f59e0b';
      case '军工': return '#ef4444';
      case '半导体': return '#8b5cf6';
      case '科技': return '#3b82f6';
      default: return '#6b7280';
    }
  }

  private bindCardEvents(el: HTMLElement, stocks: StockData[]) {
    el.querySelectorAll('.stock-card-clickable').forEach(card => {
      card.addEventListener('click', () => {
        const symbol = (card as HTMLElement).dataset.symbol;
        const stock = stocks.find(s => s.symbol === symbol);
        if (stock) {
          this.showStockDetail(stock);
        }
      });
    });
  }

  private showStockDetail(stock: StockData) {
    // 移除已存在的抽屉
    document.getElementById('stock-detail-drawer')?.remove();

    const borderColor = stock.changePercent > 0 ? '#22c55e' : stock.changePercent < 0 ? '#ef4444' : '#6b7280';
    const trendText = stock.changePercent > 0 ? '看多' : stock.changePercent < 0 ? '看空' : '持有';

    const drawer = document.createElement('div');
    drawer.id = 'stock-detail-drawer';
    drawer.style.cssText = 'position:fixed;inset:0;z-index:2000;display:flex;justify-content:flex-end';

    drawer.innerHTML = `
      <div style="position:absolute;inset:0;background:rgba(0,0,0,0.5);backdrop-filter:blur(4px)" onclick="this.parentElement.remove()"></div>
      <div class="glass-panel" style="position:relative;width:460px;max-width:90vw;height:100vh;overflow-y:auto;border-radius:var(--radius-xl) 0 0 var(--radius-xl);padding:0;animation:slideInRight 0.3s ease-out">
        <div style="padding:20px;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center">
          <div>
            <h2 style="font-family:var(--font-headline);font-size:20px;font-weight:700;color:var(--nexus-on-surface);margin:0">${stock.name}</h2>
            <span style="font-size:13px;color:var(--nexus-on-surface-variant)">${stock.symbol} · ${stock.market} · ${stock.sector || ''}</span>
          </div>
          <button onclick="document.getElementById('stock-detail-drawer').remove()" style="background:none;border:none;color:var(--nexus-on-surface-variant);cursor:pointer;font-size:24px;padding:4px">×</button>
        </div>
        <div style="padding:20px">
          <div style="display:flex;align-items:baseline;gap:12px;margin-bottom:20px">
            <span style="font-size:32px;font-weight:700;color:var(--nexus-on-surface)">${stock.price.toFixed(2)}</span>
            <span style="font-size:16px;font-weight:600;color:${borderColor}">${stock.change >= 0 ? '+' : ''}${stock.change.toFixed(2)} (${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%)</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
            <div class="glass-card" style="padding:12px;border-radius:var(--radius-md)">
              <span style="font-size:11px;color:var(--nexus-on-surface-variant)">趋势判断</span>
              <span style="font-size:18px;font-weight:700;color:${borderColor};display:block;margin-top:4px">${trendText}</span>
            </div>
            <div class="glass-card" style="padding:12px;border-radius:var(--radius-md)">
              <span style="font-size:11px;color:var(--nexus-on-surface-variant)">行业板块</span>
              <span style="font-size:18px;font-weight:700;color:var(--nexus-on-surface);display:block;margin-top:4px">${stock.sector || stock.market}</span>
            </div>
          </div>
          <div style="font-size:10px;color:var(--nexus-on-surface-variant);opacity:0.5;padding:8px;border-top:1px solid rgba(255,255,255,0.05)">
            免责声明：以上数据仅供参考，不构成投资建议。投资有风险，入市需谨慎。
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(drawer);

    if (!document.getElementById('drawer-animation')) {
      const style = document.createElement('style');
      style.id = 'drawer-animation';
      style.textContent = `
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }
  }
}

export const stocksRenderer = new StocksRenderer();
