/**
 * 事态仪表盘
 * 整合地图和雷达界面的主入口
 */

import type { SituationEvent } from '../types/SituationEvent';
import { SituationRadar } from './SituationRadar';
import { SituationMap } from '../modules/SituationMap';
import maplibregl from 'maplibre-gl';

export class SituationDashboard {
  private mapContainer: HTMLElement | null = null;
  private radarContainer: HTMLElement | null = null;
  private map: maplibregl.Map | null = null;
  private situationMap: SituationMap | null = null;
  private radar: SituationRadar | null = null;

  constructor(
    mapContainerId: string,
    radarContainerId: string
  ) {
    this.mapContainer = document.getElementById(mapContainerId);
    this.radarContainer = document.getElementById(radarContainerId);
  }

  /**
   * 初始化仪表盘
   */
  async initialize(): Promise<void> {
    if (!this.mapContainer || !this.radarContainer) {
      console.error('Containers not found');
      return;
    }

    // 初始化地图
    this.initializeMap();

    // 初始化雷达界面
    this.initializeRadar();

    // 等待地图加载完成后更新数据
    this.map?.on('load', () => {
      this.situationMap = new SituationMap(this.map!);
      this.updateMapWithEvents();
    });
  }

  /**
   * 初始化地图
   */
  private initializeMap(): void {
    if (!this.mapContainer) return;

    this.map = new maplibregl.Map({
      container: this.mapContainer,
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
            tileSize: 256,
            attribution: '© 高德地图'
          }
        },
        layers: [
          { id: 'gaode', type: 'raster', source: 'gaode' }
        ]
      },
      center: [104, 35],
      zoom: 4,
      minZoom: 3,
      maxZoom: 18
    });

    this.map.addControl(new maplibregl.NavigationControl(), 'bottom-right');
  }

  /**
   * 初始化雷达界面
   */
  private initializeRadar(): void {
    if (!this.radarContainer) return;

    this.radar = new SituationRadar(
      this.radarContainer.id,
      (event: SituationEvent) => this.handleEventSelect(event)
    );

    this.radar.initialize();
  }

  /**
   * 处理事件选择
   */
  private handleEventSelect(event: SituationEvent): void {
    // 在地图上飞行到事件位置
    if (event.location && this.situationMap) {
      this.situationMap.flyTo(event.location.lng, event.location.lat, 8);
    }

    console.log('Selected event:', event);
  }

  /**
   * 更新地图数据
   */
  private updateMapWithEvents(): void {
    if (!this.situationMap || !this.radar) return;

    const events = this.radar.getFilteredEvents();
    this.situationMap.updateEvents(events);
    this.situationMap.fitToEvents(events);
  }

  /**
   * 刷新数据
   */
  async refresh(): Promise<void> {
    if (this.radar) {
      await this.radar.refresh();
      this.updateMapWithEvents();
    }
  }

  /**
   * 获取当前事件
   */
  getEvents(): SituationEvent[] {
    return this.radar?.getFilteredEvents() || [];
  }

  /**
   * 销毁仪表盘
   */
  destroy(): void {
    this.situationMap?.destroy();
    this.radar?.destroy();
    this.map?.remove();
  }
}

export default SituationDashboard;
