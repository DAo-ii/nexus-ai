// NexusAI 军工级全局加载组件
// 特点：零依赖、纯CSS动画、GPU加速、首屏即渲染

// 导入外部 CSS
import '../styles/loading.css';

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
// 简化版本，CSS 已外部化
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
