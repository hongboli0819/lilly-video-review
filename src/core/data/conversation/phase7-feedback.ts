/**
 * Phase 7: 用户反馈
 * 
 * 收集用户对预审结果的反馈，并迭代调整
 * 包含 6 条消息
 */

import {
  ConversationMessage,
  ConversationPhase,
  TextMessage,
  VideoPreviewMessage,
  VideoPreviewItem,
  ProgressMessage,
  CollectedData,
} from './types';

// 基础时间戳（接续 Phase 6）
const BASE_TIME = 1735714200000 + 720000;

/**
 * 消息 7.1: 用户提出意见
 */
export const msg_7_1_user_feedback: TextMessage = {
  id: 'msg_7_1',
  role: 'user',
  timestamp: BASE_TIME,
  phase: ConversationPhase.USER_FEEDBACK,
  type: 'text',
  content: '我有几点意见：第一，添加文献标注；第二，第一条视频的开头我觉得不够吸引人，能不能换一个更有冲击力的开场？',
};

/**
 * 消息 7.2: Agent 确认反馈
 */
export const msg_7_2_confirm_feedback: TextMessage = {
  id: 'msg_7_2',
  role: 'agent',
  timestamp: BASE_TIME + 3000,
  phase: ConversationPhase.USER_FEEDBACK,
  type: 'text',
  content: `收到您的反馈！我理解您需要：

1. ✅ 在视频中添加 STEP 研究的参考文献标注
2. 🎬 优化第一条视频的开场，增强吸引力

让我重新思考一下第一条的开场方案...`,
};

/**
 * 消息 7.3: 调整进度
 */
export const msg_7_3_adjusting: ProgressMessage = {
  id: 'msg_7_3',
  role: 'agent',
  timestamp: BASE_TIME + 5000,
  phase: ConversationPhase.FEEDBACK_ADJUSTING,
  type: 'progress',
  content: '正在根据您的反馈调整视频...',
  steps: [
    { id: 'analyze', label: '分析调整需求', status: 'done' },
    { id: 'search', label: '搜索替代片段', status: 'done', detail: '找到3个候选开场' },
    { id: 'select', label: '选择最优方案', status: 'done', detail: '选用「震惊开场」策略' },
    { id: 'render', label: '重新渲染', status: 'running' },
    { id: 'review', label: 'MRL复核', status: 'pending' },
  ],
  currentStep: 3,
  overallProgress: 65,
};

/**
 * 调整后的视频预览数据
 */
export const adjustedVideos: VideoPreviewItem[] = [
  {
    id: 'video_1',
    title: '肥胖：一种需要长期管理的慢性病',
    channel: '通用',
    format: '16:9',
    duration: '02:00',
    status: 'adjusted',
    adjustments: [
      '更换开场：使用「中国有1.8亿肥胖症患者」数据冲击',
      '添加STEP研究参考文献标注',
    ],
    previewUrl: '/preview/video_1.mp4',
    thumbnailUrl: '/thumbnails/video1_cover.jpg',
  },
  {
    id: 'video_2',
    title: '体重反弹的真相：为什么减肥需要长期坚持',
    channel: '通用',
    format: '16:9',
    duration: '02:00',
    status: 'adjusted',
    adjustments: ['添加STEP研究参考文献标注'],
    previewUrl: '/preview/video_2.mp4',
    thumbnailUrl: '/thumbnails/video2_cover.jpg',
  },
];

/**
 * 消息 7.4: 调整完成预览
 */
export const msg_7_4_adjusted_preview: VideoPreviewMessage = {
  id: 'msg_7_4',
  role: 'agent',
  timestamp: BASE_TIME + 45000,
  phase: ConversationPhase.FEEDBACK_ADJUSTING,
  type: 'video_preview',
  content: `✨ **调整完成！**

我已根据您的反馈进行了以下调整：

**第一条视频新开场：**
> "中国有1.8亿肥胖症患者，但90%的人不知道——肥胖，其实是一种病！"

这个开场使用具体数据制造冲击感，比原来的定义式开头更能抓住注意力。

所有视频已自动通过 MRL 复核 ✓

请预览确认：`,
  videos: adjustedVideos,
  actions: [
    {
      id: 'approve',
      label: '满意，提交MRL正式审核',
      primary: true,
      icon: '📤',
    },
    {
      id: 'more_feedback',
      label: '还需要调整',
      icon: '✏️',
    },
  ],
};

/**
 * 消息 7.5: 用户满意
 */
export const msg_7_5_user_approve: TextMessage = {
  id: 'msg_7_5',
  role: 'user',
  timestamp: BASE_TIME + 120000,
  phase: ConversationPhase.FEEDBACK_ADJUSTING,
  type: 'text',
  content: '新的开场不错，就这样吧，提交MRL正式审核',
};

/**
 * 消息 7.6: Agent 确认提交
 */
export const msg_7_6_submit_confirm: TextMessage = {
  id: 'msg_7_6',
  role: 'agent',
  timestamp: BASE_TIME + 122000,
  phase: ConversationPhase.FEEDBACK_ADJUSTING,
  type: 'text',
  content: `好的！我将把以下内容提交给 MRL 部门进行正式审核：

📦 **提交包内容：**
- 2 条成片视频（每条2分钟）
- MRL 预审报告（PRE-2026-001-001）
- 片段溯源清单（BOM）
- 讲者授权文件

正在提交...`,
};

/**
 * Phase 7 所有消息
 */
export const phase7Messages: ConversationMessage[] = [
  msg_7_1_user_feedback,
  msg_7_2_confirm_feedback,
  msg_7_3_adjusting,
  msg_7_4_adjusted_preview,
  msg_7_5_user_approve,
  msg_7_6_submit_confirm,
];

/**
 * Phase 7 累积数据
 */
export const phase7CollectedData: Partial<CollectedData> = {
  userFeedback: '添加文献标注；第一条视频换更有冲击力的开场',
};

