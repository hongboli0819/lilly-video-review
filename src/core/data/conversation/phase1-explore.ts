/**
 * Phase 1: 需求探索
 * 
 * 多轮对话引导用户明确内容方向
 * 包含 8 条消息
 */

import {
  ConversationMessage,
  ConversationPhase,
  TextMessage,
  TextWithOptionsMessage,
  DirectionConfirmMessage,
  CollectedData,
} from './types';

// 基础时间戳（2026年1月1日 10:30）
const BASE_TIME = 1735714200000;

/**
 * 消息 1.1: Agent 开场问候
 */
export const msg_1_1_greeting: TextMessage = {
  id: 'msg_1_1',
  role: 'agent',
  timestamp: BASE_TIME,
  phase: ConversationPhase.EXPLORE_INIT,
  type: 'text',
  content: `您好！我是礼来内容引擎助手 👋

我可以帮您从素材库中找到合适的视频，并智能剪辑成符合各渠道要求的短视频。

首先，请告诉我：
**您这次想做什么产品/适应症相关的内容？**`,
};

/**
 * 消息 1.2: 用户表达初步需求
 */
export const msg_1_2_user_initial: TextMessage = {
  id: 'msg_1_2',
  role: 'user',
  timestamp: BASE_TIME + 60000,
  phase: ConversationPhase.EXPLORE_INIT,
  type: 'text',
  content: '我想做一些关于替尔泊肽在肥胖管理方面的内容',
};

/**
 * 消息 1.3: Agent 提供方向选项
 */
export const msg_1_3_direction_options: TextWithOptionsMessage = {
  id: 'msg_1_3',
  role: 'agent',
  timestamp: BASE_TIME + 65000,
  phase: ConversationPhase.EXPLORE_DIRECTION,
  type: 'text_with_options',
  content: `好的，替尔泊肽（沐风达）在肥胖管理领域确实是热点话题 🔥

关于肥胖管理，我们可以从多个角度切入：`,
  options: [
    {
      id: 'edu',
      label: '科普教育类',
      icon: '📚',
      description: '肥胖作为疾病的科学认知、成因与代谢机制、为什么需要长期管理',
    },
    {
      id: 'clinical',
      label: '临床实践类',
      icon: '🏥',
      description: '临床病例分享、特殊人群用药注意、患者常见问题解答',
    },
    {
      id: 'academic',
      label: '学术深度类',
      icon: '🔬',
      description: '作用机理详解、临床研究数据解读、指南共识更新',
    },
  ],
  allowMultiple: false,
};

/**
 * 消息 1.4: 用户选择方向
 */
export const msg_1_4_user_direction: TextMessage = {
  id: 'msg_1_4',
  role: 'user',
  timestamp: BASE_TIME + 120000,
  phase: ConversationPhase.EXPLORE_DIRECTION,
  type: 'text',
  content: '科普教育类吧，主要是想让医生理解肥胖为什么需要长期管理',
};

/**
 * 消息 1.5: Agent 细化重点选项
 */
export const msg_1_5_focus_options: TextWithOptionsMessage = {
  id: 'msg_1_5',
  role: 'agent',
  timestamp: BASE_TIME + 125000,
  phase: ConversationPhase.EXPLORE_FOCUS,
  type: 'text_with_options',
  content: `明白！「肥胖需要长期管理」这个核心观点确实很重要，也是临床上医患沟通的常见话题。

为了让内容更有说服力，我建议可以围绕以下几个关键点，请选择您想重点突出的方面（可多选）：`,
  options: [
    {
      id: 'disease',
      label: '疾病认知',
      icon: '🎯',
      description: '"肥胖是一种疾病，不只是外形问题"',
    },
    {
      id: 'mechanism',
      label: '生理机制',
      icon: '🧬',
      description: '"减重后为什么容易反弹？—— 代偿机制解释"',
    },
    {
      id: 'evidence',
      label: '临床证据',
      icon: '📊',
      description: '"指南怎么说？—— 长期管理的循证依据"',
    },
    {
      id: 'practice',
      label: '实践建议',
      icon: '💡',
      description: '"如何制定长期管理计划"',
    },
  ],
  allowMultiple: true,
};

/**
 * 消息 1.6: 用户选择重点
 */
export const msg_1_6_user_focus: TextMessage = {
  id: 'msg_1_6',
  role: 'user',
  timestamp: BASE_TIME + 180000,
  phase: ConversationPhase.EXPLORE_FOCUS,
  type: 'text',
  content: '疾病认知和生理机制吧，这两个最基础也最重要',
};

/**
 * 消息 1.7: Agent 确认方向卡片
 */
export const msg_1_7_direction_confirm: DirectionConfirmMessage = {
  id: 'msg_1_7',
  role: 'agent',
  timestamp: BASE_TIME + 185000,
  phase: ConversationPhase.EXPLORE_CONFIRM,
  type: 'direction_confirm',
  content: '非常好！我现在理解您的需求了：',
  summary: {
    product: '替尔泊肽（沐风达）· 肥胖管理',
    contentType: '科普教育',
    coreMessage: '肥胖需要长期管理',
    focusPoints: [
      '肥胖作为疾病的认知',
      '减重后反弹的生理机制',
    ],
  },
  actions: [
    {
      id: 'confirm',
      label: '确认，开始检索',
      primary: true,
    },
    {
      id: 'adjust',
      label: '我想调整',
    },
  ],
};

/**
 * 消息 1.8: 用户确认开始检索
 */
export const msg_1_8_user_confirm: TextMessage = {
  id: 'msg_1_8',
  role: 'user',
  timestamp: BASE_TIME + 240000,
  phase: ConversationPhase.EXPLORE_CONFIRM,
  type: 'text',
  content: '确认，开始检索',
};

/**
 * Phase 1 所有消息
 */
export const phase1Messages: ConversationMessage[] = [
  msg_1_1_greeting,
  msg_1_2_user_initial,
  msg_1_3_direction_options,
  msg_1_4_user_direction,
  msg_1_5_focus_options,
  msg_1_6_user_focus,
  msg_1_7_direction_confirm,
  msg_1_8_user_confirm,
];

/**
 * Phase 1 累积数据
 */
export const phase1CollectedData: Partial<CollectedData> = {
  product: '替尔泊肽',
  indication: '肥胖管理',
  contentType: '科普教育',
  coreMessage: '肥胖需要长期管理',
  focusPoints: ['疾病认知', '生理机制'],
};

