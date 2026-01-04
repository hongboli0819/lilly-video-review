/**
 * Video Transcriber - Context 类型定义
 * 
 * 遵循 L-Core 规范：所有副作用通过 ctx.adapters 注入
 */

/**
 * 文件系统适配器
 */
export interface FileSystemAdapter {
  /** 读取文件 */
  readFile: (path: string) => Promise<string>;
  /** 写入文件 */
  writeFile: (path: string, content: string) => Promise<void>;
  /** 检查文件是否存在 */
  exists: (path: string) => Promise<boolean>;
  /** 读取 JSON 文件 */
  readJson: <T>(path: string) => Promise<T>;
  /** 写入 JSON 文件 */
  writeJson: <T>(path: string, data: T) => Promise<void>;
}

/**
 * 日志适配器
 */
export interface Logger {
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
  debug: (...args: unknown[]) => void;
}

/**
 * 进度回调适配器
 */
export interface ProgressAdapter {
  /** 更新进度 */
  onProgress: (completed: number, total: number, message?: string) => void;
  /** 更新状态 */
  onStatusChange: (status: 'idle' | 'processing' | 'done' | 'error', message?: string) => void;
}

/**
 * CoreContext - 传递给所有 Core 函数的上下文
 */
export interface CoreContext {
  adapters?: {
    /** 文件系统操作 */
    fs?: FileSystemAdapter;
    /** 日志 */
    logger?: Logger;
    /** 进度回调 */
    progress?: ProgressAdapter;
    /** 获取当前时间 */
    now?: () => Date;
  };
}

/**
 * CoreFn - 核心函数类型签名
 */
export type CoreFn<I, O> = (input: I, ctx?: CoreContext) => Promise<O> | O;

