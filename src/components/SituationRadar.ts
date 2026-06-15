/**
 * 事态雷达界面组件
 * 显示事件列表、筛选功能和信息汇总
 */

import type {
  SituationEvent,
  EventFilter,
  EventStats,
  EventType,
  SeverityLevel
} from '../types/SituationEvent';
import { situationService } from '../services/situationService';

export class SituationRadar {
  private container: HTMLElement | null = null;
  private events: SituationEvent[] = [];
  private filteredEvents: SituationEvent[] = [];
  private filter: EventFilter = {};
  private onEventSelect: ((event: SituationEvent) => void) | null = null;

  constructor(containerId: string, onEventSelect?: (event: SituationEvent) => void) {
    this.container = document.getElementById(containerId);
    this.onEventSelect = onEventSelect || null;
  }

  /**
   * 初始化界面
   */
  async initialize(): Promise<void> {
    if (!this.container) {
      console.error('Container not found');
      return;
    }

    // 加载数据
    await this.loadData();

    // 渲染界面
    this.render();

    // 设置事件监听
    this.setupEventListeners();
  }

  /**
   * 加载数据
   */
  private async loadData(): Promise<void> {
    try {
      this.events = await situationService.fetchAllEvents();
      this.filteredEvents = situationService.filterEvents(this.filter);
    } catch (error) {
      console.error('Failed to load situation data:', error);
    }
  }

  /**
   * 渲染界面
   */
  private render(): void {
    if (!this.container) return;

    const stats = situationService.getStats();

    this.container.innerHTML = `
      <div class="situation-radar" style="font-family: Arial, sans-serif; height: 100%; display: flex; flex-direction: column;">
        <!-- 头部统计 -->
        <div class="radar-header" style="background: #1a1a2e; color: white; padding: 15px; border-bottom: 2px solid #3b82f6;">
          <h3 style="margin: 0 0 10px 0; font-size: 18px;">
            📡 事态雷达 - 实时监控
          </h3>
          <div class="stats" style="display: flex; gap: 20px; font-size: 12px;">
            <span>总计: <strong>${stats.total}</strong></span>
            <span style="color: #dc2626;">严重: <strong>${stats.bySeverity.critical}</strong></span>
            <span style="color: #f97316;">高危: <strong>${stats.bySeverity.high}</strong></span>
            <span style="color: #eab308;">中等: <strong>${stats.bySeverity.medium}</strong></span>
            <span style="color: #3b82f6;">低危: <strong>${stats.bySeverity.low}</strong></span>
          </div>
        </div>

        <!-- 筛选器 -->
        <div class="filters" style="padding: 10px; background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
          <div style="display: flex; flex-wrap: wrap; gap: 10px;">
            <select id="typeFilter" style="padding: 5px; border-radius: 4px; border: 1px solid #ccc;">
              <option value="">所有类型</option>
              <option value="conflict">冲突事件</option>
              <option value="news">经济新闻</option>
              <option value="market">市场数据</option>
            </select>

            <select id="severityFilter" style="padding: 5px; border-radius: 4px; border: 1px solid #ccc;">
              <option value="">所有程度</option>
              <option value="critical">严重</option>
              <option value="high">高危</option>
              <option value="medium">中等</option>
              <option value="low">低危</option>
            </select>

            <input
              type="text"
              id="searchInput"
              placeholder="搜索事件..."
              style="flex: 1; min-width: 150px; padding: 5px; border-radius: 4px; border: 1px solid #ccc;"
            />

            <button id="refreshBtn" style="padding: 5px 10px; background: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer;">
              🔄 刷新
            </button>
          </div>
        </div>

        <!-- 事件列表 -->
        <div class="event-list" style="flex: 1; overflow-y: auto; padding: 10px;">
          ${this.renderEventList()}
        </div>

        <!-- 底部信息流 -->
        <div class="info-flow" style="background: #1a1a2e; color: white; padding: 10px; font-size: 11px; display: flex; justify-content: space-around;">
          <span>⚔️ 冲突: ${stats.byType.conflict}</span>
          <span>📰 新闻: ${stats.byType.news}</span>
          <span>📈 市场: ${stats.byType.market}</span>
          <span>🕐 更新: ${new Date(stats.lastUpdated).toLocaleTimeString('zh-CN')}</span>
        </div>
      </div>
    `;
  }

  /**
   * 渲染事件列表
   */
  private renderEventList(): string {
    if (this.filteredEvents.length === 0) {
      return '<p style="text-align: center; color: #666; padding: 20px;">暂无事件数据</p>';
    }

    const severityIcons: Record<string, string> = {
      critical: '🔴',
      high: '🟠',
      medium: '🟡',
      low: '🔵'
    };

    const typeIcons: Record<string, string> = {
      conflict: '⚔️',
      news: '📰',
      market: '📈'
    };

    return this.filteredEvents.map(event => `
      <div
        class="event-item"
        data-event-id="${event.id}"
        style="
          background: white;
          border-left: 4px solid ${this.getSeverityColor(event.severity)};
          padding: 12px;
          margin-bottom: 8px;
          border-radius: 4px;
          cursor: pointer;
          transition: background 0.2s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
        "
        onmouseover="this.style.background='#f0f9ff'"
        onmouseout="this.style.background='white'"
      >
        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
          <div style="flex: 1;">
            <div style="font-weight: bold; font-size: 14px; margin-bottom: 4px;">
              ${typeIcons[event.type]} ${event.title}
            </div>
            <div style="font-size: 12px; color: #666; margin-bottom: 6px;">
              ${event.description ? event.description.substring(0, 100) + '...' : ''}
            </div>
          </div>
          <div style="text-align: right; font-size: 11px; color: #999; min-width: 80px;">
            <div>${severityIcons[event.severity]} ${this.getSeverityLabel(event.severity)}</div>
            <div>${new Date(event.timestamp).toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        </div>

        ${event.location ? `
          <div style="font-size: 11px; color: #888; margin-top: 6px;">
            📍 ${event.location.name || '未知位置'}
          </div>
        ` : ''}

        ${event.keywords && event.keywords.length > 0 ? `
          <div style="margin-top: 8px;">
            ${event.keywords.map(kw => `
              <span style="
                display: inline-block;
                background: #e5e7eb;
                color: #374151;
                padding: 2px 6px;
                border-radius: 3px;
                font-size: 10px;
                margin-right: 4px;
                margin-bottom: 4px;
              ">${kw}</span>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `).join('');
  }

  /**
   * 获取严重程度颜色
   */
  private getSeverityColor(severity: SeverityLevel): string {
    const colors: Record<string, string> = {
      critical: '#dc2626',
      high: '#f97316',
      medium: '#eab308',
      low: '#3b82f6'
    };
    return colors[severity] || '#6b7280';
  }

  /**
   * 获取严重程度标签
   */
  private getSeverityLabel(severity: SeverityLevel): string {
    const labels: Record<string, string> = {
      critical: '严重',
      high: '高危',
      medium: '中等',
      low: '低危'
    };
    return labels[severity] || severity;
  }

  /**
   * 设置事件监听器
   */
  private setupEventListeners(): void {
    if (!this.container) return;

    // 类型筛选
    this.container.querySelector('#typeFilter')?.addEventListener('change', (e) => {
      const value = (e.target as HTMLSelectElement).value;
      this.filter.types = value ? [value as EventType] : undefined;
      this.applyFilter();
    });

    // 严重程度筛选
    this.container.querySelector('#severityFilter')?.addEventListener('change', (e) => {
      const value = (e.target as HTMLSelectElement).value;
      this.filter.severity = value ? [value as SeverityLevel] : undefined;
      this.applyFilter();
    });

    // 搜索框
    this.container.querySelector('#searchInput')?.addEventListener('input', (e) => {
      const value = (e.target as HTMLInputElement).value;
      this.filter.search = value || undefined;
      this.applyFilter();
    });

    // 刷新按钮
    this.container.querySelector('#refreshBtn')?.addEventListener('click', () => {
      this.loadData().then(() => this.render());
    });

    // 事件项点击
    this.container.addEventListener('click', (e) => {
      const eventItem = (e.target as HTMLElement).closest('.event-item') as HTMLElement;
      if (eventItem) {
        const eventId = eventItem.dataset.eventId;
        const event = this.events.find(e => e.id === eventId);
        if (event && this.onEventSelect) {
          this.onEventSelect(event);
        }
      }
    });
  }

  /**
   * 应用筛选器
   */
  private applyFilter(): void {
    this.filteredEvents = situationService.filterEvents(this.filter);
    const eventList = this.container?.querySelector('.event-list');
    if (eventList) {
      eventList.innerHTML = this.renderEventList();
    }
  }

  /**
   * 更新事件数据
   */
  async refresh(): Promise<void> {
    await this.loadData();
    this.render();
  }

  /**
   * 获取当前筛选的事件
   */
  getFilteredEvents(): SituationEvent[] {
    return this.filteredEvents;
  }

  /**
   * 销毁组件
   */
  destroy(): void {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

export default SituationRadar;
