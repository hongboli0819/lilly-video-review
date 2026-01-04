/**
 * 完整对话流
 * 
 * 组合所有阶段的消息，形成完整的对话演示
 */

import {
  ConversationState,
  ConversationMessage,
  CollectedData,
  ConversationPhase,
  PHASE_INFO,
} from './types';

import { phase1Messages, phase1CollectedData } from './phase1-explore';
import { phase2Messages, phase2CollectedData } from './phase2-recommend';
import { phase3Messages, phase3CollectedData } from './phase3-specify';
import { phase4Messages, phase4CollectedData } from './phase4-confirm';
import { phase5Messages, phase5CollectedData } from './phase5-generate';
import { phase6Messages, phase6CollectedData } from './phase6-preReview';
import { phase7Messages, phase7CollectedData } from './phase7-feedback';
import { phase8Messages, phase8CollectedData } from './phase8-formalReview';
import { phase9Messages, phase9CollectedData } from './phase9-extend';
import { phase10Messages, phase10CollectedData } from './phase10-edit';
import { phase11Messages, phase11CollectedData } from './phase11-deliver';

/**
 * 所有阶段消息的集合
 */
export const allPhaseMessages = {
  phase1: phase1Messages,
  phase2: phase2Messages,
  phase3: phase3Messages,
  phase4: phase4Messages,
  phase5: phase5Messages,
  phase6: phase6Messages,
  phase7: phase7Messages,
  phase8: phase8Messages,
  phase9: phase9Messages,
  phase10: phase10Messages,
  phase11: phase11Messages,
};

/**
 * 所有阶段收集数据的集合
 */
export const allPhaseCollectedData = {
  phase1: phase1CollectedData,
  phase2: phase2CollectedData,
  phase3: phase3CollectedData,
  phase4: phase4CollectedData,
  phase5: phase5CollectedData,
  phase6: phase6CollectedData,
  phase7: phase7CollectedData,
  phase8: phase8CollectedData,
  phase9: phase9CollectedData,
  phase10: phase10CollectedData,
  phase11: phase11CollectedData,
};

/**
 * 完整对话消息列表（按时间顺序）
 * 注意：精细编辑(phase10)现在在多尺寸延展(phase9)之前
 */
export const fullConversationMessages: ConversationMessage[] = [
  ...phase1Messages,
  ...phase2Messages,
  ...phase3Messages,
  ...phase4Messages,
  ...phase5Messages,
  ...phase6Messages,
  ...phase7Messages,
  ...phase8Messages,
  ...phase10Messages, // 精细编辑（在MRL审核通过后）
  ...phase9Messages,  // 多尺寸延展（在精细编辑后）
  ...phase11Messages,
];

/**
 * 完整收集数据
 */
export const fullCollectedData: CollectedData = {
  ...phase1CollectedData,
  ...phase2CollectedData,
  ...phase3CollectedData,
  ...phase4CollectedData,
  ...phase5CollectedData,
  ...phase6CollectedData,
  ...phase7CollectedData,
  ...phase8CollectedData,
  ...phase9CollectedData,
  ...phase10CollectedData,
  ...phase11CollectedData,
} as CollectedData;

/**
 * 完整对话状态
 */
export const fullConversationState: ConversationState = {
  id: 'conversation_demo_001',
  createdAt: 1735714200000,
  updatedAt: 1735714200000 + 1370000,
  currentPhase: ConversationPhase.FINAL_COMPLETE,
  messages: fullConversationMessages,
  collectedData: fullCollectedData,
  isWaitingForInput: false,
  isProcessing: false,
};

/**
 * 阶段分组信息（用于UI展示）
 */
export interface PhaseGroup {
  id: string;
  label: string;
  description: string;
  order: number;
  messageCount: number;
  startIndex: number;
  endIndex: number;
}

/**
 * 获取阶段分组信息
 */
export function getPhaseGroups(): PhaseGroup[] {
  let currentIndex = 0;
  const groups: PhaseGroup[] = [];
  
  // 注意：精细编辑现在在多尺寸延展之前
  const phaseMappings = [
    { id: 'phase1', key: 'phase1', info: PHASE_INFO[0], messages: phase1Messages },
    { id: 'phase2', key: 'phase2', info: PHASE_INFO[1], messages: phase2Messages },
    { id: 'phase3', key: 'phase3', info: PHASE_INFO[2], messages: phase3Messages },
    { id: 'phase4', key: 'phase4', info: PHASE_INFO[3], messages: phase4Messages },
    { id: 'phase5', key: 'phase5', info: PHASE_INFO[4], messages: phase5Messages },
    { id: 'phase6', key: 'phase6', info: PHASE_INFO[5], messages: phase6Messages },
    { id: 'phase7', key: 'phase7', info: PHASE_INFO[6], messages: phase7Messages },
    { id: 'phase8', key: 'phase8', info: PHASE_INFO[7], messages: phase8Messages },
    { id: 'phase9', key: 'phase9', info: { order: 9, label: '精细编辑', description: '调整转场、字幕样式等' }, messages: phase10Messages },
    { id: 'phase10', key: 'phase10', info: { order: 10, label: '多尺寸延展', description: '批量生成多渠道版本' }, messages: phase9Messages },
    { id: 'phase11', key: 'phase11', info: PHASE_INFO[10], messages: phase11Messages },
  ];
  
  for (const mapping of phaseMappings) {
    const messageCount = mapping.messages.length;
    groups.push({
      id: mapping.id,
      label: mapping.info.label,
      description: mapping.info.description,
      order: mapping.info.order,
      messageCount,
      startIndex: currentIndex,
      endIndex: currentIndex + messageCount - 1,
    });
    currentIndex += messageCount;
  }
  
  return groups;
}

/**
 * 获取指定阶段的消息
 */
export function getPhaseMessages(phaseId: string): ConversationMessage[] {
  // 注意：phase9和phase10的顺序已调换
  const phaseMap: Record<string, ConversationMessage[]> = {
    phase1: phase1Messages,
    phase2: phase2Messages,
    phase3: phase3Messages,
    phase4: phase4Messages,
    phase5: phase5Messages,
    phase6: phase6Messages,
    phase7: phase7Messages,
    phase8: phase8Messages,
    phase9: phase10Messages, // 精细编辑
    phase10: phase9Messages, // 多尺寸延展
    phase11: phase11Messages,
  };
  
  return phaseMap[phaseId] || [];
}

/**
 * 获取截止到某阶段的所有消息（用于渐进式展示）
 */
export function getMessagesUpToPhase(phaseId: string): ConversationMessage[] {
  const phaseOrder = [
    'phase1', 'phase2', 'phase3', 'phase4', 'phase5',
    'phase6', 'phase7', 'phase8', 'phase9', 'phase10', 'phase11'
  ];
  
  const targetIndex = phaseOrder.indexOf(phaseId);
  if (targetIndex === -1) return [];
  
  const messages: ConversationMessage[] = [];
  for (let i = 0; i <= targetIndex; i++) {
    messages.push(...getPhaseMessages(phaseOrder[i]));
  }
  
  return messages;
}

/**
 * 统计信息
 */
export const conversationStats = {
  totalMessages: fullConversationMessages.length,
  totalPhases: 11,
  agentMessages: fullConversationMessages.filter(m => m.role === 'agent').length,
  userMessages: fullConversationMessages.filter(m => m.role === 'user').length,
  systemMessages: fullConversationMessages.filter(m => m.role === 'system').length,
  estimatedDuration: '约3小时（含MRL审核时间）',
  outputVideos: 12,
  outputChannels: 4,
};

