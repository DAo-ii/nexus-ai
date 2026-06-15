/**
 * AI对话面板渲染器
 */

import { nexusStore, type NexusState } from '../../store/useNexusStore';
import { loadConfig } from '../../config';
import { toast } from '../ToastManager';

export class AIChatRenderer {
  render(el: HTMLElement, state: NexusState) {
    el.innerHTML = `
      <div class="glass-panel" style="border-radius:var(--radius-xl);display:flex;flex-direction:column;height:calc(100vh - 120px);max-width:900px;margin:0 auto">
        <div style="padding:16px;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;gap:8px">
          <span style="font-size:20px">🤖</span>
          <div>
            <h2 style="font-family:var(--font-headline);font-size:16px;font-weight:600;color:var(--nexus-on-surface);margin:0">AI 态势对话</h2>
            <span style="font-size:11px;color:var(--nexus-on-surface-variant)">基于实时数据的智能分析</span>
          </div>
        </div>
        <div id="ai-chat-messages" style="flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px">
          ${this.getWelcomeMessage()}
        </div>
        <div style="padding:16px;border-top:1px solid rgba(255,255,255,0.1);display:flex;gap:8px">
          <input id="ai-chat-input" type="text" placeholder="输入您的问题..." style="flex:1;background:var(--nexus-surface-container);border:1px solid rgba(255,255,255,0.1);border-radius:var(--radius-md);padding:10px 14px;color:var(--nexus-on-surface);font-size:13px;outline:0" />
          <button id="ai-chat-send" class="nexus-btn-primary" style="padding:10px 20px">发送</button>
        </div>
      </div>
    `;

    this.bindChatEvents();
  }

  private getWelcomeMessage(): string {
    return `
      <div class="glass-card" style="padding:12px;border-radius:var(--radius-md);align-self:flex-start;max-width:80%">
        <p style="margin:0;font-size:13px;line-height:1.6;color:var(--nexus-on-surface)">您好！我是NexusAI态势分析助手。您可以问我：</p>
        <ul style="margin:8px 0 0;padding-left:16px;font-size:12px;color:var(--nexus-on-surface-variant)">
          <li>分析当前中东局势对原油的影响</li>
          <li>俄乌冲突最新进展及市场影响</li>
          <li>中国芯片产业突破对A股的影响</li>
          <li>美联储降息预期对全球资产配置建议</li>
        </ul>
      </div>
    `;
  }

  private bindChatEvents() {
    const input = document.getElementById('ai-chat-input') as HTMLInputElement;
    const sendBtn = document.getElementById('ai-chat-send');

    if (sendBtn) {
      sendBtn.addEventListener('click', () => this.sendMessage());
    }

    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          this.sendMessage();
        }
      });
    }
  }

  private async sendMessage() {
    const input = document.getElementById('ai-chat-input') as HTMLInputElement;
    const messagesEl = document.getElementById('ai-chat-messages');

    if (!input || !messagesEl) return;

    const question = input.value.trim();
    if (!question) return;

    input.value = '';

    // 显示用户消息
    messagesEl.innerHTML += `
      <div class="glass-card" style="padding:12px;border-radius:var(--radius-md);align-self:flex-end;max-width:80%;background:rgba(192,193,255,0.1)">
        <p style="margin:0;font-size:13px;line-height:1.6;color:var(--nexus-on-surface)">${question}</p>
      </div>
    `;

    // 显示加载状态
    messagesEl.innerHTML += `
      <div id="ai-loading" class="glass-card" style="padding:12px;border-radius:var(--radius-md);align-self:flex-start;max-width:80%">
        <p style="margin:0;font-size:13px;color:var(--nexus-on-surface-variant)">正在分析中...</p>
      </div>
    `;
    messagesEl.scrollTop = messagesEl.scrollHeight;

    try {
      const cfg = loadConfig();
      if (!cfg.apiKey) {
        throw new Error('请先配置API Key');
      }

      const state = nexusStore.getState();
      const events = state.events;
      const news = state.newsTimeline;

      const context = events.slice(0, 10).map(e => `[${e.date}] ${e.country} ${e.location}: ${e.notes}`).join('\n');
      const newsContext = news.slice(0, 10).map(n => `[${n.date}] ${n.title} (${n.source})`).join('\n');

      const resp = await fetch(`${cfg.apiUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${cfg.apiKey}`
        },
        body: JSON.stringify({
          model: cfg.model,
          messages: [
            {
              role: 'system',
              content: '你是NexusAI态势分析助手。基于提供的实时数据回答用户问题。只输出数据中存在的内容，严禁编造。输出简洁专业的中文分析。'
            },
            {
              role: 'user',
              content: `当前冲突数据：\n${context}\n\n当前新闻：\n${newsContext}\n\n用户问题：${question}`
            }
          ],
          temperature: 0.3,
          max_tokens: 1000
        })
      });

      if (!resp.ok) {
        throw new Error('API请求失败');
      }

      const data = await resp.json();
      const answer = data.choices?.[0]?.message?.content || '无法获取回答';

      document.getElementById('ai-loading')?.remove();
      messagesEl.innerHTML += `
        <div class="glass-card" style="padding:12px;border-radius:var(--radius-md);align-self:flex-start;max-width:80%">
          <p style="margin:0;font-size:13px;line-height:1.6;color:var(--nexus-on-surface);white-space:pre-wrap">${answer}</p>
        </div>
      `;

    } catch (err: any) {
      document.getElementById('ai-loading')?.remove();
      messagesEl.innerHTML += `
        <div class="glass-card" style="padding:12px;border-radius:var(--radius-md);align-self:flex-start;max-width:80%;border-left:3px solid var(--nexus-error)">
          <p style="margin:0;font-size:13px;color:var(--nexus-error)">${err.message || '请求失败'}</p>
        </div>
      `;
      toast.error(err.message || 'AI请求失败');
    }

    messagesEl.scrollTop = messagesEl.scrollHeight;
  }
}

export const aiChatRenderer = new AIChatRenderer();
