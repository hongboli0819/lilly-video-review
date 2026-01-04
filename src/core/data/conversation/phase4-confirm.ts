/**
 * Phase 4: 任务确认
 * 
 * 生成任务卡片供用户编辑确认
 * 包含 3 条消息
 */

import {
  ConversationMessage,
  ConversationPhase,
  TextMessage,
  TaskCardMessage,
  TaskCardData,
  CollectedData,
} from './types';

// 基础时间戳（接续 Phase 3）
const BASE_TIME = 1735714200000 + 420000;

/**
 * 任务卡片数据
 */
export const taskCardData: TaskCardData = {
  id: 'task_001',
  sourceVideo: {
    title: '肥胖症长期管理专题讲座',
    duration: '30:47',
    source: '2024全国内分泌学术会议',
  },
  contentDirection: {
    product: '替尔泊肽（沐风达）',
    contentType: '科普教育',
    coreMessage: '肥胖需要长期管理',
    focusPoints: [
      '肥胖作为疾病的认知',
      '减重后反弹的生理机制',
    ],
  },
  outputRequirements: [
    {
      channel: '通用',
      quantity: 2,
      duration: '2分钟',
      format: '16:9',
    },
  ],
  audience: '全科/基层医生',
  extras: ['生成字幕', '添加关键词花字', '添加转场动画'],
};

/**
 * 消息 4.1: 任务卡片
 */
export const msg_4_1_task_card: TaskCardMessage = {
  id: 'msg_4_1',
  role: 'agent',
  timestamp: BASE_TIME,
  phase: ConversationPhase.TASK_SUMMARY,
  type: 'task_card',
  content: '这是整合后的任务摘要，您可以点击任意项目进行编辑：',
  taskCard: taskCardData,
  editable: true,
  actions: [
    {
      id: 'confirm_start',
      label: '确认，开始生成',
      primary: true,
      icon: '🚀',
    },
    {
      id: 'edit',
      label: '我想修改',
      icon: '✏️',
    },
  ],
};

/**
 * 消息 4.2: 用户确认开始
 */
export const msg_4_2_user_confirm: TextMessage = {
  id: 'msg_4_2',
  role: 'user',
  timestamp: BASE_TIME + 45000,
  phase: ConversationPhase.TASK_SUMMARY,
  type: 'text',
  content: '确认，开始生成',
};

/**
 * 消息 4.3: Agent 开始处理
 */
export const msg_4_3_start_processing: TextMessage = {
  id: 'msg_4_3',
  role: 'agent',
  timestamp: BASE_TIME + 47000,
  phase: ConversationPhase.TASK_SUMMARY,
  type: 'text',
  content: `好的！任务已确认 ✓

我现在开始深入分析视频内容，找出最合适的片段来构建您需要的成片。这个过程可能需要几分钟...`,
};

/**
 * Phase 4 所有消息
 */
export const phase4Messages: ConversationMessage[] = [
  msg_4_1_task_card,
  msg_4_2_user_confirm,
  msg_4_3_start_processing,
];

/**
 * Phase 4 累积数据
 */
export const phase4CollectedData: Partial<CollectedData> = {
  confirmedTaskCard: taskCardData,
};

