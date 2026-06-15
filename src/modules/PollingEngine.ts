/**
 * 轮询引擎
 * 负责定期更新数据
 */

import { nexusStore } from '../store/useNexusStore';
import { toast } from './ToastManager';
import { checkApiStatus } from '../services/apiStatus';

export class PollingEngine {
  private pollingTimer: number | null = null;
  private readonly POLL_INTERVAL = 3 * 60 * 1000; // 3分钟

  start() {
    if (this.pollingTimer) {
      this.stop();
    }

    this.pollingTimer = window.setInterval(async () => {
      await this.poll();
    }, this.POLL_INTERVAL);

    console.log('Polling engine started');
  }

  stop() {
    if (this.pollingTimer) {
      clearInterval(this.pollingTimer);
      this.pollingTimer = null;
      console.log('Polling engine stopped');
    }
  }

  private async poll() {
    try {
      const { fetchConflictData, fetchNewsData, fetchMarketData } =
        await import('../api/nexusService');

      const [events, news, market] = await Promise.allSettled([
        fetchConflictData(),
        fetchNewsData(),
        fetchMarketData()
      ]);

      if (events.status === 'fulfilled' && events.value.length > 0) {
        nexusStore.setEvents(events.value);
      }

      if (news.status === 'fulfilled' && news.value.length > 0) {
        nexusStore.setNews(news.value);
      }

      if (market.status === 'fulfilled') {
        nexusStore.setMarketData(market.value);
      }

      await checkApiStatus();

    } catch (err) {
      console.warn('Polling failed:', err);
    }
  }
}

export const pollingEngine = new PollingEngine();
