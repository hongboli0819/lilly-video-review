/**
 * L-Core 输入/输出类型定义
 */

export interface LandingConfig {
  welcomeLine1: string;
  welcomeLine2: string;
  videoSrc: string;
  buttonText: string;
  navigateTo: string;
  brandColor: string;
}

export const DEFAULT_LANDING_CONFIG: LandingConfig = {
  welcomeLine1: "Welcome to Lilly's",
  welcomeLine2: "AI Content Engine",
  videoSrc: "/303dd27c3215b9b9404a1fd802cbd0eb_raw.mp4",
  buttonText: "开始探索",
  navigateTo: "/app",
  brandColor: "213, 44, 30", // 礼来红 rgb(213, 44, 30)
};

export interface RunProjectInput {
  config?: Partial<LandingConfig>;
}

export interface RunProjectOutput {
  success: boolean;
  config: LandingConfig;
}

// ===== 聊天相关类型 =====

export enum Role {
  USER = "user",
  MODEL = "model",
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  isStreaming?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
}
