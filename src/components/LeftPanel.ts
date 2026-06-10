// NexusAI 左侧面板 — 态势雷达
// 严格遵循 nexusai_6/code.html 设计
import type { ConflictEvent } from '../types';
import { nexusStore } from '../store/useNexusStore';

// ============ 创建左侧面板HTML ============
export function createLeftPanel(): string {
  return `
    <aside class="nexus-radar-panel">
      <div class="glass-panel" style="border-radius:var(--radius-xl);padding:var(--gutter);display:flex;flex-direction:column;gap:var(--gutter)">
        <div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(255,255,255,0.1);padding-bottom:8px">
          <h2 style="font-family:var(--font-headline);font-size:var(--text-headline-md);font-weight:500;color:var(--nexus-on-surface);margin:0">态势雷达</h2>
          <span style="color:var(--nexus-primary);font-size:20px">◎</span>
        </div>
        <div id="radar-alerts" class="flex flex-col gap-3"></div>
      </div>
    </aside>
  `;
}

// ============ 渲染态势雷达 ============
export function renderRadarAlerts(events: ConflictEvent[]): void {
  const el = document.getElementById('radar-alerts');
  if (!el) return;

  // 按伤亡排序，取前5个高风险事件
  const highRisk = [...events]
    .filter(e => e.fatalities > 0)
    .sort((a, b) => b.fatalities - a.fatalities)
    .slice(0, 5);

  // 按地区分组统计
  const regionStats: Record<string, { count: number; fatalities: number }> = {};
  events.forEach(e => {
    if (!regionStats[e.region]) regionStats[e.region] = { count: 0, fatalities: 0 };
    regionStats[e.region].count++;
    regionStats[e.region].fatalities += e.fatalities;
  });

  const topRegions = Object.entries(regionStats)
    .sort((a, b) => b[1].fatalities - a[1].fatalities)
    .slice(0, 3);

  let html = '';

  // 高风险事件
  highRisk.forEach((ev, i) => {
    const riskLevel = ev.fatalities >= 20 ? 'error' : ev.fatalities >= 10 ? 'tertiary' : 'primary';
    const riskText = ev.fatalities >= 20 ? '严重风险' : ev.fatalities >= 10 ? '高风险' : '中等风险';
    const region = ev.region || ev.country;

    html += `
      <div class="nexus-alert-item glass-card ${riskLevel}" data-id="${ev.id}">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
          <div class="nexus-alert-dot ${riskLevel} pulse-dot"></div>
          <span style="font-family:var(--font-label);font-size:var(--text-label-sm);font-weight:600;color:var(--nexus-${riskLevel})">${riskText} · ${region}</span>
        </div>
        <p style="font-family:var(--font-body);font-size:14px;color:var(--nexus-on-surface);margin:0;line-height:1.5">
          ${ev.country} ${ev.location}：${ev.sub_event_type}，伤亡${ev.fatalities}人。${ev.notes ? ev.notes.slice(0, 60) + '...' : ''}
        </p>
      </div>
    `;
  });

  // 热点地区摘要
  if (topRegions.length > 0) {
    html += `
      <div style="margin-top:16px;padding-top:16px;border-top:1px solid rgba(255,255,255,0.1)">
        <span style="font-family:var(--font-label);font-size:var(--text-label-sm);font-weight:600;color:var(--nexus-on-surface-variant);display:block;margin-bottom:12px">热点地区</span>
    `;

    topRegions.forEach(([region, stats]) => {
      html += `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.05)">
          <span style="font-family:var(--font-body);font-size:14px;color:var(--nexus-on-surface)">${region}</span>
          <span style="font-family:var(--font-data);font-size:14px;color:var(--nexus-error)">${stats.count}起 · ${stats.fatalities}人伤亡</span>
        </div>
      `;
    });

    html += `</div>`;
  }

  el.innerHTML = html;

  // 绑定点击事件
  el.querySelectorAll('.nexus-alert-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = (item as HTMLElement).dataset.id;
      const event = events.find(e => e.id === id);
      if (event) {
        nexusStore.selectEvent(event);
      }
    });
  });
}
