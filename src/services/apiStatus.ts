/**
 * API状态检测服务
 */

export async function checkApiStatus(): Promise<boolean> {
  const dot = document.getElementById('api-status-dot');
  const text = document.getElementById('api-status-text');

  if (!dot || !text) return false;

  try {
    const resp = await fetch('http://localhost:3001/api/health', {
      signal: AbortSignal.timeout(5000)
    });

    if (resp.ok) {
      const data = await resp.json();
      if (data.status === 'ok') {
        dot.style.background = '#22c55e';
        dot.style.boxShadow = '0 0 8px rgba(34,197,94,0.6)';
        text.textContent = '已连接';
        text.style.color = '#22c55e';
        return true;
      }
    }

    throw new Error('Health check failed');
  } catch {
    dot.style.background = '#ef4444';
    dot.style.boxShadow = '0 0 8px rgba(239,68,68,0.6)';
    text.textContent = '断开';
    text.style.color = '#ef4444';
    return false;
  }
}
