/**
 * Phase 3: 需求细化
 * 
 * 收集渠道、数量、时长等必选项
 * 包含 3 条消息
 */

import {
  ConversationMessage,
  ConversationPhase,
  TextMessage,
  FormInputMessage,
  CollectedData,
} from './types';

// 基础时间戳（接续 Phase 2）
const BASE_TIME = 1735714200000 + 320000;

/**
 * 消息 3.1: 表单输入
 */
export const msg_3_1_form: FormInputMessage = {
  id: 'msg_3_1',
  role: 'agent',
  timestamp: BASE_TIME,
  phase: ConversationPhase.SPECIFY_FORM,
  type: 'form_input',
  content: '请填写以下输出需求：',
  formFields: {
    durationTargets: {
      label: '目标时长设置',
      targets: [
        { id: 'duration_1', duration: 120, durationDisplay: '2分钟', quantity: 2 },
      ],
      durationRange: {
        min: 15,
        max: 300,
        step: 15,
        unit: '秒',
      },
    },
    audience: {
      label: '目标受众',
      options: [
        { id: 'pcp', label: '全科/基层医生', selected: true },
        { id: 'endo', label: '内分泌专科医生', selected: false },
        { id: 'cardio', label: '心血管专科医生', selected: false },
        { id: 'nutrition', label: '营养科医生', selected: false },
      ],
    },
    extras: {
      label: '附加选项',
      options: [
        { id: 'subtitle', label: '生成字幕', checked: true },
        { id: 'keyword', label: '添加关键词花字', checked: true },
        { id: 'transition', label: '添加转场动画', checked: true },
        { id: 'bgm', label: '添加背景音乐', checked: false },
        { id: 'watermark', label: '添加品牌水印', checked: true },
      ],
    },
  },
  actions: [
    {
      id: 'submit',
      label: '确认需求',
      primary: true,
    },
  ],
};

/**
 * 消息 3.2: 用户提交需求
 */
export const msg_3_2_user_submit: TextMessage = {
  id: 'msg_3_2',
  role: 'user',
  timestamp: BASE_TIME + 90000,
  phase: ConversationPhase.SPECIFY_FORM,
  type: 'text',
  content: '2分钟的视频需要2条，目标受众是全科/基层医生，需要字幕、关键词花字和转场动画',
};

/**
 * 消息 3.3: Agent 确认需求
 */
export const msg_3_3_confirm: TextMessage = {
  id: 'msg_3_3',
  role: 'agent',
  timestamp: BASE_TIME + 92000,
  phase: ConversationPhase.SPECIFY_FORM,
  type: 'text',
  content: `收到！让我整理一下您的完整需求 📋`,
};

/**
 * Phase 3 所有消息
 */
export const phase3Messages: ConversationMessage[] = [
  msg_3_1_form,
  msg_3_2_user_submit,
  msg_3_3_confirm,
];

/**
 * Phase 3 累积数据
 */
export const phase3CollectedData: Partial<CollectedData> = {
  targetAudience: '全科/基层医生',
  extras: ['subtitle', 'keyword', 'transition'],
};

