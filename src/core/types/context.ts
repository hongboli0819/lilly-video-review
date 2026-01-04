/**
 * L-Core 上下文类型定义
 */

export interface ApiClient {
  get<T>(url: string, init?: RequestInit): Promise<T>;
  post<T>(url: string, body?: unknown, init?: RequestInit): Promise<T>;
}

export interface DbClient {
  query<T>(sql: string, params?: unknown[]): Promise<T>;
}

export interface Logger {
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

export interface CoreContext {
  adapters?: {
    api?: ApiClient;
    db?: DbClient;
    logger?: Logger;
    auth?: {
      getToken: () => Promise<string | null>;
      hasRole?: (role: string) => boolean;
    };
    now?: () => Date;
    random?: () => number;
  };
}

