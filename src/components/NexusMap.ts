import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { getChineseName } from '../data/countryNames';

export interface MapConfig {
  container: string | HTMLElement;
  center?: [number, number];
  zoom?: number;
}

export interface MapEventHandlers {
  onCountryClick?: (countryName: string) => void;
  onCountryHover?: (countryName: string | null) => void;
  onEventClick?: (eventId: string) => void;
  onMapReady?: () => void;
}

export class NexusMap {
  private map: maplibregl.Map | null = null;
  private config: MapConfig;
  private handlers: MapEventHandlers;

  constructor(config: MapConfig, handlers: MapEventHandlers = {}) {
    this.config = {
      center: [104, 35],
      zoom: 4,
      ...config
    };
    this.handlers = handlers;
  }

  public async init(): Promise<void> {
    const container = typeof this.config.container === 'string'
      ? document.getElementById(this.config.container)
      : this.config.container;

    if (!container) throw new Error('Map container not found');

    this.map = new maplibregl.Map({
      container,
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
        layers: [{
          id: 'gaode',
          type: 'raster',
          source: 'gaode'
        }]
      },
      center: this.config.center,
      zoom: this.config.zoom,
      minZoom: 3,
      maxZoom: 18,
      interactive: true,
      scrollZoom: true,
      dragPan: true,
      doubleClickZoom: true,
      touchZoomRotate: true
    });

    this.map.addControl(new maplibregl.NavigationControl(), 'bottom-right');
    this.map.addControl(new maplibregl.ScaleControl(), 'bottom-left');

    await new Promise<void>(resolve => {
      this.map!.on('load', () => {
        this.addEventLayers();
        this.setupInteractions();
        this.handlers.onMapReady?.();
        resolve();
      });
    });
  }

  private addEventLayers(): void {
    if (!this.map) return;

    this.map.addSource('events', {
      type: 'geojson',
      data: { type: 'FeatureCollection', features: [] }
    });

    this.map.addLayer({
      id: 'events-heatmap',
      type: 'heatmap',
      source: 'events',
      maxzoom: 8,
      paint: {
        'heatmap-weight': ['interpolate', ['linear'], ['get', 'fatalities'], 0, 0, 100, 1],
        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 8, 2],
        'heatmap-color': [
          'interpolate', ['linear'], ['heatmap-density'],
          0, 'rgba(236,72,153,0)',
          0.3, 'rgb(239,68,68)',
          0.6, 'rgb(245,158,11)',
          1, 'rgb(185,28,28)'
        ],
        'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 15, 8, 30],
        'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0.7, 8, 0.3]
      }
    });

    this.map.addLayer({
      id: 'events-circles',
      type: 'circle',
      source: 'events',
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 0, 4, 3, 8, 6, 14, 10, 22],
        'circle-color': [
          'match', ['get', 'eventType'],
          '武装冲突', '#ef4444',
          '爆炸袭击', '#f59e0b',
          '暴力事件', '#a855f7',
          '抗议示威', '#3b82f6',
          '科技突破', '#22c55e',
          '政策动态', '#06b6d4',
          '#6b7280'
        ],
        'circle-opacity': 0.8,
        'circle-stroke-width': 2,
        'circle-stroke-color': '#ffffff',
        'circle-stroke-opacity': 0.6
      }
    });
  }

  private setupInteractions(): void {
    if (!this.map) return;

    this.map.on('click', 'events-circles', (e) => {
      if (e.features?.length) {
        const eventId = e.features[0].properties?.id;
        if (eventId) this.handlers.onEventClick?.(eventId);
      }
    });

    this.map.on('mouseenter', 'events-circles', () => {
      if (this.map) this.map.getCanvas().style.cursor = 'pointer';
    });

    this.map.on('mouseleave', 'events-circles', () => {
      if (this.map) this.map.getCanvas().style.cursor = '';
    });
  }

  public updateEvents(events: any[]): void {
    if (!this.map || !this.map.getSource('events')) return;

    const features = events
      .filter(ev => ev.latitude && ev.longitude)
      .map(ev => ({
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [ev.longitude, ev.latitude] },
        properties: {
          id: ev.id,
          eventType: ev.event_type,
          country: ev.country,
          fatalities: ev.fatalities,
          date: ev.date
        }
      }));

    (this.map.getSource('events') as any).setData({
      type: 'FeatureCollection',
      features
    });
  }

  public flyTo(lng: number, lat: number, zoom: number = 6): void {
    this.map?.flyTo({ center: [lng, lat], zoom, duration: 1000 });
  }

  public resize(): void {
    this.map?.resize();
  }

  public destroy(): void {
    this.map?.remove();
    this.map = null;
  }

  public getMap(): maplibregl.Map | null {
    return this.map;
  }
}