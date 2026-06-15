/**
 * 布局构建器
 * 负责生成应用的DOM结构
 */

export class LayoutBuilder {
  build() {
    const app = document.getElementById('app');
    if (!app) return;

    app.innerHTML = this.getMainLayout();
  }

  private getMainLayout(): string {
    return `
      <header class="nexus-header">
        ${this.getHeaderContent()}
      </header>

      <main style="flex:1;display:flex;overflow:hidden;position:relative">
        ${this.getMapSection()}
        ${this.getUIOverlay()}
      </main>

      <footer class="nexus-ticker" id="ticker-footer">
        ${this.getTickerSection()}
      </footer>

      ${this.getApiModal()}
      ${this.getDetailModal()}
    `;
  }

  private getHeaderContent(): string {
    return `
      <div style="display:flex;align-items:center;gap:24px">
        <span class="nexus-logo text-gradient">NexusAI</span>
        <nav class="nexus-nav">
          <a class="nexus-nav-item active" data-view="geo" href="#">策略分析</a>
          <a class="nexus-nav-item" data-view="stocks" href="#">资产配置</a>
          <a class="nexus-nav-item" data-view="news" href="#">情报流</a>
          <a class="nexus-nav-item" data-view="ai-chat" href="#">AI对话</a>
        </nav>
      </div>
      <div style="display:flex;align-items:center;gap:16px">
        ${this.getApiStatusIndicator()}
        <span class="nexus-data-label">全球地缘波动指数</span>
        <span id="header-risk" class="nexus-data-value negative" style="font-size:18px">--</span>
        <button id="btn-api" class="nexus-btn-outline" style="font-size:11px">API配置</button>
        <button id="btn-refresh" class="nexus-btn-outline" style="font-size:11px">刷新</button>
      </div>
    `;
  }

  private getApiStatusIndicator(): string {
    return `
      <div id="api-status" style="display:flex;align-items:center;gap:6px;cursor:pointer" title="API连接状态">
        <div id="api-status-dot" style="width:8px;height:8px;border-radius:50%;background:#ef4444"></div>
        <span id="api-status-text" style="font-size:11px;color:var(--nexus-on-surface-variant)">检测中</span>
      </div>
    `;
  }

  private getMapSection(): string {
    return `
      <div id="map-wrapper" style="position:absolute;inset:0;z-index:0;filter:invert(85%) hue-rotate(180deg) brightness(90%) contrast(110%)">
        <div id="map" style="width:100%;height:100%"></div>
      </div>
    `;
  }

  private getUIOverlay(): string {
    return `
      <div id="ui-overlay" style="position:absolute;inset:0;z-index:10;pointer-events:none;display:flex">
        <div id="left-panel-wrapper" style="padding:16px;pointer-events:auto;width:320px;flex-shrink:0;overflow-y:auto;max-height:100%">
          <div id="left-panel-content"></div>
        </div>
        <div style="flex:1"></div>
        <div id="right-panel-wrapper" style="padding:16px;pointer-events:auto;width:460px;min-width:460px;max-width:460px;flex-shrink:0;overflow:hidden;max-height:100%;display:flex;flex-direction:column">
          <div id="right-panel-content" style="flex:1;overflow-y:auto;overflow-x:hidden"></div>
        </div>
      </div>
    `;
  }

  private getTickerSection(): string {
    return `
      <div class="ticker-wrap" style="height:100%;display:flex;align-items:center">
        <div id="ticker-content" class="ticker" style="font-family:var(--font-body);font-size:14px;color:var(--nexus-on-surface-variant);padding:0 16px"></div>
      </div>
    `;
  }

  private getApiModal(): string {
    return `
      <div id="api-modal" style="position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;z-index:999">
        <div class="glass-panel" style="border-radius:var(--radius-xl);width:420px;max-width:90vw;max-height:90vh;overflow-y:auto">
          <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,0.1)">
            <span style="font-family:var(--font-headline);font-size:16px;font-weight:600;color:var(--nexus-on-surface)">API 接入配置</span>
            <button id="close-api-modal" style="background:none;border:none;color:var(--nexus-on-surface-variant);cursor:pointer;font-size:18px">×</button>
          </div>
          <div style="padding:18px">
            <div style="margin-bottom:20px">
              <h4 style="font-family:var(--font-headline);font-size:14px;font-weight:600;color:var(--nexus-primary);margin:0 0 12px 0;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.1)">AI 模型配置</h4>
              ${this.getApiFormFields()}
            </div>
            <button id="btn-save-api" class="nexus-btn-primary" style="width:100%">保存配置</button>
            <button id="btn-test-api" class="nexus-btn-outline" style="width:100%;margin-top:10px">测试连接</button>
          </div>
        </div>
      </div>
    `;
  }

  private getApiFormFields(): string {
    return `
      <div style="margin-bottom:14px">
        <label style="display:block;font-size:12px;color:var(--nexus-on-surface-variant);margin-bottom:5px;font-weight:500">MiMo API Key</label>
        <input id="cfg-key" type="password" placeholder="sk-..." style="width:100%;background:var(--nexus-surface-container);border:1px solid rgba(255,255,255,0.1);border-radius:var(--radius-md);padding:9px 12px;color:var(--nexus-on-surface);font-size:13px;outline:0;box-sizing:border-box" />
      </div>
      <div style="margin-bottom:14px">
        <label style="display:block;font-size:12px;color:var(--nexus-on-surface-variant);margin-bottom:5px;font-weight:500">API 地址</label>
        <input id="cfg-url" type="text" value="https://api.mimo.xiaomi.com/v1" style="width:100%;background:var(--nexus-surface-container);border:1px solid rgba(255,255,255,0.1);border-radius:var(--radius-md);padding:9px 12px;color:var(--nexus-on-surface);font-size:13px;outline:0;box-sizing:border-box" />
      </div>
      <div style="margin-bottom:14px">
        <label style="display:block;font-size:12px;color:var(--nexus-on-surface-variant);margin-bottom:5px;font-weight:500">模型选择</label>
        <select id="cfg-model" style="width:100%;background:var(--nexus-surface-container);border:1px solid rgba(255,255,255,0.1);border-radius:var(--radius-md);padding:9px 12px;color:var(--nexus-on-surface);font-size:13px;outline:0;box-sizing:border-box">
          <option value="mimo-v2.5">MiMo v2.5（推荐）</option>
          <option value="mimo-v2-pro">MiMo v2 Pro（更强）</option>
        </select>
      </div>
    `;
  }

  private getDetailModal(): string {
    return `
      <div id="detail-modal" style="position:fixed;inset:0;background:rgba(0,0,0,0.6);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;z-index:1000">
        <div class="glass-panel" id="detail-modal-content" style="border-radius:var(--radius-xl);width:600px;max-width:90vw;max-height:80vh;overflow-y:auto">
        </div>
      </div>
    `;
  }
}

export const layoutBuilder = new LayoutBuilder();
