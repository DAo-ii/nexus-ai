/**
 * Toast通知管理器
 * 提供用户友好的错误提示和状态反馈
 */

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface ToastOptions {
  message: string;
  type: ToastType;
  duration?: number;
  source?: string;
}

class ToastManager {
  private container: HTMLElement | null = null;
  private queue: ToastOptions[] = [];
  private isShowing = false;

  constructor() {
    this.createContainer();
  }

  private createContainer() {
    this.container = document.createElement('div');
    this.container.id = 'toast-container';
    this.container.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    `;
    document.body.appendChild(this.container);
  }

  show(options: ToastOptions) {
    this.queue.push(options);
    if (!this.isShowing) {
      this.processQueue();
    }
  }

  private processQueue() {
    if (this.queue.length === 0) {
      this.isShowing = false;
      return;
    }

    this.isShowing = true;
    const toast = this.queue.shift()!;
    this.displayToast(toast);
  }

  private displayToast(options: ToastOptions) {
    const toast = document.createElement('div');
    const colors = {
      success: { bg: '#22c55e', icon: '✓' },
      error: { bg: '#ef4444', icon: '✗' },
      warning: { bg: '#f59e0b', icon: '⚠' },
      info: { bg: '#3b82f6', icon: 'ℹ' }
    };

    const color = colors[options.type];

    toast.style.cssText = `
      background: rgba(30, 30, 40, 0.95);
      backdrop-filter: blur(10px);
      border-left: 4px solid ${color.bg};
      border-radius: 8px;
      padding: 12px 16px;
      min-width: 280px;
      max-width: 400px;
      pointer-events: auto;
      cursor: pointer;
      animation: slideIn 0.3s ease-out;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `;

    toast.innerHTML = `
      <div style="display: flex; align-items: center; gap: 10px;">
        <span style="
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background: ${color.bg};
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          color: white;
          font-weight: bold;
        ">${color.icon}</span>
        <div style="flex: 1;">
          <div style="
            font-size: 13px;
            color: rgba(255, 255, 255, 0.95);
            line-height: 1.4;
          ">${options.message}</div>
          ${options.source ? `
            <div style="
              font-size: 11px;
              color: rgba(255, 255, 255, 0.5);
              margin-top: 4px;
            ">来源: ${options.source}</div>
          ` : ''}
        </div>
        <span style="
          font-size: 16px;
          color: rgba(255, 255, 255, 0.3);
          padding: 4px;
        ">×</span>
      </div>
    `;

    toast.addEventListener('click', () => {
      toast.style.animation = 'slideOut 0.2s ease-in';
      setTimeout(() => {
        toast.remove();
        this.processQueue();
      }, 200);
    });

    this.container!.appendChild(toast);

    // 添加动画样式
    if (!document.getElementById('toast-animations')) {
      const style = document.createElement('style');
      style.id = 'toast-animations';
      style.textContent = `
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
          from { transform: translateX(0); opacity: 1; }
          to { transform: translateX(100%); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    // 自动关闭
    const duration = options.duration || 4000;
    setTimeout(() => {
      if (toast.parentElement) {
        toast.style.animation = 'slideOut 0.2s ease-in';
        setTimeout(() => {
          toast.remove();
          this.processQueue();
        }, 200);
      }
    }, duration);
  }

  success(message: string, source?: string) {
    this.show({ message, type: 'success', source });
  }

  error(message: string, source?: string) {
    this.show({ message, type: 'error', source, duration: 6000 });
  }

  warning(message: string, source?: string) {
    this.show({ message, type: 'warning', source });
  }

  info(message: string, source?: string) {
    this.show({ message, type: 'info', source });
  }
}

export const toast = new ToastManager();
