/**
 * L-Core 对外导出入口
 * 
 * 提供纯函数形态的能力，可被其他项目/Edge Functions/脚本调用
 */

// 顶层能力
export { runProject } from "./pipelines/runProject";
export type { RunProjectInput, RunProjectOutput, LandingConfig } from "./types/io";

// 类型导出
export type {
  CoreContext,
  ApiClient,
  DbClient,
  Logger,
} from "./types/context";
export type { CoreFn } from "./types/functional";

