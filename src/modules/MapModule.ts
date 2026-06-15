/**
 * 地图模块
 * 负责地图初始化、图层管理、数据更新
 */

import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { ConflictEvent } from '../types';
import { nexusStore } from '../store/useNexusStore';
import { COUNTRY_MAP } from '../utils/i18n';

export class MapModule {
  private map: maplibregl.Map | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      const el = document.getElementById('map');
      if (!el) {
        reject(new Error('Map container not found'));
        return;
      }

      let loadTimeout: ReturnType<typeof setTimeout> = setTimeout(() => {}, 0); // 初始化

      try {
        this.map = new maplibregl.Map({
          container: el,
          style: this.getMapStyle(),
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

        this.map.addControl(new maplibregl.NavigationControl(), 'bottom-right');
        this.map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');

        // 设置超时机制（15秒）
        loadTimeout = setTimeout(() => {
          console.warn('Map load timeout, proceeding anyway');
          this.addCountryLabels();
          this.bindMapEvents();
          this.isInitialized = true;
          resolve();
        }, 15000);

        this.map.on('load', () => {
          clearTimeout(loadTimeout);
          this.addEventLayers();
          this.addCountryLabels();
          this.bindMapEvents();
          this.isInitialized = true;
          resolve();
        });

        this.map.on('error', (e) => {
          // 只记录警告，不 reject（非致命错误）
          console.warn('Map non-fatal error:', e.message);
          // 不调用 reject，让地图继续初始化
        });
      } catch (err) {
        clearTimeout(loadTimeout);
        console.error('Map init failed:', err);
        reject(err);
      }
    });
  }

  private getMapStyle() {
    return {
      version: 8 as const,
      // 关键：添加glyphs URL，否则无法渲染文字标签
      glyphs: 'https://fonts.openmaptiles.org/{fontstack}/{range}.pbf',
      sources: {
        'gaode': {
          type: 'raster' as const,
          tiles: [
            'https://webrd01.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
            'https://webrd02.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
            'https://webrd03.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
            'https://webrd04.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}'
          ],
          tileSize: 256,
          attribution: '© 高德地图'
        },
        'osm': {
          type: 'raster' as const,
          tiles: [
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
          ],
          tileSize: 256,
          attribution: '© OpenStreetMap contributors'
        }
      },
      layers: [
        { id: 'gaode', type: 'raster' as const, source: 'gaode' },
        // 备用层（如果高德失败，可以切换到 OSM）
        // { id: 'osm', type: 'raster' as const, source: 'osm' }
      ]
    };
  }

  private addEventLayers() {
    if (!this.map) return;

    this.map.addSource('events', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] }
    });

    // 热力图层 - 使用固定权重，不依赖fatalities
    this.map.addLayer({
      id: 'events-heatmap',
      type: 'heatmap',
      source: 'events',
      maxzoom: 12,
      paint: {
        'heatmap-weight': 1, // 使用固定权重，确保所有事件都可见
        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 12, 3],
        'heatmap-color': [
          'interpolate', ['linear'], ['heatmap-density'],
          0, 'rgba(236,72,153,0)', 0.3, 'rgb(239,68,68)', 0.6, 'rgb(245,158,11)', 1, 'rgb(185,28,28)'
        ],
        'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 15, 12, 40],
        'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0.7, 12, 0.5]
      }
    });

    // 圆形标记层
    this.map.addLayer({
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
  }

  private addCountryLabels() {
    if (!this.map) return;

    // 使用统一的国家名称映射
    const countryNames = COUNTRY_MAP;

    // 创建国家标签数据源
    const countryFeatures = Object.entries(countryNames).map(([en, zh]) => ({
      type: 'Feature' as const,
      properties: { name: zh, nameEn: en },
      geometry: {
        type: 'Point' as const,
        coordinates: this.getCountryCenter(en)
      }
    }));

    this.map.addSource('country-labels', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: countryFeatures }
    });

    // 添加国家标签图层
    this.map.addLayer({
      id: 'country-labels',
      type: 'symbol',
      source: 'country-labels',
      minzoom: 2,
      maxzoom: 12,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['Noto Sans SC Regular', 'Microsoft YaHei', 'Arial Unicode MS Regular'],
        'text-size': [
          'interpolate', ['linear'], ['zoom'],
          2, 8,
          4, 10,
          6, 12,
          8, 14,
          10, 16,
          12, 18
        ],
        'text-anchor': 'center',
        'text-allow-overlap': false,
        'text-ignore-placement': false,
        'text-padding': 5,
        'text-max-width': 10,
      },
      paint: {
        'text-color': 'rgba(255, 255, 255, 0.9)',
        'text-halo-color': 'rgba(0, 0, 0, 0.8)',
        'text-halo-width': 2,
        'text-halo-blur': 1,
      }
    });
  }

  private getCountryCenter(country: string): [number, number] {
    const centers: Record<string, [number, number]> = {
      'China': [104.1954, 35.8617],
      'United States': [-95.7129, 37.0902],
      'Russia': [105.3188, 61.5240],
      'Ukraine': [31.1656, 48.3794],
      'Japan': [138.2529, 36.2048],
      'South Korea': [127.7669, 35.9078],
      'India': [78.9629, 20.5937],
      'Brazil': [-51.9253, -14.2350],
      'United Kingdom': [-3.4360, 55.3781],
      'France': [2.2137, 46.2276],
      'Germany': [10.4515, 51.1657],
      'Saudi Arabia': [45.0792, 23.8859],
      'Iran': [53.6880, 32.4279],
      'Israel': [34.8516, 31.0461],
      'Turkey': [35.2433, 38.9637],
      'Egypt': [30.8025, 26.8206],
      'South Africa': [22.9375, -30.5595],
      'Australia': [133.7751, -25.2744],
      'Canada': [-106.3468, 56.1304],
      'Mexico': [-102.5528, 23.6345],
      'Indonesia': [113.9213, -0.7893],
      'Thailand': [100.9925, 15.8700],
      'Vietnam': [108.2772, 14.0583],
      'Malaysia': [101.9758, 4.2105],
      'Singapore': [103.8198, 1.3521],
      'Philippines': [122.8786, 12.8797],
      'Taiwan': [120.9605, 23.6978],
      'New Zealand': [174.8860, -40.9006],
      'Argentina': [-63.6167, -38.4161],
      'Greece': [21.8243, 39.0742],
      'Portugal': [-8.2245, 39.3999],
      'Netherlands': [5.2913, 52.1326],
      'Sweden': [18.6435, 60.1282],
      'Norway': [8.4689, 60.4720],
      'Finland': [25.7482, 61.9241],
      'Poland': [19.1451, 51.9194],
      'UAE': [53.8478, 23.4241],
      'Kenya': [37.9062, -0.0236],
      'Ethiopia': [40.4897, 9.1450],
      'Morocco': [-7.0926, 31.7917],
    };

    return centers[country] || [0, 0];
  }

  private bindMapEvents() {
    if (!this.map) return;

    // 点击冲突事件时跳转到对应位置并显示详情
    this.map.on('click', 'events-circles', (e) => {
      if (e.features?.length) {
        const feature = e.features[0];
        const eventId = feature.properties?.id;
        const coordinates = (feature.geometry as any).coordinates;

        // 跳转到事件位置
        if (coordinates) {
          this.map?.flyTo({
            center: coordinates,
            zoom: 8,
            duration: 1000
          });
        }

        // 获取事件详情并显示
        const state = nexusStore.getState();
        const event = state.events.find(ev => ev.id === eventId);
        if (event) {
          nexusStore.selectEvent(event);
          this.showEventDetails(event);
        }
      }
    });

    this.map.on('mouseenter', 'events-circles', () => {
      if (this.map) this.map.getCanvas().style.cursor = 'pointer';
    });

    this.map.on('mouseleave', 'events-circles', () => {
      if (this.map) this.map.getCanvas().style.cursor = '';
    });
  }

  // 显示事件详情面板
  showEventDetails(event: ConflictEvent) {
    // 移除已存在的详情面板
    const existingPanel = document.getElementById('event-detail-panel');
    if (existingPanel) {
      existingPanel.remove();
    }

    // 创建详情面板
    const panel = document.createElement('div');
    panel.id = 'event-detail-panel';
    panel.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(17, 20, 23, 0.95);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 16px;
      padding: 24px;
      max-width: 500px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
      z-index: 10000;
      backdrop-filter: blur(20px);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    `;

    // 确定风险等级
    const riskLevel = event.fatalities >= 50 ? '严重' : event.fatalities >= 20 ? '高危' : event.fatalities >= 5 ? '中等' : '低危';
    const riskColor = event.fatalities >= 50 ? '#dc2626' : event.fatalities >= 20 ? '#f97316' : event.fatalities >= 5 ? '#eab308' : '#3b82f6';

    panel.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 20px;">
        <div>
          <h3 style="margin: 0 0 8px 0; color: #e1e2e7; font-size: 20px; font-weight: 600;">
            ${event.event_type}
          </h3>
          <div style="display: flex; gap: 8px; align-items: center;">
            <span style="background: ${riskColor}; color: white; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 600;">
              ${riskLevel}风险
            </span>
            <span style="color: #9ca3af; font-size: 14px;">
              ${event.region}
            </span>
          </div>
        </div>
        <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: #9ca3af; font-size: 24px; cursor: pointer; padding: 0; line-height: 1;">
          ×
        </button>
      </div>

      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px;">
        <div style="background: rgba(255, 255, 255, 0.05); padding: 12px; border-radius: 8px;">
          <div style="color: #9ca3af; font-size: 12px; margin-bottom: 4px;">国家/地区</div>
          <div style="color: #e1e2e7; font-size: 16px; font-weight: 500;">${event.country}</div>
        </div>
        <div style="background: rgba(255, 255, 255, 0.05); padding: 12px; border-radius: 8px;">
          <div style="color: #9ca3af; font-size: 12px; margin-bottom: 4px;">地点</div>
          <div style="color: #e1e2e7; font-size: 16px; font-weight: 500;">${event.location}</div>
        </div>
        <div style="background: rgba(255, 255, 255, 0.05); padding: 12px; border-radius: 8px;">
          <div style="color: #9ca3af; font-size: 12px; margin-bottom: 4px;">伤亡人数</div>
          <div style="color: ${riskColor}; font-size: 24px; font-weight: 700;">${event.fatalities}</div>
        </div>
        <div style="background: rgba(255, 255, 255, 0.05); padding: 12px; border-radius: 8px;">
          <div style="color: #9ca3af; font-size: 12px; margin-bottom: 4px;">事件类型</div>
          <div style="color: #e1e2e7; font-size: 16px; font-weight: 500;">${event.sub_event_type}</div>
        </div>
      </div>

      <div style="margin-bottom: 20px;">
        <div style="color: #9ca3af; font-size: 12px; margin-bottom: 8px;">事件详情</div>
        <div style="color: #e1e2e7; font-size: 14px; line-height: 1.6; background: rgba(255, 255, 255, 0.03); padding: 12px; border-radius: 8px;">
          ${event.notes || '暂无详细描述'}
        </div>
      </div>

      <div style="display: flex; gap: 12px; color: #9ca3af; font-size: 12px;">
        <span>📅 ${event.date}</span>
        <span>📰 来源: ${event.source}</span>
      </div>

      ${event.actor1 ? `
        <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid rgba(255, 255, 255, 0.1);">
          <div style="color: #9ca3af; font-size: 12px; margin-bottom: 8px;">相关方</div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <span style="background: rgba(139, 92, 246, 0.2); color: #a78bfa; padding: 4px 12px; border-radius: 12px; font-size: 12px;">
              ${event.actor1}
            </span>
            ${event.actor2 ? `
              <span style="background: rgba(236, 72, 153, 0.2); color: #f472b6; padding: 4px 12px; border-radius: 12px; font-size: 12px;">
                ${event.actor2}
              </span>
            ` : ''}
          </div>
        </div>
      ` : ''}
    `;

    document.body.appendChild(panel);

    // 点击背景关闭
    panel.addEventListener('click', (e) => {
      if (e.target === panel) {
        panel.remove();
      }
    });

    // ESC键关闭
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        panel.remove();
        document.removeEventListener('keydown', handleEsc);
      }
    };
    document.addEventListener('keydown', handleEsc);
  }

  updateData(events: ConflictEvent[]) {
    console.log(`[MapModule] updateData called with ${events.length} events`);

    if (!this.map) {
      console.warn('[MapModule] Map not initialized');
      return;
    }

    const source = this.map.getSource('events');
    if (!source) {
      console.warn('[MapModule] Events source not found');
      return;
    }

    const features = events
      .filter(ev => ev.latitude && ev.longitude)
      .map(ev => ({
        type: 'Feature' as const,
        geometry: {
          type: 'Point' as const,
          coordinates: [ev.longitude, ev.latitude]
        },
        properties: {
          id: ev.id,
          eventType: ev.event_type,
          subEventType: ev.sub_event_type,
          country: ev.country,
          location: ev.location,
          region: ev.region,
          fatalities: ev.fatalities,
          date: ev.date,
          source: ev.source,
          notes: ev.notes,
          actor1: ev.actor1,
          actor2: ev.actor2
        }
      }));

    console.log(`[MapModule] Setting ${features.length} features to map`);

    (source as maplibregl.GeoJSONSource)
      .setData({ type: 'FeatureCollection', features });

    console.log('[MapModule] Data update complete');
  }

  flyTo(longitude: number, latitude: number, zoom: number = 6) {
    if (this.map) {
      this.map.flyTo({
        center: [longitude, latitude],
        zoom,
        duration: 1000
      });
    }
  }

  resize() {
    if (this.map) {
      setTimeout(() => this.map?.resize(), 100);
    }
  }

  isReady(): boolean {
    return this.isInitialized;
  }
}

export const mapModule = new MapModule();
