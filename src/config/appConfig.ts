/**
 * 应用配置
 * 管理开发/生产模式和功能开关
 */

export interface AppConfig {
  /** 是否启用Mock数据（仅开发用） */
  enableMockData: boolean;

  /** API基础URL */
  apiBaseUrl: string;

  /** 数据刷新间隔（毫秒） */
  pollingInterval: number;

  /** 是否显示调试信息 */
  showDebugInfo: boolean;

  /** 最大事件数量限制 */
  maxEvents: number;

  /** 最大新闻数量限制 */
  maxNews: number;
}

const isDevelopment = import.meta.env.DEV;

export const config: AppConfig = {
  // 开发模式下可选择启用Mock数据
  enableMockData: false, // 已禁用，使用真实API

  // API地址
  apiBaseUrl: 'http://localhost:3001/api',

  // 3分钟刷新一次
  pollingInterval: 3 * 60 * 1000,

  // 开发模式显示调试信息
  showDebugInfo: isDevelopment,

  // 数据限制
  maxEvents: 100,
  maxNews: 50,
};

/**
 * 获取配置值
 */
export function getConfig(): AppConfig {
  return { ...config };
}

/**
 * 检查是否应该使用Mock数据
 */
export function shouldUseMockData(): boolean {
  return config.enableMockData && isDevelopment;
}

/**
 * 获取API端点URL
 */
export function getApiUrl(endpoint: string): string {
  return `${config.apiBaseUrl}/${endpoint}`;
}
