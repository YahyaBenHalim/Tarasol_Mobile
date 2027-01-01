import type { CorrespondenceRule, DocumentData, Employee, TarasolConfig } from '../types';

export interface HostingConfig {
  enabled: boolean;
  apiBaseUrl: string; // e.g. https://yourdomain.ly/api/tarasol.php
  apiKey: string;
  lastSyncedAt?: string;
}

const HOSTING_KEY = 'tarasol_hosting_config_v1';

export const DEFAULT_HOSTING_CONFIG: HostingConfig = {
  enabled: false,
  apiBaseUrl: 'https://sharia.edu.ly/api/tarasol.php',
  apiKey: '',
};

export function getHostingConfig(): HostingConfig {
  try {
    const raw = localStorage.getItem(HOSTING_KEY);
    return raw ? { ...DEFAULT_HOSTING_CONFIG, ...JSON.parse(raw) } : DEFAULT_HOSTING_CONFIG;
  } catch {
    return DEFAULT_HOSTING_CONFIG;
  }
}

export function saveHostingConfig(cfg: HostingConfig): void {
  localStorage.setItem(HOSTING_KEY, JSON.stringify(cfg));
}

async function apiRequest<T>(
  action: string,
  method: 'GET' | 'POST' = 'GET',
  body?: unknown,
  overrideCfg?: HostingConfig
): Promise<T> {
  const cfg = overrideCfg || getHostingConfig();
  if (!cfg.apiBaseUrl.trim()) {
    throw new Error('لم يتم تحديد رابط خادم الاستضافة');
  }
  const sep = cfg.apiBaseUrl.includes('?') ? '&' : '?';
  const url = `${cfg.apiBaseUrl.trim()}${sep}action=${encodeURIComponent(action)}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (cfg.apiKey.trim()) {
    headers['X-API-Key'] = cfg.apiKey.trim();
  }

  const res = await fetch(url, {
    method,
    headers,
    body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.ok === false) {
    throw new Error(json.error || `HTTP ${res.status}`);
  }
  return json as T;
}

export async function testHostingConnection(cfg: HostingConfig): Promise<{ ok: boolean; database?: string; error?: string }> {
  try {
    const data = await apiRequest<{ ok: boolean; database?: string }>('health', 'GET', undefined, cfg);
    return { ok: true, database: data.database };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'تعذر الاتصال بالخادم' };
  }
}

export async function syncBootstrapFromHosting(): Promise<{
  documents?: DocumentData[];
  rules?: CorrespondenceRule[];
  config?: TarasolConfig | null;
} | null> {
  const cfg = getHostingConfig();
  if (!cfg.enabled) return null;
  try {
    const data = await apiRequest<{
      ok: boolean;
      documents?: DocumentData[];
      rules?: CorrespondenceRule[];
      config?: TarasolConfig | null;
    }>('bootstrap', 'GET');
    saveHostingConfig({ ...cfg, lastSyncedAt: new Date().toISOString() });
    return data;
  } catch {
    return null;
  }
}

export async function remoteLogin(username: string, password: string): Promise<Employee | null> {
  const cfg = getHostingConfig();
  if (!cfg.enabled) return null;
  try {
    const data = await apiRequest<{ ok: boolean; user?: Employee }>('login', 'POST', { username, password });
    return data.user || null;
  } catch {
    return null;
  }
}

export async function pushDocumentToHosting(doc: DocumentData): Promise<boolean> {
  const cfg = getHostingConfig();
  if (!cfg.enabled) return false;
  try {
    await apiRequest('save_document', 'POST', doc);
    return true;
  } catch {
    return false;
  }
}

export async function pushRuleToHosting(rule: CorrespondenceRule): Promise<boolean> {
  const cfg = getHostingConfig();
  if (!cfg.enabled) return false;
  try {
    await apiRequest('save_rule', 'POST', rule);
    return true;
  } catch {
    return false;
  }
}

export async function deleteRuleFromHosting(id: string): Promise<boolean> {
  const cfg = getHostingConfig();
  if (!cfg.enabled) return false;
  try {
    await apiRequest('delete_rule', 'POST', { id });
    return true;
  } catch {
    return false;
  }
}

export async function pushSettingsToHosting(config: TarasolConfig): Promise<boolean> {
  const cfg = getHostingConfig();
  if (!cfg.enabled) return false;
  try {
    await apiRequest('save_settings', 'POST', config);
    return true;
  } catch {
    return false;
  }
}
