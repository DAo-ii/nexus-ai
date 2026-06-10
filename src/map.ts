// Map visualization using MapLibre GL
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import type { ConflictEvent } from './types';

const EVENT_COLORS: Record<string, string> = {
  'Battles': '#f43f5e',
  'Explosions': '#f59e0b',
  'Violence': '#a855f7',
  'Protests': '#3b82f6',
  'Riots': '#f97316',
};

let map: maplibregl.Map | null = null;
let markers: maplibregl.Marker[] = [];

export function initMap(container: HTMLElement): void {
  map = new maplibregl.Map({
    container,
    style: {
      version: 8,
      sources: {
        'osm': {
          type: 'raster',
          tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
          tileSize: 256,
          attribution: '© OpenStreetMap',
        },
      },
      layers: [{
        id: 'osm',
        type: 'raster',
        source: 'osm',
        paint: {
          'raster-saturation': -0.8,
          'raster-brightness-min': 0.2,
          'raster-brightness-max': 0.5,
          'raster-contrast': 0.3,
        },
      }],
    },
    center: [30, 25],
    zoom: 2.5,
    minZoom: 2,
    maxZoom: 18,
    attributionControl: false,
  });

  map.addControl(new maplibregl.NavigationControl(), 'bottom-right');
  
  // Dark map overlay
  map.on('load', () => {
    map!.setPaintProperty('osm', 'raster-brightness-max', 0.4);
  });
}

export function updateMap(events: ConflictEvent[]): void {
  if (!map) return;

  // Clear existing markers
  markers.forEach(m => m.remove());
  markers = [];

  events.forEach(event => {
    if (!event.latitude || !event.longitude) return;

    const color = EVENT_COLORS[event.event_type] || '#6b7280';
    const size = Math.max(8, Math.min(20, 4 + event.fatalities * 1.5));

    // Create marker element
    const el = document.createElement('div');
    el.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: ${color};
      box-shadow: 0 0 ${size}px ${color}80, 0 0 ${size * 2}px ${color}40;
      cursor: pointer;
      transition: transform 0.2s;
    `;
    el.addEventListener('mouseenter', () => { el.style.transform = 'scale(1.3)'; });
    el.addEventListener('mouseleave', () => { el.style.transform = 'scale(1)'; });

    // Create popup
    const popup = new maplibregl.Popup({
      offset: 10,
      closeButton: false,
      maxWidth: '250px',
    }).setHTML(`
      <div class="popup-title">${event.sub_event_type} — ${event.country}</div>
      <div class="popup-meta">${event.admin1} · ${event.date}</div>
      ${event.fatalities > 0 ? `<div class="popup-fatalities">伤亡: ${event.fatalities} 人</div>` : ''}
      <div class="popup-meta" style="margin-top:4px">${event.actor1}${event.actor2 ? ' vs ' + event.actor2 : ''}</div>
      ${event.notes ? `<div style="margin-top:6px;font-size:11px;color:#94a3b8">${event.notes}</div>` : ''}
    `);

    const marker = new maplibregl.Marker({ element: el })
      .setLngLat([event.longitude, event.latitude])
      .setPopup(popup)
      .addTo(map!);

    markers.push(marker);
  });
}

export function flyTo(lat: number, lng: number, zoom = 5): void {
  map?.flyTo({ center: [lng, lat], zoom, duration: 1000 });
}

export function getMap(): maplibregl.Map | null {
  return map;
}
