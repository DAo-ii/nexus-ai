/**
 * 右侧面板渲染器
 * 协调各个子视图的渲染
 */

import { nexusStore, type NexusState } from '../store/useNexusStore';
import { geoPanelRenderer } from './panels/GeoPanel';
import { stocksRenderer } from './panels/StocksRenderer';
import { newsRenderer } from './panels/NewsRenderer';
import { aiChatRenderer } from './panels/AIChatRenderer';

export class RightPanelRenderer {
  render(state: NexusState) {
    const el = document.getElementById('right-panel-content');
    if (!el) return;

    switch (state.activeView) {
      case 'geo':
        geoPanelRenderer.render(el, state);
        break;
      case 'stocks':
        stocksRenderer.render(el, state);
        break;
      case 'news':
        newsRenderer.render(el, state);
        break;
      case 'ai-chat':
        aiChatRenderer.render(el, state);
        break;
    }
  }
}

export const rightPanelRenderer = new RightPanelRenderer();
