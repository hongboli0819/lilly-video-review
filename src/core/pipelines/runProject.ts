/**
 * 项目主管线 - runProject
 * 
 * 遵循规范：CoreFn<I, O> = (input, ctx) => Promise<O>
 */

import type { CoreFn } from "../types/functional";
import type { CoreContext } from "../types/context";
import type { RunProjectInput, RunProjectOutput, LandingConfig } from "../types/io";
import { DEFAULT_LANDING_CONFIG } from "../types/io";

export const runProject: CoreFn<RunProjectInput, RunProjectOutput> = async (
  input,
  ctx
) => {
  const logger = ctx?.adapters?.logger;
  logger?.info?.("[runProject] 开始执行", input);

  // 合并配置
  const config: LandingConfig = {
    ...DEFAULT_LANDING_CONFIG,
    ...input.config,
  };

  logger?.info?.("[runProject] 配置已合并", config);

  return {
    success: true,
    config,
  };
};

