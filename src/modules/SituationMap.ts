/**
 * 事态雷达地图模块
 * 负责在地图上显示事件标记和热力图
 */

import maplibregl from 'maplibre-gl';
import type { SituationEvent, SeverityLevel } from '../types/SituationEvent';
import { getSeverityWeight } from '../utils/eventScorer';

export class SituationMap {
  private map: maplibregl.Map | null = null;
  private markers: maplibregl.Marker[] = [];
  private popups: maplibregl.Popup[] = [];

  // 严重程度颜色映射
  private readonly SEVERITY_COLORS: Record<SeverityLevel, string> = {
    critical: '#dc2626', // 红色
    high: '#f97316',     // 橙色
    medium: '#eab308',   // 黄色
    low: '#3b82f6'       // 蓝色
  };

  // 严重程度图标大小
  private readonly SEVERITY_SIZES: Record<SeverityLevel, number> = {
    critical: 16,
    high: 12,
    medium: 10,
    low: 8
  };

  constructor(map: maplibregl.Map) {
    this.map = map;
    this.initializeLayers();
  }

  /**
   * 初始化地图图层
   */
  private initializeLayers(): void {
    if (!this.map) return;

    // 添加事件数据源
    this.map.addSource('situation-events', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] }
    });

    // 添加热力图层
    this.map.addLayer({
      id: 'situation-heatmap',
      type: 'heatmap',
      source: 'situation-events',
      maxzoom: 9,
      paint: {
        'heatmap-weight': ['interpolate', ['linear'], ['get', 'weight'], 0, 0, 4, 1],
        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 1, 9, 3],
        'heatmap-color': [
          'interpolate', ['linear'], ['heatmap-density'],
          0, 'rgba(33,102,172,0)',
          0.2, 'rgb(103,169,207)',
          0.4, 'rgb(209,229,240)',
          0.6, 'rgb(253,219,199)',
          0.8, 'rgb(239,138,98)',
          1, 'rgb(178,24,43)'
        ],
        'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 2, 9, 20],
        'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 7, 1, 9, 0]
      }
    });

    // 添加圆形标记图层
    this.map.addLayer({
      id: 'situation-circles',
      type: 'circle',
      source: 'situation-events',
      minzoom: 4,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 4, 4, 10, 16],
        'circle-color': ['get', 'color'],
        'circle-opacity': 0.8,
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff',
        'circle-stroke-opacity': 0.6
      }
    });

    // 添加点击事件
    this.map.on('click', 'situation-circles', (e) => {
      if (e.features && e.features.length > 0) {
        this.showEventPopup(e.features[0]);
      }
    });

    // 添加鼠标悬停效果
    this.map.on('mouseenter', 'situation-circles', () => {
      if (this.map) this.map.getCanvas().style.cursor = 'pointer';
    });

    this.map.on('mouseleave', 'situation-circles', () => {
      if (this.map) this.map.getCanvas().style.cursor = '';
    });
  }

  /**
   * 更新地图上的事件显示
   */
  updateEvents(events: SituationEvent[]): void {
    if (!this.map) return;

    // 清除现有标记
    this.clearMarkers();

    // 创建 GeoJSON 特征
    const features = events
      .filter(e => e.location)
      .map(event => ({
        type: 'Feature' as const,
        geometry: {
          type: 'Point' as const,
          coordinates: [event.location!.lng, event.location!.lat]
        },
        properties: {
          id: event.id,
          title: event.title,
          description: event.description,
          severity: event.severity,
          type: event.type,
          color: this.SEVERITY_COLORS[event.severity],
          weight: getSeverityWeight(event.severity),
          timestamp: event.timestamp
        }
      }));

    // 更新数据源
    const source = this.map.getSource('situation-events');
    if (source) {
      (source as maplibregl.GeoJSONSource).setData({
        type: 'FeatureCollection',
        features
      });
    }

    // 添加重要事件的标记
    events
      .filter(e => e.location && (e.severity === 'critical' || e.severity === 'high'))
      .forEach(event => {
        this.addMarker(event);
      });
  }

  /**
   * 添加标记点
   */
  private addMarker(event: SituationEvent): void {
    if (!this.map || !event.location) return;

    const color = this.SEVERITY_COLORS[event.severity];
    const size = this.SEVERITY_SIZES[event.severity];

    const marker = new maplibregl.Marker({
      color: color,
      scale: size / 10
    })
      .setLngLat([event.location.lng, event.location.lat])
      .addTo(this.map);

    // 添加点击事件
    marker.getElement().addEventListener('click', () => {
      this.showEventDetails(event);
    });

    this.markers.push(marker);
  }

  /**
   * 显示事件详情弹窗
   */
  private showEventPopup(feature: any): void {
    if (!this.map) return;

    const coordinates = (feature.geometry as any).coordinates.slice();
    const properties = feature.properties;

    const severityLabels: Record<string, string> = {
      critical: '🔴 严重',
      high: '🟠 高危',
      medium: '🟡 中等',
      low: '🔵 低危'
    };

    const popup = new maplibregl.Popup({
      closeButton: true,
      closeOnClick: true
    })
      .setLngLat(coordinates)
      .setHTML(`
        <div style="max-width: 300px; font-family: Arial, sans-serif;">
          <h4 style="margin: 0 0 10px 0; color: ${properties.color};">
            ${properties.title}
          </h4>
          <p style="margin: 5px 0; font-size: 12px;">
            <strong>类型:</strong> ${properties.type}<br>
            <strong>严重程度:</strong> ${severityLabels[properties.severity]}<br>
            <strong>时间:</strong> ${new Date(properties.timestamp).toLocaleString('zh-CN')}
          </p>
          <p style="margin: 10px 0 0 0; font-size: 11px; color: #666;">
            ${properties.description ? properties.description.substring(0, 100) + '...' : ''}
          </p>
        </div>
      `)
      .addTo(this.map);

    this.popups.push(popup);
  }

  /**
   * 显示事件详情（独立方法）
   */
  private showEventDetails(event: SituationEvent): void {
    // 可以打开侧面板或模态框显示详细信息
    console.log('Event details:', event);
    // TODO: 实现详情面板
  }

  /**
   * 清除所有标记
   */
  private clearMarkers(): void {
    this.markers.forEach(marker => marker.remove());
    this.markers = [];
  }

  /**
   * 清除所有弹窗
   */
  clearPopups(): void {
    this.popups.forEach(popup => popup.remove());
    this.popups = [];
  }

  /**
   * 飞行到指定位置
   */
  flyTo(lng: number, lat: number, zoom: number = 6): void {
    if (this.map) {
      this.map.flyTo({
        center: [lng, lat],
        zoom,
        duration: 1000
      });
    }
  }

  /**
   * 适配所有事件的视图
   */
  fitToEvents(events: SituationEvent[]): void {
    if (!this.map || events.length === 0) return;

    const coordinates = events
      .filter(e => e.location)
      .map(e => [e.location!.lng, e.location!.lat]);

    if (coordinates.length === 0) return;

    const bounds = coordinates.reduce((bounds, coord) => {
      return bounds.extend(coord as [number, number]);
    }, new maplibregl.LngLatBounds(
      coordinates[0] as [number, number],
      coordinates[0] as [number, number]
    ));

    this.map.fitBounds(bounds, { padding: 50 });
  }

  /**
   * 销毁地图模块
   */
  destroy(): void {
    this.clearMarkers();
    this.clearPopups();
    this.map = null;
  }
}

export default SituationMap;
