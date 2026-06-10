// Configuration — stored in localStorage
export interface Config {
  apiKey: string;
  apiUrl: string;
  model: string;
}

const DEFAULT_CONFIG: Config = {
  apiKey: '',
  apiUrl: 'https://api.mimo.xiaomi.com/v1',
  model: 'mimo-v2.5',
};

export function loadConfig(): Config {
  try {
    const saved = localStorage.getItem('nexus-config');
    if (saved) return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
  } catch {}
  return DEFAULT_CONFIG;
}

export function saveConfig(config: Config): void {
  localStorage.setItem('nexus-config', JSON.stringify(config));
}
