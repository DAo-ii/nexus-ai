// NexusAI Dashboard Layout — 地图与UI融合
import { nexusStore, type NexusState } from '../store/useNexusStore';
import type { ConflictEvent, EconomicNews } from '../types';

// ============ 布局初始化 ============
export function initDashboard(): void {
  const app = document.getElementById('app');
  if (!app) return;

  // 重构DOM结构
  app.innerHTML = createLayoutHTML();
  
  // 绑定事件
  bindDashboardEvents();
  
  // 订阅状态变化
  subscribeToStore();
  
  // 初始渲染
  renderFromState(nexusStore.getState());
}

// ============ 创建布局HTML ============
function createLayoutHTML(): string {
  return `
    <!-- 顶部导航栏 -->
    <header id="header" class="dashboard-header">
      <div class="h-left">
        <div class="logo">
          <span class="logo-icon">N</span>
          <span class="logo-text">NexusAI</span>
          <span class="logo-ver">v4.0</span>
        </div>
      </div>
      <nav class="h-nav">
        <button class="nav-btn active" data-view="geo">
          <span class="nav-icon">势</span>
          <span>态势感知</span>
        </button>
        <button class="nav-btn" data-view="stocks">
          <span class="nav-icon">投</span>
          <span>投资分析</span>
        </button>
        <button class="nav-btn" data-view="news">
          <span class="nav-icon">闻</span>
          <span>新闻聚合</span>
        </button>
      </nav>
      <div class="h-right">
        <div class="search-box">
          <button id="search-btn" class="search-btn" title="搜索">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="6" cy="6" r="5" stroke="currentColor" stroke-width="2"/>
              <path d="M10 10L13 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
          <input id="search-input" type="text" placeholder="搜索国家、事件..." />
        </div>
        <div class="live-badge">
          <span class="live-dot"></span>
          <span>实时</span>
        </div>
        <button id="btn-refresh" class="h-btn" title="刷新数据">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M14 8A6 6 0 1 1 8 2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            <path d="M8 2L12 2L12 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button id="btn-api-setup" class="h-btn api-setup-btn" title="API接入配置">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1L15 8L8 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M1 8H15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <span class="api-btn-text">API接入</span>
        </button>
        <button id="btn-settings" class="h-btn" title="数据源设置">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="2"/>
            <path d="M8 1V3M8 13V15M1 8H3M13 8H15M2.93 2.93L4.34 4.34M11.66 11.66L13.07 13.07M13.07 2.93L11.66 4.34M4.34 11.66L2.93 13.07" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    </header>

    <!-- 主体区域：地图底层 + UI悬浮层 -->
    <div id="main" class="dashboard-main">
      <!-- 地图底层（absolute inset-0 z-0） -->
      <div id="map-area" class="map-area">
        <div id="map"></div>
        <!-- 地图控制层 -->
        <div id="map-controls" class="map-controls">
          <!-- 统计浮窗 -->
          <div id="stats" class="stats-panel">
            <div class="stat-item">
              <div class="stat-num" id="s-events">--</div>
              <div class="stat-label">活跃事件</div>
            </div>
            <div class="stat-item">
              <div class="stat-num" id="s-countries">--</div>
              <div class="stat-label">涉及国家</div>
            </div>
            <div class="stat-item">
              <div class="stat-num" id="s-killed">--</div>
              <div class="stat-label">伤亡人数</div>
            </div>
            <div class="stat-item">
              <div class="stat-num" id="s-risk">--</div>
              <div class="stat-label">风险等级</div>
            </div>
          </div>
          <!-- 图层控制 -->
          <div id="layers" class="layers-panel">
            <button class="layer-btn active" data-layer="all">全部</button>
            <button class="layer-btn" data-layer="武装冲突">战斗</button>
            <button class="layer-btn" data-layer="爆炸袭击">爆炸</button>
            <button class="layer-btn" data-layer="暴力事件">暴力</button>
            <button class="layer-btn" data-layer="抗议示威">抗议</button>
          </div>
        </div>
      </div>

      <!-- UI悬浮层（pointer-events-none，面板pointer-events-auto） -->
      <div id="ui-overlay" class="ui-overlay">
        <!-- 右侧事件面板 -->
        <aside id="panel-right" class="panel-right">
          <div class="panel-head">
            <span class="panel-title">冲突事件列表</span>
            <button id="btn-collapse" class="panel-btn" title="收起">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9 3L5 7L9 11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div id="events-list" class="events-list"></div>
          <div class="panel-foot">
            <span id="events-count">0 个事件</span>
          </div>
        </aside>

        <!-- 侧边栏展开按钮 -->
        <button id="btn-expand-panel" class="expand-panel-btn" style="display:none" title="展开事件列表">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M6 3L11 8L6 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>

        <!-- 底部AI面板 -->
        <div id="ai-panel" class="ai-panel">
          <div class="ai-head">
            <span class="ai-title">AI 智能分析</span>
            <div class="ai-tabs">
              <button class="ai-tab active" data-mode="full">全面分析</button>
              <button class="ai-tab" data-mode="summary">态势研判</button>
              <button class="ai-tab" data-mode="stocks">股票推荐</button>
              <button class="ai-tab" data-mode="predict">趋势预测</button>
            </div>
            <div class="ai-actions">
              <button id="btn-analyze" class="btn-primary">生成分析报告</button>
              <button id="btn-expand-ai" class="btn-icon" title="放大/缩小">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 6V2H6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M14 10V14H10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M14 2L10 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  <path d="M2 14L6 10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          </div>
          <div id="ai-output" class="ai-output">
            <div id="ai-status-indicator"></div>
            <div class="ai-empty">
              <div class="ai-empty-icon">
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                  <circle cx="16" cy="16" r="14" stroke="currentColor" stroke-width="2" opacity="0.3"/>
                  <path d="M10 16L14 20L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <div>选择分析类型，点击「生成分析报告」开始</div>
              <div id="api-status-hint" style="font-size:11px;margin-top:8px"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 详情面板（覆盖层） -->
      <div id="detail-panel" class="detail-panel hidden">
        <div id="detail-content"></div>
      </div>
    </div>

    <!-- 新闻聚合视图 -->
    <div id="news-view" class="view-panel hidden">
      <div class="news-container">
        <div class="news-header">
          <h2>经济新闻聚合</h2>
          <div class="news-filters">
            <button class="news-filter active" data-category="all">全部</button>
            <button class="news-filter" data-category="政治">政治</button>
            <button class="news-filter" data-category="经济">经济</button>
            <button class="news-filter" data-category="金融">金融</button>
            <button class="news-filter" data-category="贸易">贸易</button>
            <button class="news-filter" data-category="能源">能源</button>
            <button class="news-filter" data-category="科技">科技</button>
          </div>
        </div>
        <div id="news-list" class="news-list"></div>
      </div>
    </div>

    <!-- 投资分析视图 -->
    <div id="stocks-view" class="view-panel hidden">
      <div class="stocks-container">
        <div class="stocks-header">
          <h2>投资分析</h2>
          <div class="stocks-summary">
            <div class="summary-item">
              <span class="summary-label">地缘政治风险</span>
              <span class="summary-value" id="geo-risk">--</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">市场情绪</span>
              <span class="summary-value" id="market-sentiment">--</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">推荐股票数</span>
              <span class="summary-value" id="stock-count">--</span>
            </div>
          </div>
        </div>
        <div class="stocks-content">
          <div class="stocks-recommendations">
            <h3>股票推荐</h3>
            <div id="stock-recommendations"></div>
          </div>
          <div class="stocks-analysis">
            <h3>分析报告</h3>
            <div id="stock-analysis-report"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// ============ 绑定事件 ============
function bindDashboardEvents(): void {
  // 导航切换
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const view = (btn as HTMLElement).dataset.view as NexusState['currentView'];
      nexusStore.setView(view);
    });
  });

  // 搜索
  const searchInput = document.getElementById('search-input') as HTMLInputElement;
  const searchBtn = document.getElementById('search-btn');
  searchBtn?.addEventListener('click', () => nexusStore.setSearch(searchInput.value));
  searchInput?.addEventListener('input', debounce(() => {
    nexusStore.setSearch(searchInput.value);
  }, 300));

  // 图层筛选
  document.querySelectorAll('.layer-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const layer = (btn as HTMLElement).dataset.layer || 'all';
      nexusStore.setLayerFilter(layer);
    });
  });

  // 面板折叠
  document.getElementById('btn-collapse')?.addEventListener('click', () => {
    nexusStore.togglePanel();
  });

  // 面板展开
  document.getElementById('btn-expand-panel')?.addEventListener('click', () => {
    nexusStore.togglePanel();
  });

  // AI面板放大
  document.getElementById('btn-expand-ai')?.addEventListener('click', () => {
    nexusStore.toggleAiExpand();
  });

  // AI标签
  document.querySelectorAll('.ai-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = (btn as HTMLElement).dataset.mode as NexusState['aiMode'];
      nexusStore.setState({ aiMode: mode });
    });
  });

  // AI分析按钮
  document.getElementById('btn-analyze')?.addEventListener('click', () => {
    nexusStore.setAiLoading(true);
    // 实际调用在 ai-engine.ts 中
  });

  // 刷新按钮
  document.getElementById('btn-refresh')?.addEventListener('click', () => {
    nexusStore.setLoading(true);
    // 实际调用在数据加载函数中
  });
}

// ============ 订阅状态变化 ============
function subscribeToStore(): void {
  nexusStore.subscribe((state) => {
    renderFromState(state);
  });
}

// ============ 根据状态渲染UI ============
function renderFromState(state: NexusState): void {
  // 1. 视图切换
  renderViewSwitch(state.currentView);

  // 2. 面板折叠
  renderPanelCollapse(state.isPanelCollapsed);

  // 3. AI面板放大
  renderAiExpand(state.isAiExpanded);

  // 4. 导航高亮
  renderNavHighlight(state.currentView);

  // 5. 图层高亮
  renderLayerHighlight(state.layerFilter);

  // 6. 事件列表
  renderEventsList(state.filteredEvents);

  // 7. 统计数据
  renderStats(state.filteredEvents);

  // 8. 新闻列表
  if (state.currentView === 'news') {
    renderNewsList(state.newsTimeline);
  }

  // 9. 投资分析
  if (state.currentView === 'stocks') {
    renderStocksView(state);
  }

  // 10. AI状态
  renderAiStatus(state);
}

// ============ 渲染函数 ============

function renderViewSwitch(view: string): void {
  const mapArea = document.getElementById('map-area');
  const newsView = document.getElementById('news-view');
  const stocksView = document.getElementById('stocks-view');
  const aiPanel = document.getElementById('ai-panel');
  const panelRight = document.getElementById('panel-right');

  [mapArea, newsView, stocksView, aiPanel, panelRight].forEach(el => {
    if (el) el.style.display = 'none';
  });

  switch (view) {
    case 'geo':
      if (mapArea) mapArea.style.display = 'block';
      if (panelRight) panelRight.style.display = 'flex';
      if (aiPanel) aiPanel.style.display = 'flex';
      break;
    case 'news':
      if (newsView) newsView.style.display = 'block';
      break;
    case 'stocks':
      if (stocksView) stocksView.style.display = 'block';
      break;
  }
}

function renderPanelCollapse(collapsed: boolean): void {
  const panelRight = document.getElementById('panel-right');
  const expandBtn = document.getElementById('btn-expand-panel');

  if (panelRight) {
    panelRight.style.width = collapsed ? '0' : '300px';
    panelRight.style.overflow = collapsed ? 'hidden' : '';
  }
  if (expandBtn) {
    expandBtn.style.display = collapsed ? 'flex' : 'none';
  }
}

function renderAiExpand(expanded: boolean): void {
  const aiPanel = document.getElementById('ai-panel');
  if (aiPanel) {
    aiPanel.style.height = expanded ? '60vh' : '220px';
  }
}

function renderNavHighlight(view: string): void {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', (btn as HTMLElement).dataset.view === view);
  });
}

function renderLayerHighlight(layer: string): void {
  document.querySelectorAll('.layer-btn').forEach(btn => {
    btn.classList.toggle('active', (btn as HTMLElement).dataset.layer === layer);
  });
}

function renderEventsList(events: ConflictEvent[]): void {
  const el = document.getElementById('events-list');
  if (!el) return;

  const sorted = [...events].sort((a, b) => b.fatalities - a.fatalities);

  el.innerHTML = sorted.map(ev => {
    const sev = ev.fatalities >= 10 ? 'sev-c' : ev.fatalities >= 5 ? 'sev-h' : ev.fatalities >= 1 ? 'sev-m' : 'sev-l';
    return `<div class="evt" data-id="${ev.id}">
      <div class="evt-dot ${sev}"></div>
      <div class="evt-body">
        <div class="evt-title">${ev.event_type} - ${ev.country}</div>
        <div class="evt-meta">${ev.date} · ${ev.actor1}${ev.fatalities ? ` · 伤亡${ev.fatalities}人` : ''}</div>
      </div>
    </div>`;
  }).join('');

  el.querySelectorAll('.evt').forEach(item => {
    item.addEventListener('click', () => {
      const ev = events.find(e => e.id === item.getAttribute('data-id'));
      if (ev) nexusStore.selectEvent(ev);
    });
  });
}

function renderStats(events: ConflictEvent[]): void {
  const countries = new Set(events.map(e => e.country));
  const killed = events.reduce((s, e) => s + e.fatalities, 0);
  const risk = killed > 100 ? '高' : killed > 50 ? '中' : '低';

  setText('s-events', `${events.length}`);
  setText('s-countries', `${countries.size}`);
  setText('s-killed', `${killed}`);

  const riskEl = document.getElementById('s-risk');
  if (riskEl) {
    const cls = risk === '高' ? 'risk-high' : risk === '中' ? 'risk-med' : 'risk-low';
    riskEl.innerHTML = `<span class="${cls}">${risk}</span>`;
  }

  setText('events-count', `${events.length} 个事件`);
}

function renderNewsList(news: EconomicNews[]): void {
  const el = document.getElementById('news-list');
  if (!el) return;

  el.innerHTML = news.map(n => `
    <div class="news-item" data-id="${n.id}">
      <div class="news-item-header">
        <div class="news-item-title">${n.title}</div>
        <div class="news-item-meta">
          <span class="news-item-category">${n.category}</span>
          <span class="news-item-impact ${n.impact === '正面' ? 'positive' : n.impact === '负面' ? 'negative' : 'neutral'}">${n.impact}</span>
        </div>
      </div>
      <div class="news-item-summary">${n.summary}</div>
      <div class="news-item-footer">
        <span class="news-item-source">${n.source}</span>
        <span class="news-item-date">${new Date(n.date).toLocaleDateString('zh-CN')}</span>
      </div>
    </div>
  `).join('');
}

function renderStocksView(state: NexusState): void {
  setText('geo-risk', `${calculateRiskScore(state.events)}/100`);
  setText('market-sentiment', state.marketData.indices[0]?.changePercent > 0 ? '乐观' : '悲观');
  setText('stock-count', `${state.stockRecommendations.length}`);

  const el = document.getElementById('stock-recommendations');
  if (el) {
    el.innerHTML = state.stockRecommendations.map(r => `
      <div class="stock-recommendation">
        <div class="stock-recommendation-header">
          <span class="stock-symbol">${r.symbol}</span>
          <span class="stock-action ${r.action.toLowerCase()}">${r.action === 'BUY' ? '买入' : r.action === 'SELL' ? '卖出' : '持有'}</span>
        </div>
        <div class="stock-name">${r.name} · ${r.sector}</div>
        <div class="stock-reason">${r.reason}</div>
        <div class="stock-confidence">置信度: ${Math.round(r.confidence * 100)}%</div>
      </div>
    `).join('');
  }
}

function renderAiStatus(state: NexusState): void {
  const hint = document.getElementById('api-status-hint');
  if (!hint) return;

  const config = JSON.parse(localStorage.getItem('nexus-config') || '{}');
  if (config.apiKey) {
    hint.innerHTML = '<span style="color:var(--green)">✓ 已配置AI API</span>';
  } else {
    hint.innerHTML = '<span style="color:var(--orange)">未配置API，点击「API接入」按钮配置</span>';
  }
}

// ============ 工具函数 ============

function setText(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function debounce(fn: Function, ms: number): (...args: any[]) => void {
  let timer: number;
  return (...args: any[]) => {
    clearTimeout(timer);
    timer = window.setTimeout(() => fn(...args), ms);
  };
}

function calculateRiskScore(events: ConflictEvent[]): number {
  const fatalities = events.reduce((s, e) => s + e.fatalities, 0);
  return Math.min(100, Math.floor(fatalities / 10));
}

// ============ 导出地图交互函数 ============
export function flyToEvent(event: ConflictEvent): void {
  nexusStore.selectEvent(event);
}

export function flyToCountry(country: string): void {
  nexusStore.selectCountry(country);
}
