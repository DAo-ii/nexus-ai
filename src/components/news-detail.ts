// 新闻详情页组件
import type { ConflictEvent, EconomicNews } from '../types';

// 冲突事件类型中文映射
const EVENT_TYPE_MAP: Record<string, string> = {
  'Battles': '武装冲突',
  'Explosions': '爆炸袭击',
  'Violence': '暴力事件',
  'Protests': '抗议示威',
  'Riots': '暴动骚乱',
  'Strategic development': '战略动态',
  'Non-violent action': '非暴力行动',
};

// 事件子类型中文映射
const SUB_EVENT_TYPE_MAP: Record<string, string> = {
  'Armed clash': '武装交火',
  'Air strike': '空袭',
  'Shelling/artillery': '炮击',
  'Remote explosive': '遥控爆炸',
  'Suicide bomb': '自杀式炸弹',
  'Car bomb': '汽车炸弹',
  'Landmine': '地雷',
  'Grenade': '手榴弹',
  'Government regains territory': '政府收复领土',
  'Non-state actor overtakes territory': '非国家行为体占领领土',
  'Peaceful protest': '和平抗议',
  'Protest with intervention': '抗议遭干预',
  'Excessive force against protesters': '对抗议者过度使用武力',
  'Mob violence': '暴民暴力',
  'Collective action': '集体行动',
};

// 地区中文映射
const REGION_MAP: Record<string, string> = {
  'Africa': '非洲',
  'Americas': '美洲',
  'Asia': '亚洲',
  'Europe': '欧洲',
  'Middle East': '中东',
  'Oceania': '大洋洲',
};

// 国家中文映射（常见国家）
const COUNTRY_MAP: Record<string, string> = {
  'Ukraine': '乌克兰',
  'Russia': '俄罗斯',
  'Palestine': '巴勒斯坦',
  'Israel': '以色列',
  'Syria': '叙利亚',
  'Iraq': '伊拉克',
  'Afghanistan': '阿富汗',
  'Somalia': '索马里',
  'Sudan': '苏丹',
  'Myanmar': '缅甸',
  'Yemen': '也门',
  'Libya': '利比亚',
  'Mali': '马里',
  'Nigeria': '尼日利亚',
  'Pakistan': '巴基斯坦',
  'India': '印度',
  'China': '中国',
  'United States': '美国',
  'United Kingdom': '英国',
  'Germany': '德国',
  'France': '法国',
  'Japan': '日本',
  'South Korea': '韩国',
  'Iran': '伊朗',
  'Turkey': '土耳其',
  'Saudi Arabia': '沙特阿拉伯',
  'Egypt': '埃及',
  'Ethiopia': '埃塞俄比亚',
  'DR Congo': '刚果民主共和国',
  'Colombia': '哥伦比亚',
  'Mexico': '墨西哥',
  'Brazil': '巴西',
  'Lebanon': '黎巴嫩',
  'Philippines': '菲律宾',
  'Thailand': '泰国',
  'Indonesia': '印度尼西亚',
  'Vietnam': '越南',
  'Bangladesh': '孟加拉国',
  'Nepal': '尼泊尔',
  'Sri Lanka': '斯里兰卡',
  'Cambodia': '柬埔寨',
  'Laos': '老挝',
  'Malaysia': '马来西亚',
  'Singapore': '新加坡',
  'Taiwan': '台湾',
  'Hong Kong': '香港',
};

// 翻译事件类型
export function translateEventType(type: string): string {
  return EVENT_TYPE_MAP[type] || type;
}

// 翻译子事件类型
export function translateSubEventType(type: string): string {
  return SUB_EVENT_TYPE_MAP[type] || type;
}

// 翻译地区
export function translateRegion(region: string): string {
  return REGION_MAP[region] || region;
}

// 翻译国家
export function translateCountry(country: string): string {
  return COUNTRY_MAP[country] || country;
}

// 获取严重程度文本
export function getSeverityText(fatalities: number): string {
  if (fatalities >= 50) return '极其严重';
  if (fatalities >= 20) return '非常严重';
  if (fatalities >= 10) return '严重';
  if (fatalities >= 5) return '较高';
  if (fatalities >= 1) return '中等';
  return '轻微';
}

// 获取风险等级
export function getRiskLevel(fatalities: number): { text: string; color: string } {
  if (fatalities >= 50) return { text: '极高风险', color: '#ef4444' };
  if (fatalities >= 20) return { text: '高风险', color: '#f97316' };
  if (fatalities >= 10) return { text: '中高风险', color: '#f59e0b' };
  if (fatalities >= 5) return { text: '中等风险', color: '#eab308' };
  if (fatalities >= 1) return { text: '低风险', color: '#22c55e' };
  return { text: '极低风险', color: '#10b981' };
}

// 渲染冲突事件详情页
export function renderConflictDetail(event: ConflictEvent): string {
  const severity = getSeverityText(event.fatalities);
  const risk = getRiskLevel(event.fatalities);
  
  return `
    <div class="detail-page">
      <div class="detail-header">
        <button class="detail-back" onclick="window.closeDetailPage()">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 12L6 8L10 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          返回列表
        </button>
        <div class="detail-actions">
          <button class="detail-share" onclick="window.shareEvent('${event.id}')">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 8H12M12 8L8 4M12 8L8 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            分享
          </button>
        </div>
      </div>
      
      <div class="detail-content">
        <div class="detail-title-section">
          <h1 class="detail-main-title">${translateCountry(event.country)} ${translateSubEventType(event.sub_event_type)}</h1>
          <div class="detail-subtitle">${event.location} · ${event.admin1}</div>
        </div>
        
        <div class="detail-meta-grid">
          <div class="detail-meta-item">
            <div class="meta-label">事件类型</div>
            <div class="meta-value">
              <span class="event-type-badge" style="background:${getEventTypeColor(event.event_type)}20;color:${getEventTypeColor(event.event_type)}">
                ${translateEventType(event.event_type)}
              </span>
            </div>
          </div>
          
          <div class="detail-meta-item">
            <div class="meta-label">发生日期</div>
            <div class="meta-value">${formatDate(event.date)}</div>
          </div>
          
          <div class="detail-meta-item">
            <div class="meta-label">伤亡人数</div>
            <div class="meta-value">
              <span class="fatalities-count" style="color:${risk.color}">${event.fatalities} 人</span>
              <span class="severity-badge" style="background:${risk.color}20;color:${risk.color}">${severity}</span>
            </div>
          </div>
          
          <div class="detail-meta-item">
            <div class="meta-label">风险等级</div>
            <div class="meta-value">
              <span class="risk-badge" style="background:${risk.color};color:white">${risk.text}</span>
            </div>
          </div>
          
          <div class="detail-meta-item">
            <div class="meta-label">涉及行为体</div>
            <div class="meta-value">${event.actor1}${event.actor2 ? ` vs ${event.actor2}` : ''}</div>
          </div>
          
          <div class="detail-meta-item">
            <div class="meta-label">所在地区</div>
            <div class="meta-value">${translateRegion(event.region)}</div>
          </div>
          
          <div class="detail-meta-item">
            <div class="meta-label">信息来源</div>
            <div class="meta-value">${event.source}</div>
          </div>
        </div>
        
        ${event.notes ? `
        <div class="detail-section">
          <h3>事件详情</h3>
          <div class="detail-notes">${event.notes}</div>
        </div>
        ` : ''}
        
        <div class="detail-section">
          <h3>地理位置</h3>
          <div class="detail-map-container">
            <div id="detail-map" class="detail-mini-map"></div>
            <div class="detail-coordinates">
              经度: ${event.longitude.toFixed(4)} | 纬度: ${event.latitude.toFixed(4)}
            </div>
          </div>
        </div>
        
        <div class="detail-section">
          <h3>相关分析</h3>
          <div class="detail-analysis">
            <div class="analysis-item">
              <div class="analysis-icon">势</div>
              <div class="analysis-content">
                <div class="analysis-title">态势影响</div>
                <div class="analysis-text">该事件${event.fatalities > 10 ? '显著' : '一定程度上'}影响了${translateRegion(event.region)}地区的安全局势。</div>
              </div>
            </div>
            <div class="analysis-item">
              <div class="analysis-icon">市</div>
              <div class="analysis-content">
                <div class="analysis-title">市场影响</div>
                <div class="analysis-text">可能对相关地区的能源、军工板块产生影响。</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// 渲染新闻详情页
export function renderNewsDetail(news: EconomicNews): string {
  return `
    <div class="detail-page">
      <div class="detail-header">
        <button class="detail-back" onclick="window.closeDetailPage()">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 12L6 8L10 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
          返回列表
        </button>
      </div>
      
      <div class="detail-content">
        <div class="detail-title-section">
          <h1 class="detail-main-title">${news.title}</h1>
          <div class="detail-subtitle">${news.source} · ${formatDate(news.date)}</div>
        </div>
        
        <div class="detail-meta-grid">
          <div class="detail-meta-item">
            <div class="meta-label">新闻类别</div>
            <div class="meta-value">
              <span class="category-badge">${news.category}</span>
            </div>
          </div>
          
          <div class="detail-meta-item">
            <div class="meta-label">市场影响</div>
            <div class="meta-value">
              <span class="impact-badge impact-${news.impact === '正面' ? 'positive' : news.impact === '负面' ? 'negative' : 'neutral'}">
                ${news.impact}
              </span>
            </div>
          </div>
          
          ${news.region ? `
          <div class="detail-meta-item">
            <div class="meta-label">相关地区</div>
            <div class="meta-value">${news.region}</div>
          </div>
          ` : ''}
          
          <div class="detail-meta-item">
            <div class="meta-label">相关度</div>
            <div class="meta-value">
              <div class="relevance-bar">
                <div class="relevance-fill" style="width:${news.relevance * 100}%"></div>
              </div>
              <span class="relevance-text">${Math.round(news.relevance * 100)}%</span>
            </div>
          </div>
        </div>
        
        <div class="detail-section">
          <h3>新闻摘要</h3>
          <div class="detail-notes">${news.summary}</div>
        </div>
        
        ${news.url ? `
        <div class="detail-section">
          <h3>原文链接</h3>
          <a href="${news.url}" target="_blank" class="detail-link">${news.url}</a>
        </div>
        ` : ''}
        
        <div class="detail-section">
          <h3>影响分析</h3>
          <div class="detail-analysis">
            <div class="analysis-item">
              <div class="analysis-icon">${news.impact === '正面' ? '涨' : news.impact === '负面' ? '跌' : '平'}</div>
              <div class="analysis-content">
                <div class="analysis-title">市场预期</div>
                <div class="analysis-text">该新闻对市场影响${news.impact}，相关板块可能${news.impact === '正面' ? '上涨' : news.impact === '负面' ? '下跌' : '保持平稳'}。</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

// 辅助函数
function getEventTypeColor(type: string): string {
  const colors: Record<string, string> = {
    'Battles': '#ef4444',
    'Explosions': '#f59e0b',
    'Violence': '#a855f7',
    'Protests': '#3b82f6',
    'Riots': '#f97316',
  };
  return colors[type] || '#6b7280';
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

// 创建详情页容器
export function createDetailPageContainer(): HTMLElement {
  let container = document.getElementById('detail-page-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'detail-page-container';
    container.className = 'detail-page-container hidden';
    document.body.appendChild(container);
  }
  return container;
}

// 显示详情页
export function showDetailPage(content: string): void {
  const container = createDetailPageContainer();
  container.innerHTML = content;
  container.classList.remove('hidden');
  
  // 初始化详情页地图
  setTimeout(() => {
    initDetailMap();
  }, 100);
}

// 关闭详情页
export function closeDetailPage(): void {
  const container = document.getElementById('detail-page-container');
  if (container) {
    container.classList.add('hidden');
  }
}

// 初始化详情页地图
function initDetailMap(): void {
  const mapEl = document.getElementById('detail-map');
  if (!mapEl) return;
  
  // 这里需要初始化一个小地图显示事件位置
  // 暂时使用静态图片代替
}

// 全局函数声明
declare global {
  interface Window {
    closeDetailPage: () => void;
    shareEvent: (id: string) => void;
  }
}

// 设置全局函数
window.closeDetailPage = closeDetailPage;
window.shareEvent = (id: string) => {
  // 分享功能
  if (navigator.share) {
    navigator.share({
      title: '全球态势感知 - 事件详情',
      text: '查看这个地缘政治事件的详细信息',
      url: window.location.href,
    });
  }
};