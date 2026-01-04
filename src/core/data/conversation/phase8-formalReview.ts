/**
 * Phase 8: MRL 正式审核
 * 
 * 提交 MRL 部门正式审核，处理审核反馈
 * 包含 8 条消息（含一轮审核反馈循环）
 */

import {
  ConversationMessage,
  ConversationPhase,
  TextMessage,
  ProgressMessage,
  ReviewResultMessage,
  ReviewDimension,
  VideoReviewStatus,
  CollectedData,
} from './types';

// 基础时间戳（接续 Phase 7）
const BASE_TIME = 1735714200000 + 860000;

/**
 * 消息 8.1: 提交成功
 */
export const msg_8_1_submitted: TextMessage = {
  id: 'msg_8_1',
  role: 'agent',
  timestamp: BASE_TIME,
  phase: ConversationPhase.FORMAL_REVIEW_SUBMITTED,
  type: 'text',
  content: `📤 **已提交 MRL 正式审核**

审核单号：MRL-2026-001-001
提交时间：2026-01-01 11:45:00
预计完成：2-4 小时

审核进度将实时更新，您也可以离开此页面，完成后会收到通知。`,
};

/**
 * 消息 8.2: 审核中状态更新
 */
export const msg_8_2_pending: ProgressMessage = {
  id: 'msg_8_2',
  role: 'agent',
  timestamp: BASE_TIME + 7200000, // 2小时后
  phase: ConversationPhase.FORMAL_REVIEW_PENDING,
  type: 'progress',
  content: 'MRL 审核进度更新',
  steps: [
    { id: 'medical', label: 'Medical 审核', status: 'done', detail: '王医生 已审核' },
    { id: 'regulatory', label: 'Regulatory 审核', status: 'running', detail: '张经理 审核中' },
    { id: 'legal', label: 'Legal 审核', status: 'pending' },
  ],
  currentStep: 1,
  overallProgress: 40,
};

/**
 * 第一轮审核反馈（有问题）
 */
const firstReviewDimensions: ReviewDimension[] = [
  {
    id: 'medical',
    name: 'Medical 医学审核',
    icon: '🏥',
    status: 'pass',
    checks: [
      { rule: '科学准确性', status: 'pass' },
      { rule: '循证依据', status: 'pass' },
      { rule: '适应症范围', status: 'pass' },
    ],
  },
  {
    id: 'regulatory',
    name: 'Regulatory 法规审核',
    icon: '📋',
    status: 'warning',
    checks: [
      { rule: '内容分类', status: 'pass' },
      { rule: '受众合规', status: 'pass' },
      {
        rule: '数据引用格式',
        status: 'warning',
        note: '第1条视频中「1.8亿」数据需标注来源',
      },
    ],
  },
  {
    id: 'legal',
    name: 'Legal 法务审核',
    icon: '⚖️',
    status: 'pass',
    checks: [
      { rule: '版权合规', status: 'pass' },
      { rule: '讲者授权', status: 'pass' },
      { rule: '免责声明', status: 'pass' },
    ],
  },
];

const firstReviewVideos: VideoReviewStatus[] = [
  {
    id: 'video_1',
    title: '肥胖：一种需要长期管理的慢性病',
    status: 'needs_revision',
    issues: [
      {
        timestamp: '00:00-00:05',
        issue: '「中国有1.8亿肥胖症患者」数据缺少来源标注',
        suggestion: '添加「来源：中国居民营养与慢性病状况报告(2020)」',
        type: 'regulatory',
      },
    ],
  },
  { id: 'video_2', title: '体重反弹的真相：为什么减肥需要长期坚持', status: 'pass' },
];

/**
 * 消息 8.3: 第一轮审核结果（有反馈）
 */
export const msg_8_3_first_result: ReviewResultMessage = {
  id: 'msg_8_3',
  role: 'agent',
  timestamp: BASE_TIME + 14400000, // 4小时后
  phase: ConversationPhase.FORMAL_REVIEW_RESULT,
  type: 'review_result',
  content: '📋 **MRL 审核反馈**',
  reviewType: 'formal',
  overallStatus: 'needs_revision',
  dimensions: firstReviewDimensions,
  videos: firstReviewVideos,
  auditTrail: {
    documentId: 'MRL-2026-001-001-R1',
    reviewedAt: '2026-01-01 15:45:00',
    reviewedBy: 'MRL审核组',
    validUntil: '-',
    rulesetVersion: 'MRL-Ruleset-v2.1.0',
  },
  actions: [
    {
      id: 'auto_fix',
      label: '自动修复',
      primary: true,
      icon: '🔧',
    },
    {
      id: 'manual_fix',
      label: '手动调整',
    },
  ],
};

/**
 * 消息 8.4: 自动修复中
 */
export const msg_8_4_auto_fixing: ProgressMessage = {
  id: 'msg_8_4',
  role: 'agent',
  timestamp: BASE_TIME + 14405000,
  phase: ConversationPhase.FORMAL_REVIEW_FIXING,
  type: 'progress',
  content: '正在根据 MRL 反馈自动修复...',
  steps: [
    { id: 'analyze', label: '分析反馈', status: 'done' },
    { id: 'fix', label: '修复问题', status: 'done', detail: '添加数据来源标注' },
    { id: 'render', label: '重新渲染', status: 'done' },
    { id: 'resubmit', label: '重新提交', status: 'running' },
  ],
  currentStep: 3,
  overallProgress: 85,
};

/**
 * 消息 8.5: 修复完成并重新提交
 */
export const msg_8_5_resubmitted: TextMessage = {
  id: 'msg_8_5',
  role: 'agent',
  timestamp: BASE_TIME + 14450000,
  phase: ConversationPhase.FORMAL_REVIEW_FIXING,
  type: 'text',
  content: `✅ **自动修复完成**

我已在第1条视频的开场添加了数据来源标注：
> "来源：中国居民营养与慢性病状况报告(2020)"

已重新提交 MRL 审核，等待确认...`,
};

/**
 * 最终审核通过的维度
 */
const finalReviewDimensions: ReviewDimension[] = [
  {
    id: 'medical',
    name: 'Medical 医学审核',
    icon: '🏥',
    status: 'pass',
    checks: [
      { rule: '科学准确性', status: 'pass' },
      { rule: '循证依据', status: 'pass' },
      { rule: '适应症范围', status: 'pass' },
      { rule: '安全信息', status: 'pass' },
    ],
  },
  {
    id: 'regulatory',
    name: 'Regulatory 法规审核',
    icon: '📋',
    status: 'pass',
    checks: [
      { rule: '内容分类', status: 'pass' },
      { rule: '受众合规', status: 'pass' },
      { rule: '数据引用格式', status: 'pass', note: '已添加来源标注' },
      { rule: '必要声明', status: 'pass' },
    ],
  },
  {
    id: 'legal',
    name: 'Legal 法务审核',
    icon: '⚖️',
    status: 'pass',
    checks: [
      { rule: '版权合规', status: 'pass' },
      { rule: '讲者授权', status: 'pass' },
      { rule: '免责声明', status: 'pass' },
      { rule: '可追溯性', status: 'pass' },
    ],
  },
];

const finalReviewVideos: VideoReviewStatus[] = [
  { id: 'video_1', title: '肥胖：一种需要长期管理的慢性病', status: 'pass' },
  { id: 'video_2', title: '体重反弹的真相：为什么减肥需要长期坚持', status: 'pass' },
];

/**
 * 消息 8.6: 最终审核通过
 */
export const msg_8_6_final_pass: ReviewResultMessage = {
  id: 'msg_8_6',
  role: 'agent',
  timestamp: BASE_TIME + 18000000, // 5小时后
  phase: ConversationPhase.FORMAL_REVIEW_PASSED,
  type: 'review_result',
  content: '🎉 **MRL 审核通过！**',
  reviewType: 'formal',
  overallStatus: 'pass',
  dimensions: finalReviewDimensions,
  videos: finalReviewVideos,
  auditTrail: {
    documentId: 'MRL-2026-001-001',
    reviewedAt: '2026-01-01 16:30:00',
    reviewedBy: 'MRL审核组',
    validUntil: '2027-01-01',
    rulesetVersion: 'MRL-Ruleset-v2.1.0',
  },
  actions: [
    {
      id: 'proceed_extend',
      label: '继续：多尺寸延展',
      primary: true,
      icon: '📐',
    },
    {
      id: 'download_now',
      label: '直接下载当前版本',
    },
  ],
};

/**
 * 消息 8.7: 用户确认继续
 */
export const msg_8_7_user_proceed: TextMessage = {
  id: 'msg_8_7',
  role: 'user',
  timestamp: BASE_TIME + 18060000,
  phase: ConversationPhase.FORMAL_REVIEW_PASSED,
  type: 'text',
  content: '太好了！继续多尺寸延展',
};

/**
 * Phase 8 所有消息
 */
export const phase8Messages: ConversationMessage[] = [
  msg_8_1_submitted,
  msg_8_2_pending,
  msg_8_3_first_result,
  msg_8_4_auto_fixing,
  msg_8_5_resubmitted,
  msg_8_6_final_pass,
  msg_8_7_user_proceed,
];

/**
 * Phase 8 累积数据
 */
export const phase8CollectedData: Partial<CollectedData> = {
  mrlDocumentId: 'MRL-2026-001-001',
};

