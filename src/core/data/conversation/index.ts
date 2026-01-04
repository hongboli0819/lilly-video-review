/**
 * 礼来内容引擎 - 对话流 Mock 数据
 * 
 * 统一导出入口
 * 
 * @example
 * ```typescript
 * import { 
 *   fullConversationMessages, 
 *   getPhaseGroups,
 *   getPhaseMessages,
 *   conversationStats 
 * } from '@/core/data/conversation';
 * 
 * // 获取完整对话
 * const allMessages = fullConversationMessages;
 * 
 * // 获取阶段分组（用于侧边栏导航）
 * const groups = getPhaseGroups();
 * 
 * // 获取指定阶段的消息
 * const phase1Msgs = getPhaseMessages('phase1');
 * 
 * // 获取统计信息
 * console.log(`共 ${conversationStats.totalMessages} 条消息`);
 * ```
 */

// ==================== 类型导出 ====================
export * from './types';

// ==================== 阶段数据导出 ====================
export { phase1Messages, phase1CollectedData } from './phase1-explore';
export { phase2Messages, phase2CollectedData, videoAssets } from './phase2-recommend';
export { phase3Messages, phase3CollectedData } from './phase3-specify';
export { phase4Messages, phase4CollectedData, taskCardData } from './phase4-confirm';
export { phase5Messages, phase5CollectedData, videoPlans } from './phase5-generate';
export { phase6Messages, phase6CollectedData, preReviewDimensions } from './phase6-preReview';
export { phase7Messages, phase7CollectedData, adjustedVideos } from './phase7-feedback';
export { phase8Messages, phase8CollectedData } from './phase8-formalReview';
export { phase9Messages, phase9CollectedData } from './phase9-extend';
export { phase10Messages, phase10CollectedData, editorSettings } from './phase10-edit';
export { phase11Messages, phase11CollectedData } from './phase11-deliver';

// ==================== 完整对话导出 ====================
export {
  allPhaseMessages,
  allPhaseCollectedData,
  fullConversationMessages,
  fullCollectedData,
  fullConversationState,
  getPhaseGroups,
  getPhaseMessages,
  getMessagesUpToPhase,
  conversationStats,
} from './fullConversation';

export type { PhaseGroup } from './fullConversation';

