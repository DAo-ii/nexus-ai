/**
 * 事件处理器
 * 负责绑定所有用户交互事件
 */

import { nexusStore, type NexusState } from '../store/useNexusStore';
import { loadConfig, saveConfig } from '../config';
import { toast } from './ToastManager';
import { dataLoader } from './DataLoader';
import { checkApiStatus } from '../services/apiStatus';

export class EventHandler {
  bindAll() {
    this.bindNavigation();
    this.bindApiModal();
    this.bindRefreshButton();
  }

  private bindNavigation() {
    document.querySelectorAll('.nexus-nav-item').forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const view = (item as HTMLElement).dataset.view as NexusState['activeView'];
        if (view) {
          nexusStore.setView(view);
        }
      });
    });
  }

  private bindApiModal() {
    document.getElementById('btn-api')?.addEventListener('click', () => this.openApiModal());
    document.getElementById('close-api-modal')?.addEventListener('click', () => this.closeApiModal());
    document.getElementById('btn-save-api')?.addEventListener('click', () => this.saveApiConfig());
    document.getElementById('btn-test-api')?.addEventListener('click', () => this.testApiConnection());

    document.getElementById('api-modal')?.addEventListener('click', (e) => {
      if (e.target === document.getElementById('api-modal')) {
        this.closeApiModal();
      }
    });
  }

  private bindRefreshButton() {
    document.getElementById('btn-refresh')?.addEventListener('click', () => {
      dataLoader.loadInitialData();
    });
  }

  private openApiModal() {
    const modal = document.getElementById('api-modal');
    if (!modal) return;

    const cfg = loadConfig();
    const keyInput = document.getElementById('cfg-key') as HTMLInputElement;
    const urlInput = document.getElementById('cfg-url') as HTMLInputElement;
    const modelSelect = document.getElementById('cfg-model') as HTMLSelectElement;

    if (keyInput) keyInput.value = cfg.apiKey;
    if (urlInput) urlInput.value = cfg.apiUrl;
    if (modelSelect) modelSelect.value = cfg.model;

    modal.style.display = 'flex';
  }

  private closeApiModal() {
    const modal = document.getElementById('api-modal');
    if (modal) {
      modal.style.display = 'none';
    }
  }

  private async saveApiConfig() {
    const keyInput = document.getElementById('cfg-key') as HTMLInputElement;
    const urlInput = document.getElementById('cfg-url') as HTMLInputElement;
    const modelSelect = document.getElementById('cfg-model') as HTMLSelectElement;

    const apiKey = keyInput?.value.trim() || '';
    const apiUrl = urlInput?.value.trim() || '';
    const model = modelSelect?.value || 'mimo-v2.5';

    saveConfig({ apiKey, apiUrl, model });
    this.closeApiModal();
    toast.success('API配置已保存');

    await dataLoader.loadInitialData();
  }

  private async testApiConnection() {
    const btn = document.getElementById('btn-test-api') as HTMLButtonElement | null;
    if (btn) {
      btn.textContent = '测试中...';
      btn.disabled = true;
    }

    try {
      const isConnected = await checkApiStatus();
      if (isConnected) {
        toast.success('API连接成功');
      } else {
        toast.error('API连接失败', '后端服务');
      }
    } catch (err) {
      toast.error('API连接测试失败', '网络错误');
    } finally {
      const btn = document.getElementById('btn-test-api') as HTMLButtonElement | null;
      if (btn) {
        btn.textContent = '测试连接';
        btn.disabled = false;
      }
    }
  }
}

export const eventHandler = new EventHandler();
