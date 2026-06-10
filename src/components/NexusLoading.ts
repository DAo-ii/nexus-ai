// NexusAI 军工级全局加载组件
// 特点：零依赖、纯CSS动画、GPU加速、首屏即渲染

export class NexusLoading {
  private container: HTMLElement;
  private progressBar: HTMLElement;
  private statusText: HTMLElement;
  private progress: number = 0;
  private isDone: boolean = false;

  constructor() {
    this.container = document.createElement('div');
    this.container.id = 'nexus-loading-overlay';
    this.container.innerHTML = this.getTemplate();
    document.body.prepend(this.container);

    this.progressBar = this.container.querySelector('.nexus-progress-fill')!;
    this.statusText = this.container.querySelector('.nexus-status-text')!;
    this.injectStyles();
    this.startProgressSimulation();
  }

  private getTemplate(): string {
    return `
      <div class="nexus-loading-backdrop">
        <div class="nexus-loading-content">
          <div class="nexus-logo-container">
            <div class="nexus-logo-ring"></div>
            <div class="nexus-logo-ring nexus-logo-ring-2"></div>
            <div class="nexus-logo-core">
              <span class="nexus-logo-text">N</span>
            </div>
          </div>
          <h1 class="nexus-loading-title">NexusAI</h1>
          <p class="nexus-loading-subtitle">全球态势感知与投资分析平台</p>
          <div class="nexus-progress-container">
            <div class="nexus-progress-track">
              <div class="nexus-progress-fill"></div>
            </div>
            <div class="nexus-progress-info">
              <span class="nexus-status-text">系统初始化中...</span>
              <span class="nexus-progress-percent">0%</span>
            </div>
          </div>
          <div class="nexus-loading-modules">
            <div class="nexus-module-item" data-module="map">
              <div class="nexus-module-dot"></div>
              <span>地图引擎</span>
            </div>
            <div class="nexus-module-item" data-module="data">
              <div class="nexus-module-dot"></div>
              <span>数据源</span>
            </div>
            <div class="nexus-module-item" data-module="ai">
              <div class="nexus-module-dot"></div>
              <span>AI分析</span>
            </div>
            <div class="nexus-module-item" data-module="ui">
              <div class="nexus-module-dot"></div>
              <span>界面渲染</span>
            </div>
          </div>
        </div>
        <div class="nexus-scan-line"></div>
      </div>
    `;
  }

  private injectStyles(): void {
    const style = document.createElement('style');
    style.textContent = `
      #nexus-loading-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        pointer-events: all;
        transition: opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1), 
                    visibility 0.6s cubic-bezier(0.4, 0, 0.2, 1);
      }

      #nexus-loading-overlay.fade-out {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }

      .nexus-loading-backdrop {
        width: 100%;
        height: 100%;
        background: #08090d;
        background-image: 
          radial-gradient(ellipse at 50% 50%, rgba(99, 102, 241, 0.08) 0%, transparent 70%),
          radial-gradient(circle at 20% 80%, rgba(139, 92, 246, 0.05) 0%, transparent 50%),
          radial-gradient(circle at 80% 20%, rgba(59, 130, 246, 0.05) 0%, transparent 50%);
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
      }

      .nexus-loading-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 24px;
        position: relative;
        z-index: 2;
      }

      .nexus-logo-container {
        width: 120px;
        height: 120px;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .nexus-logo-ring {
        position: absolute;
        inset: 0;
        border: 2px solid rgba(99, 102, 241, 0.3);
        border-radius: 50%;
        border-top-color: #6366f1;
        animation: nexus-ring-spin 2s linear infinite;
      }

      .nexus-logo-ring-2 {
        inset: 10px;
        border-color: rgba(139, 92, 246, 0.2);
        border-top-color: #8b5cf6;
        animation-duration: 3s;
        animation-direction: reverse;
      }

      .nexus-logo-core {
        width: 60px;
        height: 60px;
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
        border-radius: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 
          0 0 30px rgba(99, 102, 241, 0.4),
          0 0 60px rgba(99, 102, 241, 0.2),
          inset 0 0 20px rgba(255, 255, 255, 0.1);
        animation: nexus-logo-pulse 2s ease-in-out infinite;
      }

      .nexus-logo-text {
        font-family: 'Inter', sans-serif;
        font-size: 32px;
        font-weight: 700;
        color: white;
        text-shadow: 0 0 20px rgba(255, 255, 255, 0.5);
      }

      .nexus-loading-title {
        font-family: 'Inter', sans-serif;
        font-size: 36px;
        font-weight: 700;
        color: white;
        margin: 0;
        letter-spacing: 8px;
        background: linear-gradient(135deg, #fff, #c7d2fe);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
      }

      .nexus-loading-subtitle {
        font-family: 'Noto Sans SC', sans-serif;
        font-size: 14px;
        color: rgba(255, 255, 255, 0.5);
        margin: 0;
        letter-spacing: 4px;
      }

      .nexus-progress-container {
        width: 320px;
        margin-top: 16px;
      }

      .nexus-progress-track {
        height: 4px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        overflow: hidden;
        position: relative;
      }

      .nexus-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, #6366f1, #8b5cf6, #a78bfa);
        border-radius: 2px;
        transition: width 0.3s ease-out;
        position: relative;
      }

      .nexus-progress-fill::after {
        content: '';
        position: absolute;
        right: 0;
        top: -2px;
        width: 8px;
        height: 8px;
        background: #a78bfa;
        border-radius: 50%;
        box-shadow: 0 0 12px rgba(167, 139, 250, 0.8);
      }

      .nexus-progress-info {
        display: flex;
        justify-content: space-between;
        margin-top: 12px;
        font-family: 'JetBrains Mono', monospace;
        font-size: 12px;
      }

      .nexus-status-text {
        color: rgba(255, 255, 255, 0.6);
      }

      .nexus-progress-percent {
        color: #818cf8;
        font-weight: 600;
      }

      .nexus-loading-modules {
        display: flex;
        gap: 24px;
        margin-top: 16px;
      }

      .nexus-module-item {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: 'Noto Sans SC', sans-serif;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.4);
        transition: color 0.3s;
      }

      .nexus-module-item.active {
        color: rgba(255, 255, 255, 0.8);
      }

      .nexus-module-item.done {
        color: #22c55e;
      }

      .nexus-module-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.2);
        transition: all 0.3s;
      }

      .nexus-module-item.active .nexus-module-dot {
        background: #6366f1;
        box-shadow: 0 0 8px rgba(99, 102, 241, 0.6);
        animation: nexus-dot-pulse 1s ease-in-out infinite;
      }

      .nexus-module-item.done .nexus-module-dot {
        background: #22c55e;
        box-shadow: 0 0 8px rgba(34, 197, 94, 0.6);
      }

      .nexus-module-item.done .nexus-module-dot::after {
        content: '✓';
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        font-size: 6px;
        color: white;
      }

      .nexus-scan-line {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 2px;
        background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.6), transparent);
        animation: nexus-scan 3s linear infinite;
        z-index: 3;
      }

      @keyframes nexus-ring-spin {
        to { transform: rotate(360deg); }
      }

      @keyframes nexus-logo-pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
      }

      @keyframes nexus-dot-pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.5; }
      }

      @keyframes nexus-scan {
        0% { transform: translateY(-100vh); }
        100% { transform: translateY(100vh); }
      }
    `;
    document.head.appendChild(style);
  }

  private startProgressSimulation(): void {
    const modules = ['map', 'data', 'ai', 'ui'];
    let currentModule = 0;

    const updateProgress = () => {
      if (this.isDone) return;

      this.progress = Math.min(this.progress + Math.random() * 15 + 5, 95);
      this.updateUI();

      if (this.progress > (currentModule + 1) * 25 && currentModule < modules.length) {
        const moduleEl = this.container.querySelector(`[data-module="${modules[currentModule]}"]`);
        if (moduleEl) {
          moduleEl.classList.add('active');
          setTimeout(() => {
            moduleEl.classList.remove('active');
            moduleEl.classList.add('done');
          }, 500);
        }
        currentModule++;
      }

      if (this.progress < 95) {
        setTimeout(updateProgress, 200 + Math.random() * 300);
      }
    };

    setTimeout(updateProgress, 500);
  }

  public updateStatus(text: string, progress?: number): void {
    if (this.statusText) {
      this.statusText.textContent = text;
    }
    if (progress !== undefined) {
      this.progress = Math.min(progress, 100);
      this.updateUI();
    }
  }

  public setModuleDone(module: string): void {
    const moduleEl = this.container.querySelector(`[data-module="${module}"]`);
    if (moduleEl) {
      moduleEl.classList.remove('active');
      moduleEl.classList.add('done');
    }
  }

  private updateUI(): void {
    if (this.progressBar) {
      this.progressBar.style.width = `${this.progress}%`;
    }
    const percentEl = this.container.querySelector('.nexus-progress-percent');
    if (percentEl) {
      percentEl.textContent = `${Math.round(this.progress)}%`;
    }
  }

  public done(): void {
    if (this.isDone) return;
    this.isDone = true;
    this.progress = 100;
    this.updateUI();
    this.updateStatus('系统就绪', 100);

    // 所有模块标记完成
    this.container.querySelectorAll('.nexus-module-item').forEach(el => {
      el.classList.remove('active');
      el.classList.add('done');
    });

    setTimeout(() => {
      this.container.classList.add('fade-out');
      setTimeout(() => {
        this.container.remove();
      }, 600);
    }, 500);
  }
}

// 全局单例
let loadingInstance: NexusLoading | null = null;

export function getLoadingInstance(): NexusLoading {
  if (!loadingInstance) {
    loadingInstance = new NexusLoading();
  }
  return loadingInstance;
}
