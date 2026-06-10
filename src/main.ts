import './style.css';
import './styles/nexus-ui.css';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { nexusStore, type NexusState, type MarketData } from './store/useNexusStore';
import { loadConfig, saveConfig } from './config';
import type { EconomicNews, StockRecommendation } from './types';
import { getLoadingInstance } from './components/NexusLoading';

let map: maplibregl.Map | null = null;
let pollingTimer: number | null = null;

// ============ 默认中文Mock数据 ============
const DEFAULT_RADAR_EVENTS = [
  { id: 'mock-1', date: '2026-06-10', event_type: '武装冲突', sub_event_type: '导弹袭击', actor1: '俄军', actor2: '乌军', country: '乌克兰', admin1: '基辅', location: '基辅', latitude: 50.45, longitude: 30.52, fatalities: 12, notes: '基辅遭遇大规模导弹袭击，防空系统拦截多枚导弹', source: '路透社', region: '欧洲' },
  { id: 'mock-2', date: '2026-06-10', event_type: '武装冲突', sub_event_type: '空袭', actor1: '以色列军队', actor2: '哈马斯', country: '巴勒斯坦', admin1: '加沙', location: '加沙城', latitude: 31.50, longitude: 34.47, fatalities: 25, notes: '加沙地带人道主义危机持续恶化', source: 'BBC', region: '中东' },
  { id: 'mock-3', date: '2026-06-10', event_type: '科技突破', sub_event_type: '航天发射', actor1: '中国航天局', actor2: '', country: '中国', admin1: '酒泉', location: '酒泉卫星发射中心', latitude: 40.96, longitude: 100.29, fatalities: 0, notes: '神舟十九号成功发射，航天员顺利进驻空间站', source: '新华社', region: '亚洲' },
  { id: 'mock-4', date: '2026-06-10', event_type: '政策动态', sub_event_type: '经济政策', actor1: '国务院', actor2: '', country: '中国', admin1: '北京', location: '北京', latitude: 39.90, longitude: 116.40, fatalities: 0, notes: '国务院发布新一轮稳增长政策措施', source: '人民日报', region: '亚洲' },
  { id: 'mock-5', date: '2026-06-10', event_type: '武装冲突', sub_event_type: '无人机袭击', actor1: '胡塞武装', actor2: '', country: '也门', admin1: '萨那', location: '红海', latitude: 15.37, longitude: 42.19, fatalities: 0, notes: '胡塞武装再次袭击红海商船，国际航运受阻', source: '美联社', region: '中东' },
  { id: 'mock-6', date: '2026-06-09', event_type: '抗议示威', sub_event_type: '大规模抗议', actor1: '法国农民', actor2: '', country: '法国', admin1: '巴黎', location: '巴黎', latitude: 48.86, longitude: 2.35, fatalities: 0, notes: '法国农民驾驶拖拉机封锁巴黎主要道路', source: '法新社', region: '欧洲' },
  { id: 'mock-7', date: '2026-06-09', event_type: '科技突破', sub_event_type: '芯片技术', actor1: '华为', actor2: '', country: '中国', admin1: '深圳', location: '深圳', latitude: 22.54, longitude: 114.06, fatalities: 0, notes: '华为发布新一代麒麟芯片，性能突破5nm工艺', source: '科技日报', region: '亚洲' },
  { id: 'mock-8', date: '2026-06-09', event_type: '武装冲突', sub_event_type: '军事对峙', actor1: '朝鲜军队', actor2: '韩国军队', country: '朝鲜', admin1: '平壤', location: '三八线', latitude: 38.32, longitude: 127.18, fatalities: 0, notes: '朝鲜再次向韩国放飞垃圾气球，韩军高度戒备', source: '韩联社', region: '亚洲' },
];

const DEFAULT_NEWS: EconomicNews[] = [
  { id: 'news-1', title: '国务院印发《关于加快培育新质生产力的若干意见》', summary: '意见提出到2027年新质生产力发展取得显著成效', source: '新华社', date: '2026-06-10T08:00:00Z', category: '政治', impact: '正面', relevance: 0.95, region: '中国' },
  { id: 'news-2', title: '美联储主席鲍威尔暗示年内降息可能性增加', summary: '鲍威尔表示通胀数据持续向好，为降息创造条件', source: '彭博社', date: '2026-06-10T07:30:00Z', category: '金融', impact: '正面', relevance: 0.9, region: '美国' },
  { id: 'news-3', title: '红海局势持续紧张 国际油价突破90美元', summary: '胡塞武装袭击商船导致航运成本飙升', source: '路透社', date: '2026-06-10T06:00:00Z', category: '能源', impact: '负面', relevance: 0.85, region: '中东' },
  { id: 'news-4', title: '中国5月出口同比增长12% 超出市场预期', summary: '新能源汽车和芯片出口成为主要增长点', source: '经济日报', date: '2026-06-10T05:00:00Z', category: '经济', impact: '正面', relevance: 0.88, region: '中国' },
  { id: 'news-5', title: '欧盟对中国电动汽车加征关税谈判取得进展', summary: '双方就最低价格承诺达成初步共识', source: '金融时报', date: '2026-06-10T04:00:00Z', category: '贸易', impact: '中性', relevance: 0.82, region: '欧洲' },
  { id: 'news-6', title: '英伟达发布新一代AI芯片 算力提升3倍', summary: 'H200芯片将大幅降低大模型训练成本', source: '华尔街日报', date: '2026-06-09T22:00:00Z', category: '科技', impact: '正面', relevance: 0.87, region: '美国' },
  { id: 'news-7', title: '俄罗斯宣布增加军费开支30%', summary: '应对北约东扩带来的安全威胁', source: '塔斯社', date: '2026-06-09T20:00:00Z', category: '政治', impact: '负面', relevance: 0.78, region: '俄罗斯' },
  { id: 'news-8', title: '日本央行维持超宽松货币政策不变', summary: '日元汇率持续承压 美元兑日元突破160', source: '日经新闻', date: '2026-06-09T18:00:00Z', category: '金融', impact: '中性', relevance: 0.75, region: '日本' },
];

// ============ 启动 ============
document.addEventListener('DOMContentLoaded', async () => {
  const loading = getLoadingInstance();
  loading.updateStatus('正在初始化系统...', 10);

  try {
    buildLayout();
    loading.updateStatus('正在构建界面...', 20);

    bindAllEvents();
    loading.updateStatus('正在绑定事件...', 30);

    subscribeToStore();
    loading.updateStatus('正在订阅状态...', 40);

    loading.updateStatus('正在加载地图引擎...', 50);
    await initMap();
    loading.setModuleDone('map');
    loading.updateStatus('地图引擎加载完成', 70);

    loading.updateStatus('正在加载数据...', 75);
    await loadInitialData();
    loading.setModuleDone('data');
    loading.updateStatus('数据加载完成', 85);

    startPolling();
    loading.setModuleDone('ai');
    loading.setModuleDone('ui');
    loading.updateStatus('系统就绪', 100);

    setTimeout(() => loading.done(), 500);
  } catch (err) {
    console.error('System initialization failed:', err);
    loading.updateStatus('初始化失败，请刷新页面', 100);
    setTimeout(() => loading.done(), 2000);
  }
});

// ============ 构建布局 ============
function buildLayout() {
  const app = document.getElementById('app');
  if (!app) return;

  app.innerHTML = `
    <header class="nexus-header">
      <div style="display:flex;align-items:center;gap:24px">
        <span class="nexus-logo text-gradient">NexusAI</span>
        <nav class="nexus-nav">
          <a class="nexus-nav-item active" data-view="geo" href="#">策略分析</a>
          <a class="nexus-nav-item" data-view="stocks" href="#">资产配置</a>
          <a class="nexus-nav-item" data-view="news" href="#">情报流</a>
          <a class="nexus-nav-item" data-view="ai-chat" href="#">AI对话</a>
        </nav>
      </div>
      <div style="display:flex;align-items:center;gap:16px">
        <div id="api-status" style="display:flex;align-items:center;gap:6px;cursor:pointer" title="API连接状态">
          <div id="api-status-dot" style="width:8px;height:8px;border-radius:50%;background:#ef4444"></div>
          <span id="api-status-text" style="font-size:11px;color:var(--nexus-on-surface-variant)">检测中</span>
        </div>
        <span class="nexus-data-label">全球地缘波动指数</span>
        <span id="header-risk" class="nexus-data-value negative" style="font-size:18px">--</span>
        <button id="btn-api" class="nexus-btn-outline" style="font-size:11px">API配置</button>
        <button id="btn-refresh" class="nexus-btn-outline" style="font-size:11px">刷新</button>
      </div>
    </header>

    <main style="flex:1;display:flex;overflow:hidden;position:relative">
      <div id="map-wrapper" style="position:absolute;inset:0;z-index:0;filter:invert(100%) hue-rotate(180deg) brightness(80%) contrast(120%) grayscale(20%)">
        <div id="map" style="width:100%;height:100%"></div>
      </div>

      <div id="ui-overlay" style="position:absolute;inset:0;z-index:10;pointer-events:none;display:flex">
        <div id="left-panel-wrapper" style="padding:16px;pointer-events:auto;width:320px;flex-shrink:0;overflow-y:auto;max-height:100%">
          <div id="left-panel-content"></div>
        </div>
        <div style="flex:1"></div>
        <div id="right-panel-wrapper" style="padding:16px;pointer-events:auto;width:460px;min-width:460px;max-width:460px;flex-shrink:0;overflow:hidden;max-height:100%;display:flex;flex-direction:column">
          <div id="right-panel-content" style="flex:1;overflow-y:auto;overflow-x:hidden"></div>
        </div>
      </div>
    </main>

    <footer class="nexus-ticker" id="ticker-footer">
      <div class="ticker-wrap" style="height:100%;display:flex;align-items:center">
        <div id="ticker-content" class="ticker" style="font-family:var(--font-body);font-size:14px;color:var(--nexus-on-surface-variant);padding:0 16px"></div>
      </div>
    </footer>

    <div id="api-modal" style="position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;z-index:999">
      <div class="glass-panel" style="border-radius:var(--radius-xl);width:420px;max-width:90vw;max-height:90vh;overflow-y:auto">
        <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.1)">
          <span style="font-family:var(--font-headline);font-size:16px;font-weight:600;color:var(--nexus-on-surface)">API 接入配置</span>
          <button id="close-api-modal" style="background:none;border:none;color:var(--nexus-on-surface-variant);cursor:pointer;font-size:18px">×</button>
        </div>
        <div style="padding:18px">
          <div style="margin-bottom:20px">
            <h4 style="font-family:var(--font-headline);font-size:14px;font-weight:600;color:var(--nexus-primary);margin:0 0 12px 0;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.1)">AI 模型配置</h4>
            <div style="margin-bottom:14px">
              <label style="display:block;font-size:12px;color:var(--nexus-on-surface-variant);margin-bottom:5px;font-weight:500">MiMo API Key</label>
              <input id="cfg-key" type="password" placeholder="sk-..." style="width:100%;background:var(--nexus-surface-container);border:1px solid rgba(255,255,255,0.1);border-radius:var(--radius-md);padding:9px 12px;color:var(--nexus-on-surface);font-size:13px;outline:0;box-sizing:border-box" />
            </div>
            <div style="margin-bottom:14px">
              <label style="display:block;font-size:12px;color:var(--nexus-on-surface-variant);margin-bottom:5px;font-weight:500">API 地址</label>
              <input id="cfg-url" type="text" value="https://api.mimo.xiaomi.com/v1" style="width:100%;background:var(--nexus-surface-container);border:1px solid rgba(255,255,255,0.1);border-radius:var(--radius-md);padding:9px 12px;color:var(--nexus-on-surface);font-size:13px;outline:0;box-sizing:border-box" />
            </div>
            <div style="margin-bottom:14px">
              <label style="display:block;font-size:12px;color:var(--nexus-on-surface-variant);margin-bottom:5px;font-weight:500">模型选择</label>
              <select id="cfg-model" style="width:100%;background:var(--nexus-surface-container);border:1px solid rgba(255,255,255,0.1);border-radius:var(--radius-md);padding:9px 12px;color:var(--nexus-on-surface);font-size:13px;outline:0;box-sizing:border-box">
                <option value="mimo-v2.5">MiMo v2.5（推荐）</option>
                <option value="mimo-v2-pro">MiMo v2 Pro（更强）</option>
              </select>
            </div>
          </div>
          <button id="btn-save-api" class="nexus-btn-primary" style="width:100%">保存配置</button>
          <button id="btn-test-api" class="nexus-btn-outline" style="width:100%;margin-top:10px">测试连接</button>
        </div>
      </div>
    </div>

    <div id="detail-modal" style="position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;z-index:1000">
      <div class="glass-panel" id="detail-modal-content" style="border-radius:var(--radius-xl);width:600px;max-width:90vw;max-height:80vh;overflow-y:auto">
      </div>
    </div>
  `;
}

// ============ 初始化地图（高德合规底图）============
function initMap(): Promise<void> {
  return new Promise((resolve, reject) => {
    const el = document.getElementById('map');
    if (!el) { reject(new Error('Map container not found')); return; }

    try {
      map = new maplibregl.Map({
        container: el,
        style: {
          version: 8,
          sources: {
            'gaode': {
              type: 'raster',
              tiles: [
                'https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
                'https://webrd02.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
                'https://webrd03.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
                'https://webrd04.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'
              ],
              tileSize: 256
            }
          },
          layers: [{ id: 'gaode', type: 'raster', source: 'gaode' }]
        },
        center: [104, 35],
        zoom: 4,
        minZoom: 3,
        maxZoom: 18,
        interactive: true,
        dragPan: true,
        scrollZoom: true,
        doubleClickZoom: true,
        touchZoomRotate: true
      });

      map.addControl(new maplibregl.NavigationControl(), 'bottom-right');
      map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

      map.on('load', () => {
        addEventLayers();
        resolve();
      });

      map.on('error', (e) => { console.warn('Map error:', e); reject(e); });
    } catch (err) {
      console.error('Map init failed:', err);
      reject(err);
    }
  });
}

// ============ 添加事件图层 ============
function addEventLayers() {
  if (!map) return;

  map.addSource('events', {
    type: 'geojson',
    data: { type: 'FeatureCollection', features: [] }
  });

  map.addLayer({
    id: 'events-heatmap',
    type: 'heatmap',
    source: 'events',
    maxzoom: 8,
    paint: {
      'heatmap-weight': ['interpolate', ['linear'], ['get', 'fatalities'], 0, 0, 100, 1],
      'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 8, 2],
      'heatmap-color': [
        'interpolate', ['linear'], ['heatmap-density'],
        0, 'rgba(236,72,153,0)', 0.3, 'rgb(239,68,68)', 0.6, 'rgb(245,158,11)', 1, 'rgb(185,28,28)'
      ],
      'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 15, 8, 30],
      'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0.7, 8, 0.3]
    }
  });

  map.addLayer({
    id: 'events-circles',
    type: 'circle',
    source: 'events',
    paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 0, 4, 3, 8, 6, 14, 10, 22],
      'circle-color': [
        'match', ['get', 'eventType'],
        '武装冲突', '#ef4444', '爆炸袭击', '#f59e0b', '暴力事件', '#a855f7',
        '抗议示威', '#3b82f6', '科技突破', '#22c55e', '政策动态', '#06b6d4', '#6b7280'
      ],
      'circle-opacity': 0.8,
      'circle-stroke-width': 2,
      'circle-stroke-color': '#ffffff',
      'circle-stroke-opacity': 0.6
    }
  });

  map.on('click', 'events-circles', (e) => {
    if (e.features?.length) {
      const eventId = e.features[0].properties?.id;
      const state = nexusStore.getState();
      const event = [...state.events, ...DEFAULT_RADAR_EVENTS].find(ev => ev.id === eventId);
      if (event) nexusStore.selectEvent(event);
    }
  });

  map.on('mouseenter', 'events-circles', () => { if (map) map.getCanvas().style.cursor = 'pointer'; });
  map.on('mouseleave', 'events-circles', () => { if (map) map.getCanvas().style.cursor = ''; });
}

// ============ 更新地图数据 ============
function updateMapData(events: any[]) {
  if (!map || !map.getSource('events')) return;

  const features = events
    .filter(ev => ev.latitude && ev.longitude)
    .map(ev => ({
      type: 'Feature' as const,
      geometry: { type: 'Point' as const, coordinates: [ev.longitude, ev.latitude] },
      properties: { id: ev.id, eventType: ev.event_type, country: ev.country, fatalities: ev.fatalities, date: ev.date }
    }));

  (map.getSource('events') as any).setData({ type: 'FeatureCollection', features });
}

// ============ 绑定所有事件 ============
function bindAllEvents() {
  document.querySelectorAll('.nexus-nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const view = (item as HTMLElement).dataset.view as NexusState['activeView'];
      if (view) nexusStore.setView(view);
    });
  });

  document.getElementById('btn-api')?.addEventListener('click', openApiModal);
  document.getElementById('close-api-modal')?.addEventListener('click', closeApiModal);
  document.getElementById('btn-save-api')?.addEventListener('click', saveApiConfig);
  document.getElementById('btn-test-api')?.addEventListener('click', testApiConnection);
  document.getElementById('api-modal')?.addEventListener('click', (e) => {
    if (e.target === document.getElementById('api-modal')) closeApiModal();
  });
  document.getElementById('btn-refresh')?.addEventListener('click', () => loadInitialData());
}

// ============ API状态检测 ============
async function checkApiStatus() {
  const dot = document.getElementById('api-status-dot');
  const text = document.getElementById('api-status-text');
  if (!dot || !text) return;

  try {
    const resp = await fetch('http://localhost:3001/api/health', { signal: AbortSignal.timeout(5000) });
    if (resp.ok) {
      const data = await resp.json();
      if (data.status === 'ok') {
        dot.style.background = '#22c55e';
        dot.style.boxShadow = '0 0 8px rgba(34,197,94,0.6)';
        text.textContent = '已连接';
        text.style.color = '#22c55e';
      } else {
        throw new Error('Health check failed');
      }
    } else {
      throw new Error('API error');
    }
  } catch {
    dot.style.background = '#ef4444';
    dot.style.boxShadow = '0 0 8px rgba(239,68,68,0.6)';
    text.textContent = '断开';
    text.style.color = '#ef4444';
  }
}

// ============ API弹窗 ============
function openApiModal() {
  const modal = document.getElementById('api-modal');
  if (!modal) return;
  const cfg = loadConfig();
  (document.getElementById('cfg-key') as HTMLInputElement).value = cfg.apiKey;
  (document.getElementById('cfg-url') as HTMLInputElement).value = cfg.apiUrl;
  (document.getElementById('cfg-model') as HTMLSelectElement).value = cfg.model;
  modal.style.display = 'flex';
}

function closeApiModal() {
  const modal = document.getElementById('api-modal');
  if (modal) modal.style.display = 'none';
}

async function saveApiConfig() {
  const apiKey = (document.getElementById('cfg-key') as HTMLInputElement).value.trim();
  const apiUrl = (document.getElementById('cfg-url') as HTMLInputElement).value.trim();
  const model = (document.getElementById('cfg-model') as HTMLSelectElement).value;
  saveConfig({ apiKey, apiUrl, model });
  closeApiModal();
  await loadInitialData();
}

async function testApiConnection() {
  const btn = document.getElementById('btn-test-api');
  if (btn) btn.textContent = '测试中...';
  await checkApiStatus();
  if (btn) btn.textContent = '测试连接';
}

// ============ 订阅状态 ============
function subscribeToStore() {
  nexusStore.subscribe((state) => {
    const eventsToShow = state.events.length > 0 ? state.events : DEFAULT_RADAR_EVENTS;
    updateMapData(eventsToShow);
    updateViewDisplay(state.activeView);
    renderLeftPanel(state);
    renderRightPanel(state);
    renderTicker(state);
    updateHeaderRisk(state);

    if (state.activeEvent) {
      map?.flyTo({ center: [state.activeEvent.longitude, state.activeEvent.latitude], zoom: 6, duration: 1000 });
    }
  });
}

// ============ 视图切换 ============
function updateViewDisplay(view: string) {
  document.querySelectorAll('.nexus-nav-item').forEach(item => {
    item.classList.toggle('active', (item as HTMLElement).dataset.view === view);
  });

  const mapWrapper = document.getElementById('map-wrapper');
  const leftWrapper = document.getElementById('left-panel-wrapper');
  const rightWrapper = document.getElementById('right-panel-wrapper');

  if (view === 'geo') {
    if (mapWrapper) mapWrapper.style.display = 'block';
    if (leftWrapper) leftWrapper.style.display = 'block';
    if (rightWrapper) {
      rightWrapper.style.display = 'flex';
      rightWrapper.style.width = '460px';
      rightWrapper.style.minWidth = '460px';
      rightWrapper.style.maxWidth = '460px';
      rightWrapper.style.margin = '0';
      rightWrapper.style.padding = '16px';
    }
  } else {
    if (mapWrapper) mapWrapper.style.display = 'none';
    if (leftWrapper) leftWrapper.style.display = 'none';
    if (rightWrapper) {
      rightWrapper.style.display = 'flex';
      rightWrapper.style.width = '100%';
      rightWrapper.style.minWidth = '0';
      rightWrapper.style.maxWidth = 'none';
      rightWrapper.style.margin = '0';
      rightWrapper.style.padding = '16px 24px';
    }
  }

  setTimeout(() => map?.resize(), 100);
}

// ============ 渲染左侧面板（态势雷达）============
function renderLeftPanel(state: NexusState) {
  const el = document.getElementById('left-panel-content');
  if (!el) return;
  if (state.activeView !== 'geo') { el.innerHTML = ''; return; }

  const events = state.events.length > 0 ? state.events : DEFAULT_RADAR_EVENTS;
  const highRisk = [...events].filter(e => e.fatalities > 0).sort((a, b) => b.fatalities - a.fatalities).slice(0, 6);

  let html = `
    <div class="glass-panel" style="border-radius:var(--radius-xl);padding:var(--gutter);display:flex;flex-direction:column;gap:var(--gutter)">
      <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:8px">
        <h2 style="font-family:var(--font-headline);font-size:var(--text-headline-md);font-weight:500;color:var(--nexus-on-surface);margin:0">态势雷达</h2>
        <span style="color:var(--nexus-primary);font-size:20px">◎</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px">
  `;

  highRisk.forEach(ev => {
    const riskLevel = ev.fatalities >= 20 ? 'error' : ev.fatalities >= 10 ? 'tertiary' : 'primary';
    const riskText = ev.fatalities >= 20 ? '严重风险' : ev.fatalities >= 10 ? '高风险' : '中等风险';
    const eventTypeIcon = ev.event_type === '科技突破' ? '🔬' : ev.event_type === '政策动态' ? '📋' : '⚔️';
    html += `
      <div class="nexus-alert-item glass-card ${riskLevel}" data-id="${ev.id}" style="cursor:pointer">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
          <div class="nexus-alert-dot ${riskLevel} pulse-dot"></div>
          <span style="font-family:var(--font-label);font-size:var(--text-label-sm);font-weight:600;color:var(--nexus-${riskLevel})">${eventTypeIcon} ${riskText} · ${ev.region}</span>
        </div>
        <p style="font-family:var(--font-body);font-size:14px;color:var(--nexus-on-surface);margin:0;line-height:1.5">
          <strong>${ev.country} ${ev.location}</strong>：${ev.sub_event_type}，${ev.fatalities > 0 ? '伤亡' + ev.fatalities + '人' : '无伤亡'}
        </p>
        <p style="font-size:12px;color:var(--nexus-on-surface-variant);margin:4px 0 0;line-height:1.4">${ev.notes}</p>
      </div>
    `;
  });

  html += `</div></div>`;
  el.innerHTML = html;

  el.querySelectorAll('.nexus-alert-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = (item as HTMLElement).dataset.id;
      const event = events.find(e => e.id === id);
      if (event) nexusStore.selectEvent(event);
    });
  });
}

// ============ 渲染右侧面板 ============
function renderRightPanel(state: NexusState) {
  const el = document.getElementById('right-panel-content');
  if (!el) return;

  if (state.activeView === 'geo') {
    renderGeoRightPanel(el, state);
  } else if (state.activeView === 'stocks') {
    renderStocksFullView(el, state);
  } else if (state.activeView === 'news') {
    renderNewsFullView(el, state);
  } else if (state.activeView === 'ai-chat') {
    renderAIChatView(el, state);
  }
}

// ============ 态势感知右侧面板 ============
function renderGeoRightPanel(el: HTMLElement, state: NexusState) {
  const activeTab = state.activeRightTab;

  let html = `
    <div class="glass-panel" style="border-radius:var(--radius-xl);overflow:hidden;display:flex;flex-direction:column;max-height:calc(100vh - 100px);width:100%;max-width:100%;box-sizing:border-box">
      <div style="display:flex;border-bottom:1px solid rgba(255,255,255,0.1);background:rgba(0,0,0,0.2);flex-shrink:0">
        <button class="nexus-tab-btn ${activeTab === 'market' ? 'active' : ''}" data-tab="market" style="flex:1;padding:12px 8px;font-family:var(--font-label);font-size:12px;font-weight:600;border:none;cursor:pointer;transition:all 0.2s;border-bottom:2px solid ${activeTab === 'market' ? 'var(--nexus-primary)' : 'transparent'};background:${activeTab === 'market' ? 'rgba(192,193,255,0.1)' : 'transparent'};color:${activeTab === 'market' ? 'var(--nexus-primary)' : 'var(--nexus-on-surface-variant)'}">宏观大盘</button>
        <button class="nexus-tab-btn ${activeTab === 'prediction' ? 'active' : ''}" data-tab="prediction" style="flex:1;padding:12px 8px;font-family:var(--font-label);font-size:12px;font-weight:600;border:none;cursor:pointer;transition:all 0.2s;border-bottom:2px solid ${activeTab === 'prediction' ? 'var(--nexus-primary)' : 'transparent'};background:${activeTab === 'prediction' ? 'rgba(192,193,255,0.1)' : 'transparent'};color:${activeTab === 'prediction' ? 'var(--nexus-primary)' : 'var(--nexus-on-surface-variant)'}">投资预测</button>
        <button class="nexus-tab-btn ${activeTab === 'intel' ? 'active' : ''}" data-tab="intel" style="flex:1;padding:12px 8px;font-family:var(--font-label);font-size:12px;font-weight:600;border:none;cursor:pointer;transition:all 0.2s;border-bottom:2px solid ${activeTab === 'intel' ? 'var(--nexus-primary)' : 'transparent'};background:${activeTab === 'intel' ? 'rgba(192,193,255,0.1)' : 'transparent'};color:${activeTab === 'intel' ? 'var(--nexus-primary)' : 'var(--nexus-on-surface-variant)'}">情报流</button>
      </div>
      <div style="flex:1;overflow-y:auto;overflow-x:hidden;padding:16px;word-break:break-word;box-sizing:border-box">
  `;

  if (activeTab === 'market') {
    html += renderMarketContent(state.marketData);
  } else if (activeTab === 'prediction') {
    html += renderPredictionContent(state);
  } else if (activeTab === 'intel') {
    const news = state.newsTimeline.length > 0 ? state.newsTimeline : DEFAULT_NEWS;
    html += renderIntelContent(news);
  }

  html += `</div></div>`;
  el.innerHTML = html;

  el.querySelectorAll('.nexus-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = (btn as HTMLElement).dataset.tab as NexusState['activeRightTab'];
      if (tab) nexusStore.setRightTab(tab);
    });
  });
}

// ============ 宏观大盘内容 ============
function renderMarketContent(market: MarketData): string {
  if (!market.indices || market.indices.length === 0) {
    return `<div style="text-align:center;padding:40px;color:var(--nexus-on-surface-variant)">暂无市场数据，请检查后端服务</div>`;
  }

  let html = '';
  html += `<div style="margin-bottom:16px"><span class="nexus-data-label" style="margin-bottom:8px;display:block;font-weight:600">全球股指</span>`;
  html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">`;
  market.indices.forEach(idx => { html += renderMarketCard(idx); });
  html += `</div></div>`;

  if (market.commodities && market.commodities.length > 0) {
    html += `<div style="margin-bottom:16px"><span class="nexus-data-label" style="margin-bottom:8px;display:block;font-weight:600">大宗商品</span>`;
    html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">`;
    market.commodities.forEach(idx => { html += renderMarketCard(idx); });
    html += `</div></div>`;
  }

  if (market.forex && market.forex.length > 0) {
    html += `<div><span class="nexus-data-label" style="margin-bottom:8px;display:block;font-weight:600">汇率</span>`;
    html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">`;
    market.forex.forEach(idx => { html += renderMarketCard(idx); });
    html += `</div></div>`;
  }

  return html;
}

function renderMarketCard(idx: any): string {
  const cls = idx.changePercent > 0 ? 'positive' : idx.changePercent < 0 ? 'negative' : 'neutral';
  return `
    <div class="nexus-data-card glass-card" style="padding:12px">
      <span style="font-size:11px;color:var(--nexus-on-surface-variant);display:block;margin-bottom:4px">${idx.name}</span>
      <span style="font-size:18px;font-weight:600;color:var(--nexus-${cls === 'positive' ? 'primary' : cls === 'negative' ? 'error' : 'on-surface'});display:block">${idx.price.toFixed(2)}</span>
      <span style="font-size:11px;color:var(--nexus-${cls === 'positive' ? 'primary' : cls === 'negative' ? 'error' : 'on-surface-variant'})">${idx.change >= 0 ? '+' : ''}${idx.change.toFixed(2)} (${idx.changePercent >= 0 ? '+' : ''}${idx.changePercent.toFixed(2)}%)</span>
    </div>
  `;
}

// ============ 投资预测内容（强制JSON卡片布局）============
function renderPredictionContent(state: NexusState): string {
  const riskScore = Math.min(100, Math.floor((state.events.length > 0 ? state.events : DEFAULT_RADAR_EVENTS).reduce((s, e) => s + e.fatalities, 0) / 10));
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
      const actionCls = rec.action === 'BUY' ? 'buy' : rec.action === 'SELL' ? 'sell' : 'hold';
      const actionText = rec.action === 'BUY' ? '看多' : rec.action === 'SELL' ? '看空' : '持有';
      const borderColor = rec.action === 'BUY' ? '#22c55e' : rec.action === 'SELL' ? '#ef4444' : '#f59e0b';
      const trendIcon = rec.action === 'BUY' ? '↑' : rec.action === 'SELL' ? '↓' : '→';
      html += `
        <div class="glass-card" style="border-left:3px solid ${borderColor};padding:12px;border-radius:var(--radius-md);cursor:pointer" onclick="window.showStockDetail && window.showStockDetail('${rec.symbol}')">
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
    });
    html += `</div>`;
  } else {
    html += `<div style="text-align:center;padding:20px;color:var(--nexus-on-surface-variant)">暂无推荐，请先配置AI API</div>`;
  }

  html += `</div>`;
  html += `<div style="font-size:10px;color:var(--nexus-on-surface-variant);opacity:0.5;padding:8px;border-top:1px solid rgba(255,255,255,0.05);margin-top:12px">以上推荐基于历史数据统计分析，不构成投资建议。</div>`;

  return html;
}

// ============ 情报流内容（中文）============
function renderIntelContent(news: EconomicNews[]): string {
  if (news.length === 0) {
    return `<div style="text-align:center;padding:40px;color:var(--nexus-on-surface-variant)">暂无情报数据</div>`;
  }

  let html = `<div style="position:relative">`;
  html += `<div style="position:absolute;left:15px;top:0;bottom:0;width:1px;background:rgba(255,255,255,0.1);z-index:0"></div>`;

  news.slice(0, 20).forEach(item => {
    const impactCls = item.impact === '负面' ? 'error' : item.impact === '正面' ? 'primary' : 'tertiary';
    const impactText = item.impact === '负面' ? '利空' : item.impact === '正面' ? '利多' : '中性';
    const time = new Date(item.date).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });

    html += `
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
  });

  html += `</div>`;
  return html;
}

// ============ AI对话视图 ============
function renderAIChatView(el: HTMLElement, state: NexusState) {
  el.innerHTML = `
    <div class="glass-panel" style="border-radius:var(--radius-xl);display:flex;flex-direction:column;height:calc(100vh - 120px);max-width:900px;margin:0 auto">
      <div style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;gap:8px">
        <span style="font-size:20px">🤖</span>
        <div>
          <h2 style="font-family:var(--font-headline);font-size:16px;font-weight:600;color:var(--nexus-on-surface);margin:0">AI 态势对话</h2>
          <span style="font-size:11px;color:var(--nexus-on-surface-variant)">基于实时数据的智能分析</span>
        </div>
      </div>
      <div id="ai-chat-messages" style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px">
        <div class="glass-card" style="padding:12px;border-radius:var(--radius-md);align-self:flex-start;max-width:80%">
          <p style="margin:0;font-size:13px;line-height:1.6;color:var(--nexus-on-surface)">您好！我是NexusAI态势分析助手。您可以问我：</p>
          <ul style="margin:8px 0 0;padding-left:16px;font-size:12px;color:var(--nexus-on-surface-variant)">
            <li>分析当前中东局势对原油的影响</li>
            <li>俄乌冲突最新进展及市场影响</li>
            <li>中国芯片产业突破对A股的影响</li>
            <li>美联储降息预期对全球资产配置建议</li>
          </ul>
        </div>
      </div>
      <div style="padding:16px;border-top:1px solid rgba(255,255,255,0.1);display:flex;gap:8px">
        <input id="ai-chat-input" type="text" placeholder="输入您的问题..." style="flex:1;background:var(--nexus-surface-container);border:1px solid rgba(255,255,255,0.1);border-radius:var(--radius-md);padding:10px 14px;color:var(--nexus-on-surface);font-size:13px;outline:0" />
        <button id="ai-chat-send" class="nexus-btn-primary" style="padding:10px 20px">发送</button>
      </div>
    </div>
  `;

  const input = document.getElementById('ai-chat-input') as HTMLInputElement;
  const sendBtn = document.getElementById('ai-chat-send');
  const messagesEl = document.getElementById('ai-chat-messages');

  const sendMessage = async () => {
    const question = input.value.trim();
    if (!question) return;

    input.value = '';
    messagesEl!.innerHTML += `
      <div class="glass-card" style="padding:12px;border-radius:var(--radius-md);align-self:flex-end;max-width:80%;background:rgba(192,193,255,0.1)">
        <p style="margin:0;font-size:13px;line-height:1.6;color:var(--nexus-on-surface)">${question}</p>
      </div>
    `;

    messagesEl!.innerHTML += `
      <div id="ai-loading" class="glass-card" style="padding:12px;border-radius:var(--radius-md);align-self:flex-start;max-width:80%">
        <p style="margin:0;font-size:13px;color:var(--nexus-on-surface-variant)">正在分析中...</p>
      </div>
    `;
    messagesEl!.scrollTop = messagesEl!.scrollHeight;

    try {
      const cfg = loadConfig();
      if (!cfg.apiKey) {
        throw new Error('请先配置API Key');
      }

      const events = nexusStore.getState().events.length > 0 ? nexusStore.getState().events : DEFAULT_RADAR_EVENTS;
      const news = nexusStore.getState().newsTimeline.length > 0 ? nexusStore.getState().newsTimeline : DEFAULT_NEWS;

      const context = events.slice(0, 10).map(e => `[${e.date}] ${e.country} ${e.location}: ${e.notes}`).join('\n');
      const newsContext = news.slice(0, 10).map(n => `[${n.date}] ${n.title} (${n.source})`).join('\n');

      const resp = await fetch(`${cfg.apiUrl}/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${cfg.apiKey}` },
        body: JSON.stringify({
          model: cfg.model,
          messages: [
            { role: 'system', content: '你是NexusAI态势分析助手。基于提供的实时数据回答用户问题。只输出数据中存在的内容，严禁编造。输出简洁专业的中文分析。' },
            { role: 'user', content: `当前冲突数据：\n${context}\n\n当前新闻：\n${newsContext}\n\n用户问题：${question}` }
          ],
          temperature: 0.3,
          max_tokens: 1000
        })
      });

      if (!resp.ok) throw new Error('API请求失败');
      const data = await resp.json();
      const answer = data.choices?.[0]?.message?.content || '无法获取回答';

      document.getElementById('ai-loading')?.remove();
      messagesEl!.innerHTML += `
        <div class="glass-card" style="padding:12px;border-radius:var(--radius-md);align-self:flex-start;max-width:80%">
          <p style="margin:0;font-size:13px;line-height:1.6;color:var(--nexus-on-surface);white-space:pre-wrap">${answer}</p>
        </div>
      `;
    } catch (err: any) {
      document.getElementById('ai-loading')?.remove();
      messagesEl!.innerHTML += `
        <div class="glass-card" style="padding:12px;border-radius:var(--radius-md);align-self:flex-start;max-width:80%;border-left:3px solid var(--nexus-error)">
          <p style="margin:0;font-size:13px;color:var(--nexus-error)">${err.message || '请求失败'}</p>
        </div>
      `;
    }

    messagesEl!.scrollTop = messagesEl!.scrollHeight;
  };

  sendBtn?.addEventListener('click', sendMessage);
  input?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });
}

// ============ 资产配置全屏视图（带个股卡片+详情抽屉）============
function renderStocksFullView(el: HTMLElement, state: NexusState) {
  const market = state.marketData;
  const stocks = (market as any).stocks || [];

  // 按市场分组
  const usStocks = stocks.filter((s: any) => s.market === '美股');
  const cnStocks = stocks.filter((s: any) => s.market === 'A股');
  const hkStocks = stocks.filter((s: any) => s.market === '港股');

  let html = `
    <div style="width:100%;box-sizing:border-box">
      <h2 style="font-family:var(--font-headline);font-size:20px;font-weight:600;color:var(--nexus-on-surface);margin:0 0 16px">全球市场概览</h2>
      ${renderMarketContent(market)}

      ${usStocks.length > 0 ? `
      <div style="margin-top:24px">
        <h3 style="font-family:var(--font-headline);font-size:16px;font-weight:600;color:var(--nexus-on-surface);margin:0 0 12px">🇺🇸 美股核心标的</h3>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
          ${usStocks.map((s: any) => renderStockCard(s)).join('')}
        </div>
      </div>` : ''}

      ${cnStocks.length > 0 ? `
      <div style="margin-top:24px">
        <h3 style="font-family:var(--font-headline);font-size:16px;font-weight:600;color:var(--nexus-on-surface);margin:0 0 12px">🇨🇳 A股核心标的</h3>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
          ${cnStocks.map((s: any) => renderStockCard(s)).join('')}
        </div>
      </div>` : ''}

      ${hkStocks.length > 0 ? `
      <div style="margin-top:24px">
        <h3 style="font-family:var(--font-headline);font-size:16px;font-weight:600;color:var(--nexus-on-surface);margin:0 0 12px">🇭🇰 港股核心标的</h3>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">
          ${hkStocks.map((s: any) => renderStockCard(s)).join('')}
        </div>
      </div>` : ''}
    </div>
  `;

  el.innerHTML = html;

  // 绑定卡片点击事件
  el.querySelectorAll('.stock-card-clickable').forEach(card => {
    card.addEventListener('click', () => {
      const symbol = (card as HTMLElement).dataset.symbol;
      const stock = stocks.find((s: any) => s.symbol === symbol);
      if (stock) showStockDetailDrawer(stock);
    });
  });
}

// ============ 渲染单个股票卡片 ============
function renderStockCard(stock: any): string {
  const cls = stock.changePercent > 0 ? 'positive' : stock.changePercent < 0 ? 'negative' : 'neutral';
  const trendIcon = stock.changePercent > 0 ? '↑' : stock.changePercent < 0 ? '↓' : '→';
  const borderColor = stock.changePercent > 0 ? '#22c55e' : stock.changePercent < 0 ? '#ef4444' : '#6b7280';
  const sectorColor = stock.sector === '能源' ? '#f59e0b' : stock.sector === '军工' ? '#ef4444' : stock.sector === '半导体' ? '#8b5cf6' : stock.sector === '科技' ? '#3b82f6' : '#6b7280';

  return `
    <div class="stock-card-clickable glass-card" data-symbol="${stock.symbol}" style="cursor:pointer;padding:12px;border-radius:var(--radius-md);border-left:3px solid ${borderColor};transition:all 0.2s;position:relative;overflow:hidden">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px">
        <div>
          <span style="font-size:15px;font-weight:700;color:var(--nexus-on-surface)">${stock.symbol}</span>
          <span style="font-size:11px;color:var(--nexus-on-surface-variant);margin-left:6px">${stock.name}</span>
        </div>
        <span style="font-size:16px;color:${borderColor}">${trendIcon}</span>
      </div>
      <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:6px">
        <span style="font-size:20px;font-weight:700;color:var(--nexus-on-surface)">${stock.price.toFixed(2)}</span>
        <span style="font-size:12px;color:${borderColor};font-weight:600">${stock.change >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:10px;padding:2px 6px;border-radius:4px;background:${sectorColor}22;color:${sectorColor}">${stock.sector || stock.market}</span>
        <span style="font-size:10px;color:var(--nexus-on-surface-variant)">点击查看详情</span>
      </div>
    </div>
  `;
}

// ============ 显示股票详情抽屉 ============
function showStockDetailDrawer(stock: any) {
  // 移除已存在的抽屉
  document.getElementById('stock-detail-drawer')?.remove();

  const cls = stock.changePercent > 0 ? 'positive' : stock.changePercent < 0 ? 'negative' : 'neutral';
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
          <div class="glass-card" style="padding:12px;border-radius:var(--radius-md)">
            <span style="font-size:11px;color:var(--nexus-on-surface-variant)">涨跌幅</span>
            <span style="font-size:18px;font-weight:700;color:${borderColor};display:block;margin-top:4px">${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%</span>
          </div>
          <div class="glass-card" style="padding:12px;border-radius:var(--radius-md)">
            <span style="font-size:11px;color:var(--nexus-on-surface-variant)">更新时间</span>
            <span style="font-size:12px;color:var(--nexus-on-surface);display:block;margin-top:4px">${new Date(stock.lastUpdate).toLocaleString('zh-CN')}</span>
          </div>
        </div>

        <div class="glass-card" style="padding:16px;border-radius:var(--radius-md);margin-bottom:20px;border-left:3px solid var(--nexus-primary)">
          <h3 style="font-family:var(--font-headline);font-size:14px;font-weight:600;color:var(--nexus-primary);margin:0 0 12px">🤖 AI 地缘政治影响分析</h3>
          <div id="stock-ai-analysis" style="font-size:13px;line-height:1.6;color:var(--nexus-on-surface)">
            <p style="margin:0 0 8px">基于当前地缘政治局势分析：</p>
            <ul style="margin:0;padding-left:16px">
              <li>当前中东紧张局势对${stock.sector || stock.market}板块存在一定影响</li>
              <li>建议关注相关政策变化和市场动态</li>
              <li>以上分析基于公开信息，不构成投资建议</li>
            </ul>
          </div>
        </div>

        <div style="font-size:10px;color:var(--nexus-on-surface-variant);opacity:0.5;padding:8px;border-top:1px solid rgba(255,255,255,0.05)">
          免责声明：以上数据仅供参考，不构成投资建议。投资有风险，入市需谨慎。
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(drawer);

  // 添加动画样式
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideInRight {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
  `;
  document.head.appendChild(style);
}

// ============ 新闻流全屏视图 ============
function renderNewsFullView(el: HTMLElement, state: NexusState) {
  const news = state.newsTimeline.length > 0 ? state.newsTimeline : DEFAULT_NEWS;
  el.innerHTML = `
    <div style="max-width:800px;margin:0 auto">
      <h2 style="font-family:var(--font-headline);font-size:20px;font-weight:600;color:var(--nexus-on-surface);margin:0 0 16px">实时情报流</h2>
      ${renderIntelContent(news)}
    </div>
  `;
}

// ============ 渲染底部滚动条 ============
function renderTicker(state: NexusState) {
  const el = document.getElementById('ticker-content');
  if (!el) return;

  const events = state.events.length > 0 ? state.events : DEFAULT_RADAR_EVENTS;
  const news = state.newsTimeline.length > 0 ? state.newsTimeline : DEFAULT_NEWS;

  const items: string[] = [];
  items.push(`<span style="color:var(--nexus-primary);margin:0 32px">NEXUS AI 系统状态：正常运行</span>`);

  events.filter(e => e.fatalities >= 10).slice(0, 3).forEach(ev => {
    items.push(`<span style="color:var(--nexus-error);margin:0 32px">警报：${ev.country} ${ev.location} ${ev.notes}</span>`);
  });

  news.slice(0, 5).forEach(n => {
    const color = n.impact === '负面' ? 'var(--nexus-error)' : n.impact === '正面' ? 'var(--nexus-primary)' : 'var(--nexus-on-surface)';
    items.push(`<span style="color:${color};margin:0 32px">${n.title}</span>`);
  });

  items.push(...items);
  el.innerHTML = items.join('<span style="margin:0 16px;color:rgba(255,255,255,0.3)">|</span>');
}

// ============ 更新头部风险指数 ============
function updateHeaderRisk(state: NexusState) {
  const events = state.events.length > 0 ? state.events : DEFAULT_RADAR_EVENTS;
  const riskScore = Math.min(100, Math.floor(events.reduce((s, e) => s + e.fatalities, 0) / 10));
  const riskEl = document.getElementById('header-risk');
  if (riskEl) {
    riskEl.textContent = `${riskScore}`;
    riskEl.className = `nexus-data-value ${riskScore > 60 ? 'negative' : riskScore > 30 ? '' : 'positive'}`;
  }
}

// ============ 加载初始数据 ============
async function loadInitialData() {
  nexusStore.setLoading(true);

  try {
    const { fetchConflictData, fetchNewsData, fetchMarketData, generateAIAnalysis } = await import('./api/nexusService');

    const [events, news, market] = await Promise.allSettled([
      fetchConflictData(),
      fetchNewsData(),
      fetchMarketData(),
    ]);

    if (events.status === 'fulfilled' && events.value.length > 0) nexusStore.setEvents(events.value);
    else nexusStore.setEvents(DEFAULT_RADAR_EVENTS);

    if (news.status === 'fulfilled' && news.value.length > 0) nexusStore.setNews(news.value);
    else nexusStore.setNews(DEFAULT_NEWS);

    if (market.status === 'fulfilled' && market.value.indices && market.value.indices.length > 0) {
      nexusStore.setMarketData(market.value);
    } else {
      // 使用默认市场数据
      const now = new Date().toISOString();
      nexusStore.setMarketData({
        indices: [
          { symbol: 'SPX', name: '标普500', price: 5432.10, change: 28.45, changePercent: 0.53, lastUpdate: now, market: '美股' },
          { symbol: 'IXIC', name: '纳斯达克', price: 17187.90, change: 112.30, changePercent: 0.66, lastUpdate: now, market: '美股' },
          { symbol: 'DJI', name: '道琼斯', price: 39127.14, change: 45.67, changePercent: 0.12, lastUpdate: now, market: '美股' },
          { symbol: 'CSI300', name: '沪深300', price: 3856.32, change: -12.45, changePercent: -0.32, lastUpdate: now, market: 'A股' },
          { symbol: 'HSI', name: '恒生指数', price: 18234.56, change: -156.78, changePercent: -0.85, lastUpdate: now, market: '港股' },
        ],
        stocks: [
          { symbol: 'AAPL', name: '苹果', price: 185.23, change: 2.45, changePercent: 1.34, lastUpdate: now, market: '美股', sector: '科技' },
          { symbol: 'NVDA', name: '英伟达', price: 876.54, change: 23.45, changePercent: 2.75, lastUpdate: now, market: '美股', sector: '半导体' },
          { symbol: 'TSLA', name: '特斯拉', price: 178.90, change: -3.45, changePercent: -1.89, lastUpdate: now, market: '美股', sector: '新能源' },
          { symbol: 'XOM', name: '埃克森美孚', price: 112.34, change: 1.23, changePercent: 1.11, lastUpdate: now, market: '美股', sector: '能源' },
          { symbol: 'LMT', name: '洛克希德马丁', price: 456.78, change: 8.90, changePercent: 1.99, lastUpdate: now, market: '美股', sector: '军工' },
          { symbol: '600519', name: '贵州茅台', price: 1678.00, change: -12.50, changePercent: -0.74, lastUpdate: now, market: 'A股', sector: '白酒' },
          { symbol: '300750', name: '宁德时代', price: 198.56, change: 5.23, changePercent: 2.71, lastUpdate: now, market: 'A股', sector: '新能源' },
          { symbol: '601318', name: '中国平安', price: 45.67, change: 0.89, changePercent: 1.99, lastUpdate: now, market: 'A股', sector: '金融' },
          { symbol: '0700', name: '腾讯控股', price: 378.40, change: -4.60, changePercent: -1.20, lastUpdate: now, market: '港股', sector: '科技' },
          { symbol: '9988', name: '阿里巴巴', price: 78.90, change: 1.20, changePercent: 1.54, lastUpdate: now, market: '港股', sector: '电商' },
          { symbol: '1810', name: '小米集团', price: 18.45, change: 0.35, changePercent: 1.93, lastUpdate: now, market: '港股', sector: '科技' },
        ],
        commodities: [
          { symbol: 'GC', name: '黄金', price: 2345.60, change: 15.30, changePercent: 0.66, lastUpdate: now, market: '大宗商品', unit: '美元/盎司' },
          { symbol: 'CL', name: 'WTI原油', price: 82.45, change: 1.23, changePercent: 1.52, lastUpdate: now, market: '大宗商品', unit: '美元/桶' },
          { symbol: 'BZ', name: '布伦特原油', price: 85.20, change: 0.85, changePercent: 1.01, lastUpdate: now, market: '大宗商品', unit: '美元/桶' },
        ],
        forex: [
          { symbol: 'USDCNY', name: '美元/人民币', price: 7.2456, change: 0.0023, changePercent: 0.03, lastUpdate: now, market: '汇率' },
          { symbol: 'EURUSD', name: '欧元/美元', price: 1.0867, change: 0.0012, changePercent: 0.11, lastUpdate: now, market: '汇率' },
        ]
      });
    }

    await checkApiStatus();

    const cfg = loadConfig();
    if (cfg.apiKey) {
      try {
        const aiResult = await generateAIAnalysis(
          nexusStore.getState().events,
          nexusStore.getState().newsTimeline,
          'stocks'
        );
        if (aiResult.stocks) nexusStore.setStockRecommendations(aiResult.stocks);
      } catch (e) {
        console.warn('AI analysis failed:', e);
      }
    }
  } catch (e) {
    console.error('Data initialization failed:', e);
    nexusStore.setEvents(DEFAULT_RADAR_EVENTS);
    nexusStore.setNews(DEFAULT_NEWS);
  } finally {
    nexusStore.setLoading(false);
  }
}

// ============ 实时轮询引擎 ============
function startPolling() {
  if (pollingTimer) clearInterval(pollingTimer);

  pollingTimer = window.setInterval(async () => {
    try {
      const { fetchConflictData, fetchNewsData, fetchMarketData } = await import('./api/nexusService');

      const [events, news, market] = await Promise.allSettled([
        fetchConflictData(),
        fetchNewsData(),
        fetchMarketData(),
      ]);

      if (events.status === 'fulfilled' && events.value.length > 0) nexusStore.setEvents(events.value);
      if (news.status === 'fulfilled' && news.value.length > 0) nexusStore.setNews(news.value);
      if (market.status === 'fulfilled') nexusStore.setMarketData(market.value);

      await checkApiStatus();
    } catch (e) {
      console.warn('Polling failed:', e);
    }
  }, 3 * 60 * 1000);
}