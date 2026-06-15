/**
 * NexusAI 应用主入口
 * 协调各个模块的初始化和交互
 */

import './style.css';
import './styles/nexus-ui.css';
import { getLoadingInstance } from './components/NexusLoading';
import { nexusStore, type NexusState } from './store/useNexusStore';
import { mapModule } from './modules/MapModule';
import { layoutBuilder } from './modules/LayoutBuilder';
import { eventHandler } from './modules/EventHandler';
import { dataLoader } from './modules/DataLoader';
import { pollingEngine } from './modules/PollingEngine';
import { leftPanelRenderer } from './modules/LeftPanel';
import { rightPanelRenderer } from './modules/RightPanel';
import { tickerRenderer } from './modules/TickerRenderer';
import { toast } from './modules/ToastManager';

export class NexusApp {
  private loading = getLoadingInstance();

  async start() {
    console.log('🚀 NexusAI 启动中...');

    try {
      this.loading.updateStatus('正在初始化系统...', 10);
      console.log('✓ 步骤 1: 初始化加载界面');

      // 1. 构建布局
      console.log('  → 构建布局...');
      layoutBuilder.build();
      this.loading.updateStatus('界面构建完成', 20);
      console.log('✓ 步骤 2: 布局构建完成');

      // 2. 绑定事件
      console.log('  → 绑定事件...');
      eventHandler.bindAll();
      this.loading.updateStatus('事件绑定完成', 30);
      console.log('✓ 步骤 3: 事件绑定完成');

      // 3. 订阅状态变化
      console.log('  → 订阅状态...');
      this.subscribeToStore();
      this.loading.updateStatus('状态订阅完成', 40);
      console.log('✓ 步骤 4: 状态订阅完成');

      // 4. 初始化地图
      console.log('  → 初始化地图...');
      this.loading.updateStatus('正在加载地图引擎...', 50);
      await mapModule.initialize();
      this.loading.setModuleDone('map');
      this.loading.updateStatus('地图引擎加载完成', 70);
      console.log('✓ 步骤 5: 地图初始化完成');

      // 5. 加载初始数据
      console.log('  → 加载数据...');
      this.loading.updateStatus('正在加载数据...', 75);
      await dataLoader.loadInitialData();
      this.loading.setModuleDone('data');
      this.loading.updateStatus('数据加载完成', 85);
      console.log('✓ 步骤 6: 数据加载完成');

      // 6. 启动轮询
      console.log('  → 启动轮询...');
      pollingEngine.start();
      this.loading.setModuleDone('ai');
      this.loading.setModuleDone('ui');
      this.loading.updateStatus('系统就绪', 100);
      console.log('✓ 步骤 7: 系统就绪');

      // 7. 完成加载
      setTimeout(() => {
        this.loading.done();
        toast.success('NexusAI 系统启动完成');
        console.log('🎉 系统启动成功！');
      }, 500);

    } catch (err) {
      console.error('❌ 系统初始化失败:', err);
      console.error('错误堆栈:', err instanceof Error ? err.stack : '无堆栈信息');
      this.loading.updateStatus('初始化失败: ' + (err instanceof Error ? err.message : String(err)), 100);
      toast.error('系统初始化失败: ' + (err instanceof Error ? err.message : '未知错误'));
      setTimeout(() => this.loading.done(), 2000);
    }
  }

  private subscribeToStore() {
    nexusStore.subscribe((state: NexusState) => {
      // 更新地图数据
      console.log(`[App] Store update: ${state.events.length} events available`);
      if (state.events.length > 0) {
        console.log('[App] Updating map with events');
        mapModule.updateData(state.events);
      } else {
        console.log('[App] No events to display on map');
      }

      // 更新视图显示
      this.updateViewDisplay(state.activeView);

      // 渲染左侧面板
      leftPanelRenderer.render(state);

      // 渲染右侧面板
      rightPanelRenderer.render(state);

      // 渲染底部滚动条
      tickerRenderer.render(state);

      // 更新头部风险指数
      this.updateHeaderRisk(state);

      // 飞行到选中的事件
      if (state.activeEvent) {
        mapModule.flyTo(state.activeEvent.longitude, state.activeEvent.latitude);
      }
    });
  }

  private updateViewDisplay(view: string) {
    // 更新导航高亮
    document.querySelectorAll('.nexus-nav-item').forEach(item => {
      item.classList.toggle('active', (item as HTMLElement).dataset.view === view);
    });

    // 更新面板显示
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

    // 调整地图大小
    mapModule.resize();
  }

  private updateHeaderRisk(state: NexusState) {
    const events = state.events;
    const riskScore = Math.min(100, Math.floor(events.reduce((s, e) => s + e.fatalities, 0) / 10));
    const riskEl = document.getElementById('header-risk');

    if (riskEl) {
      riskEl.textContent = `${riskScore}`;
      riskEl.className = `nexus-data-value ${riskScore > 60 ? 'negative' : riskScore > 30 ? '' : 'positive'}`;
    }
  }
}

// 启动应用
const app = new NexusApp();
document.addEventListener('DOMContentLoaded', () => {
  app.start();
});
