// NexusAI 右侧面板 — 多选项卡（宏观大盘 / 深度投资预测 / 实时情报流）
import { nexusStore, type MarketData, type MarketIndex } from '../store/useNexusStore';
import type { EconomicNews, StockRecommendation, ConflictEvent } from '../types';

// ============ 当前激活的选项卡 ============
let activeTab: 'market' | 'prediction' | 'intel' = 'market';

// ============ 创建右侧面板HTML ============
export function createRightPanel(): string {
  return `
    <aside class="nexus-right-panel">
      <div class="nexus-tabs-container glass-panel">
        <!-- 选项卡头 -->
        <div class="nexus-tabs-header" id="tabs-header">
          <button class="nexus-tab-btn active" data-tab="market">宏观大盘</button>
          <button class="nexus-tab-btn" data-tab="prediction">深度投资预测</button>
          <button class="nexus-tab-btn" data-tab="intel">实时情报流</button>
        </div>
        
        <!-- 选项卡内容 -->
        <div class="nexus-tab-content" id="tabs-content">
          <!-- Tab 1: 宏观大盘 -->
          <div class="nexus-tab-panel active" id="tab-market">
            <div style="text-align:center;padding:40px;color:var(--nexus-on-surface-variant)">
              加载市场数据中...
            </div>
          </div>
          
          <!-- Tab 2: 深度投资预测 -->
          <div class="nexus-tab-panel" id="tab-prediction">
            <div style="text-align:center;padding:40px;color:var(--nexus-on-surface-variant)">
              请先配置AI API以获取深度分析
            </div>
          </div>
          
          <!-- Tab 3: 实时情报流 -->
          <div class="nexus-tab-panel" id="tab-intel">
            <div style="text-align:center;padding:40px;color:var(--nexus-on-surface-variant)">
              加载新闻数据中...
            </div>
          </div>
        </div>
      </div>
    </aside>
  `;
}

// ============ 绑定选项卡切换（DOM就绪后调用）============
export function bindRightPanelTabs(): void {
  const header = document.getElementById('tabs-header');
  if (!header) {
    console.warn('Tab header not found, retrying...');
    setTimeout(bindRightPanelTabs, 500);
    return;
  }

  const tabs = header.querySelectorAll('.nexus-tab-btn');
  
  tabs.forEach(tab => {
    // 移除旧监听器（避免重复绑定）
    const newTab = tab.cloneNode(true) as HTMLElement;
    tab.parentNode?.replaceChild(newTab, tab);
    
    newTab.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const tabId = newTab.dataset.tab as 'market' | 'prediction' | 'intel';
      if (!tabId) return;
      
      console.log('Switching to tab:', tabId);
      switchTab(tabId);
    });
  });
  
  console.log('Tab bindings attached');
}

// ============ 切换选项卡 ============
function switchTab(tabId: 'market' | 'prediction' | 'intel'): void {
  activeTab = tabId;
  
  // 更新按钮状态
  const header = document.getElementById('tabs-header');
  if (header) {
    header.querySelectorAll('.nexus-tab-btn').forEach(btn => {
      const isActive = (btn as HTMLElement).dataset.tab === tabId;
      btn.classList.toggle('active', isActive);
    });
  }
  
  // 更新面板显示
  const content = document.getElementById('tabs-content');
  if (content) {
    content.querySelectorAll('.nexus-tab-panel').forEach(panel => {
      const isActive = panel.id === `tab-${tabId}`;
      panel.classList.toggle('active', isActive);
    });
  }
}

// ============ 渲染宏观大盘 ============
export function renderMarketTab(market: MarketData): void {
  const el = document.getElementById('tab-market');
  if (!el) return;

  // 主指数卡片
  const sp500 = market.indices.find(i => i.symbol === 'SPX');
  const mainIndex = sp500 || market.indices[0];

  let html = `
    <!-- 主指数 -->
    <div class="nexus-data-card glass-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:8px">
        <div>
          <span class="nexus-data-label">${mainIndex?.name || '标普500'} 波动率</span>
          <span class="nexus-data-value neutral">${mainIndex?.price.toFixed(2) || '--'}</span>
        </div>
        <span class="nexus-data-change ${getChangeClass(mainIndex?.changePercent || 0)}">
          ${formatChange(mainIndex?.change, mainIndex?.changePercent)}
        </span>
      </div>
      <div style="height:32px;background:rgba(255,255,255,0.05);border-radius:var(--radius-sm);position:relative;overflow:hidden">
        <div style="position:absolute;bottom:0;left:0;height:50%;width:100%;background:linear-gradient(to top, rgba(192,193,255,0.2), transparent)"></div>
      </div>
    </div>
  `;

  // 全球指数网格
  html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">`;
  market.indices.forEach(idx => {
    html += renderMiniCard(idx);
  });
  html += `</div>`;

  // 大宗商品
  html += `<div style="margin-top:16px"><span class="nexus-data-label" style="margin-bottom:12px;display:block">大宗商品</span></div>`;
  html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">`;
  market.commodities.forEach(idx => {
    html += renderMiniCard(idx);
  });
  html += `</div>`;

  // 汇率
  html += `<div style="margin-top:16px"><span class="nexus-data-label" style="margin-bottom:12px;display:block">汇率</span></div>`;
  html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">`;
  market.forex.forEach(idx => {
    html += renderMiniCard(idx);
  });
  html += `</div>`;

  el.innerHTML = html;
}

function renderMiniCard(idx: MarketIndex): string {
  const cls = idx.changePercent > 0 ? 'positive' : idx.changePercent < 0 ? 'negative' : 'neutral';
  const prefix = idx.symbol.includes('USD') || idx.symbol === 'DXY' ? '' : '$';
  return `
    <div class="nexus-data-card glass-card">
      <span class="nexus-data-label">${idx.name}</span>
      <span class="nexus-data-value ${cls}" style="font-size:18px;display:block">
        ${prefix}${idx.price.toFixed(2)}
      </span>
      <span class="nexus-data-change ${cls}">${formatChange(idx.change, idx.changePercent)}</span>
    </div>
  `;
}

// ============ 渲染深度投资预测 ============
export function renderPredictionTab(recommendations: StockRecommendation[], events: ConflictEvent[]): void {
  const el = document.getElementById('tab-prediction');
  if (!el) return;

  const riskScore = Math.min(100, Math.floor(events.reduce((s, e) => s + e.fatalities, 0) / 10));

  let html = `
    <!-- 风险评估 -->
    <div class="nexus-data-card glass-card" style="border-left:4px solid ${riskScore > 60 ? 'var(--nexus-error)' : riskScore > 30 ? 'var(--nexus-tertiary)' : 'var(--nexus-primary)'}">
      <span class="nexus-data-label">地缘政治风险指数</span>
      <span class="nexus-data-value ${riskScore > 60 ? 'negative' : riskScore > 30 ? '' : 'positive'}">${riskScore}/100</span>
      <div class="nexus-prob-bar" style="margin-top:8px">
        <div class="nexus-prob-fill" style="width:${riskScore}%;background:${riskScore > 60 ? 'var(--nexus-error)' : riskScore > 30 ? 'var(--nexus-tertiary)' : 'var(--nexus-primary)'}"></div>
      </div>
    </div>
  `;

  // 股票推荐列表
  if (recommendations.length > 0) {
    recommendations.slice(0, 8).forEach(rec => {
      html += renderStockCard(rec);
    });
  } else {
    html += `
      <div class="nexus-data-card glass-card" style="text-align:center;color:var(--nexus-on-surface-variant)">
        暂无推荐。请点击底部"生成分析报告"获取AI推荐。
      </div>
    `;
  }

  // 免责声明
  html += `
    <div style="font-size:11px;color:var(--nexus-on-surface-variant);opacity:0.6;padding:8px;border-top:1px solid rgba(255,255,255,0.05)">
      以上推荐基于历史数据统计分析，不构成投资建议。投资有风险，入市需谨慎。
    </div>
  `;

  el.innerHTML = html;
}

function renderStockCard(rec: StockRecommendation): string {
  const actionCls = rec.action === 'BUY' ? 'buy' : rec.action === 'SELL' ? 'sell' : 'hold';
  const actionText = rec.action === 'BUY' ? '看涨' : rec.action === 'SELL' ? '看跌' : '持有';
  const borderColor = rec.action === 'BUY' ? 'var(--nexus-primary)' : rec.action === 'SELL' ? 'var(--nexus-error)' : 'var(--nexus-tertiary)';

  return `
    <div class="nexus-stock-card glass-card" style="border-left-color:${borderColor}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">
        <div>
          <h3 style="font-family:var(--font-headline);font-size:16px;font-weight:600;color:var(--nexus-on-surface);margin:0">${rec.symbol}</h3>
          <span class="nexus-data-label">${rec.name} · ${rec.sector}</span>
        </div>
        <span class="nexus-stock-action ${actionCls}">${actionText}</span>
      </div>
      <div class="nexus-stock-reason">
        <p style="margin:0;font-size:13px;line-height:1.5">${rec.reason}</p>
        <p style="margin:4px 0 0;font-size:11px;color:var(--nexus-on-surface-variant)">置信度: ${Math.round(rec.confidence * 100)}%</p>
      </div>
    </div>
  `;
}

// ============ 渲染实时情报流 ============
export function renderIntelTab(news: EconomicNews[]): void {
  const el = document.getElementById('tab-intel');
  if (!el) return;

  if (news.length === 0) {
    el.innerHTML = `
      <div class="nexus-data-card glass-card" style="text-align:center;color:var(--nexus-on-surface-variant)">
        暂无情报。请点击"API配置"添加新闻数据源。
      </div>
    `;
    return;
  }

  let html = `<div style="position:relative">`;
  html += `<div style="position:absolute;left:15px;top:0;bottom:0;width:1px;background:rgba(255,255,255,0.1);z-index:0"></div>`;

  news.slice(0, 20).forEach(item => {
    const impactCls = item.impact === '负面' ? 'error' : item.impact === '正面' ? 'primary' : 'tertiary';
    const impactText = item.impact === '负面' ? '利空' : item.impact === '正面' ? '利多' : '中性';
    const time = new Date(item.date).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

    html += `
      <div class="nexus-intel-item" data-id="${item.id}" style="cursor:pointer">
        <div class="nexus-intel-icon ${impactCls}">
          ${item.impact === '负面' ? '!' : item.impact === '正面' ? '+' : '~'}
        </div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <span class="nexus-intel-time">${time} · ${item.category}</span>
            <span class="nexus-intel-badge ${impactCls === 'error' ? 'negative' : impactCls === 'primary' ? 'positive' : 'neutral'}">${impactText}</span>
          </div>
          <p class="nexus-intel-text" style="margin:0">${item.title}</p>
          <span class="nexus-intel-source">来源: ${item.source}${item.region ? ` · ${item.region}` : ''}</span>
        </div>
      </div>
    `;
  });

  html += `</div>`;
  el.innerHTML = html;

  // 绑定点击事件
  el.querySelectorAll('.nexus-intel-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = (item as HTMLElement).dataset.id;
      const newsItem = news.find(n => n.id === id);
      if (newsItem) {
        showNewsDetail(newsItem);
      }
    });
  });
}

// ============ 显示新闻详情 ============
function showNewsDetail(news: EconomicNews): void {
  // 创建详情弹窗
  const modal = document.createElement('div');
  modal.id = 'news-detail-modal';
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;z-index:1000';
  
  modal.innerHTML = `
    <div class="glass-panel" style="border-radius:var(--radius-xl);width:500px;max-width:90vw;max-height:80vh;overflow-y:auto">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.1)">
        <span style="font-family:var(--font-headline);font-size:14px;font-weight:600;color:var(--nexus-on-surface)">新闻详情</span>
        <button onclick="this.closest('#news-detail-modal').remove()" style="background:none;border:none;color:var(--nexus-on-surface-variant);cursor:pointer;font-size:18px">×</button>
      </div>
      <div style="padding:18px">
        <h3 style="font-family:var(--font-headline);font-size:18px;font-weight:600;color:var(--nexus-on-surface);margin:0 0 12px">${news.title}</h3>
        <div style="display:flex;gap:8px;margin-bottom:12px">
          <span style="padding:2px 8px;border-radius:4px;background:rgba(192,193,255,0.2);color:var(--nexus-primary);font-size:11px">${news.category}</span>
          <span style="padding:2px 8px;border-radius:4px;background:${news.impact === '负面' ? 'rgba(255,180,171,0.2)' : news.impact === '正面' ? 'rgba(192,193,255,0.2)' : 'rgba(255,183,131,0.2)'};color:${news.impact === '负面' ? 'var(--nexus-error)' : news.impact === '正面' ? 'var(--nexus-primary)' : 'var(--nexus-tertiary)'};font-size:11px">${news.impact}</span>
        </div>
        <p style="font-size:14px;line-height:1.6;color:var(--nexus-on-surface);margin:0 0 12px">${news.summary}</p>
        <div style="font-size:12px;color:var(--nexus-on-surface-variant)">
          <p style="margin:0">来源: ${news.source}</p>
          <p style="margin:4px 0 0">时间: ${new Date(news.date).toLocaleString('zh-CN')}</p>
          ${news.region ? `<p style="margin:4px 0 0">地区: ${news.region}</p>` : ''}
          ${news.url ? `<p style="margin:8px 0 0"><a href="${news.url}" target="_blank" style="color:var(--nexus-primary)">查看原文</a></p>` : ''}
        </div>
      </div>
    </div>
  `;
  
  // 点击背景关闭
  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });
  
  document.body.appendChild(modal);
}

// ============ 工具函数 ============
function formatChange(change?: number, percent?: number): string {
  if (!change && !percent) return '--';
  const sign = (change || 0) >= 0 ? '+' : '';
  return `${sign}${(change || 0).toFixed(2)} (${sign}${(percent || 0).toFixed(2)}%)`;
}

function getChangeClass(percent: number): string {
  if (percent > 0) return 'positive';
  if (percent < 0) return 'negative';
  return 'neutral';
}