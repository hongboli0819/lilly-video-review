/**
 * Phase 5: 智能剪辑
 * 
 * AI 分析视频内容并生成成片
 * 包含 4 条消息
 */

import {
  ConversationMessage,
  ConversationPhase,
  ProgressMessage,
  VideoPlanMessage,
  VideoPlan,
  CollectedData,
} from './types';

// 基础时间戳（接续 Phase 4）
const BASE_TIME = 1735714200000 + 520000;

/**
 * 消息 5.1: 分析进度
 */
export const msg_5_1_analyzing: ProgressMessage = {
  id: 'msg_5_1',
  role: 'agent',
  timestamp: BASE_TIME,
  phase: ConversationPhase.GENERATE_ANALYZING,
  type: 'progress',
  content: '正在深度分析视频内容...',
  steps: [
    { id: 'transcribe', label: '语音转写', status: 'done', detail: '已识别 4,526 个字符' },
    { id: 'segment', label: '语义切分', status: 'done', detail: '划分为 12 个知识片段' },
    { id: 'label', label: '内容标注', status: 'running', detail: '正在识别主题与关键信息' },
    { id: 'match', label: '需求匹配', status: 'pending' },
    { id: 'plan', label: '方案规划', status: 'pending' },
  ],
  currentStep: 2,
  overallProgress: 45,
  discoveries: [
    { icon: '🎯', text: '发现核心观点：肥胖是一种慢性复发性疾病' },
    { icon: '🧬', text: '发现机制讲解：代谢适应与体重设定点理论' },
    { icon: '📊', text: '发现数据引用：STEP研究长期随访数据' },
  ],
};

/**
 * 消息 5.2: 规划进度
 */
export const msg_5_2_planning: ProgressMessage = {
  id: 'msg_5_2',
  role: 'agent',
  timestamp: BASE_TIME + 30000,
  phase: ConversationPhase.GENERATE_PLANNING,
  type: 'progress',
  content: '内容分析完成，正在规划最优剪辑方案...',
  steps: [
    { id: 'transcribe', label: '语音转写', status: 'done', detail: '已识别 4,526 个字符' },
    { id: 'segment', label: '语义切分', status: 'done', detail: '划分为 12 个知识片段' },
    { id: 'label', label: '内容标注', status: 'done', detail: '标注完成' },
    { id: 'match', label: '需求匹配', status: 'done', detail: '筛选出 8 个高匹配片段' },
    { id: 'plan', label: '方案规划', status: 'running', detail: '正在计算最优组合' },
  ],
  currentStep: 4,
  overallProgress: 78,
  discoveries: [
    { icon: '✅', text: '已找到适合「疾病认知」主题的 4 个片段' },
    { icon: '✅', text: '已找到适合「生理机制」主题的 3 个片段' },
    { icon: '💡', text: '建议：开篇引用 WHO 定义，增强权威性' },
  ],
};

/**
 * 视频规划数据
 */
export const videoPlans: VideoPlan[] = [
  {
    id: 'plan_video_1',
    title: '肥胖：一种需要长期管理的慢性病',
    channel: '通用',
    format: '16:9',
    duration: 120,
    durationFormatted: '02:00',
    segments: [
      {
        order: 1,
        segmentId: 'seg_001',
        label: '开场引入',
        timeRange: '00:00 - 00:15',
        duration: '15秒',
        role: 'hook',
        text: '"很多人认为肥胖只是外形问题，其实不然..."',
      },
      {
        order: 2,
        segmentId: 'seg_002',
        label: '疾病定义',
        timeRange: '02:15 - 02:55',
        duration: '40秒',
        role: 'core',
        text: 'WHO将肥胖定义为一种慢性复发性疾病，BMI≥30就是肥胖症...',
      },
      {
        order: 3,
        segmentId: 'seg_003',
        label: '代偿机制',
        timeRange: '05:18 - 05:55',
        duration: '37秒',
        role: 'core',
        text: '当体重下降时，身体会启动一系列代偿机制...',
      },
      {
        order: 4,
        segmentId: 'seg_004',
        label: '临床意义',
        timeRange: '08:30 - 08:52',
        duration: '22秒',
        role: 'support',
        text: '这意味着我们需要像对待高血压、糖尿病一样...',
      },
      {
        order: 5,
        segmentId: 'seg_end',
        label: '结尾',
        timeRange: 'N/A',
        duration: '6秒',
        role: 'closing',
        text: '品牌结尾动画 + 行动号召',
      },
    ],
    logic: '采用「颠覆认知 → 权威定义 → 机制解释 → 临床启示」的四段式结构，从疾病认知到生理机制，完整呈现核心要点。',
  },
  {
    id: 'plan_video_2',
    title: '体重反弹的真相：为什么减肥需要长期坚持',
    channel: '通用',
    format: '16:9',
    duration: 120,
    durationFormatted: '02:00',
    segments: [
      {
        order: 1,
        segmentId: 'seg_005',
        label: '问题引入',
        timeRange: '05:10 - 05:22',
        duration: '12秒',
        role: 'hook',
        text: '"减肥成功后为什么总是反弹？这真的是意志力不够吗？"',
      },
      {
        order: 2,
        segmentId: 'seg_006',
        label: '体重设定点',
        timeRange: '10:30 - 11:10',
        duration: '40秒',
        role: 'core',
        text: '身体有一个"体重设定点"，当体重偏离这个点时...',
      },
      {
        order: 3,
        segmentId: 'seg_007',
        label: '代偿反应',
        timeRange: '12:15 - 12:55',
        duration: '40秒',
        role: 'core',
        text: '代谢率下降、饥饿激素增加、这都是生理反应...',
      },
      {
        order: 4,
        segmentId: 'seg_008',
        label: '长期管理',
        timeRange: '15:00 - 15:22',
        duration: '22秒',
        role: 'support',
        text: '所以肥胖管理不是短期冲刺，而是长期马拉松...',
      },
      {
        order: 5,
        segmentId: 'seg_end',
        label: '结尾',
        timeRange: 'N/A',
        duration: '6秒',
        role: 'closing',
        text: '品牌结尾动画 + 行动号召',
      },
    ],
    logic: '采用「问题导入 → 机制揭示 → 观念转变 → 行动指引」结构，从反弹现象深入到生理机制，最后给出长期管理的理念。',
  },
];

/**
 * 消息 5.3: 渲染进度
 */
export const msg_5_3_rendering: ProgressMessage = {
  id: 'msg_5_3',
  role: 'agent',
  timestamp: BASE_TIME + 60000,
  phase: ConversationPhase.GENERATE_RENDERING,
  type: 'progress',
  content: '方案确定，正在渲染视频...',
  steps: [
    { id: 'transcribe', label: '语音转写', status: 'done' },
    { id: 'segment', label: '语义切分', status: 'done' },
    { id: 'label', label: '内容标注', status: 'done' },
    { id: 'match', label: '需求匹配', status: 'done' },
    { id: 'plan', label: '方案规划', status: 'done' },
    { id: 'render', label: '视频渲染', status: 'running', detail: '正在渲染 2 条视频 (1/2)' },
  ],
  currentStep: 5,
  overallProgress: 88,
};

/**
 * 消息 5.4: 生成完成，展示规划
 */
export const msg_5_4_plans: VideoPlanMessage = {
  id: 'msg_5_4',
  role: 'agent',
  timestamp: BASE_TIME + 120000,
  phase: ConversationPhase.GENERATE_RENDERING,
  type: 'video_plan',
  content: `🎬 **成片生成完成！**

共生成 **2** 条视频（每条约2分钟）

以下是每条视频的剪辑规划，您可以展开查看具体片段组成：`,
  plans: videoPlans,
  actions: [
    {
      id: 'start_review',
      label: '开始MRL预审',
      primary: true,
      icon: '🔍',
    },
    {
      id: 'regenerate',
      label: '重新生成',
      icon: '🔄',
    },
  ],
};

/**
 * Phase 5 所有消息
 */
export const phase5Messages: ConversationMessage[] = [
  msg_5_1_analyzing,
  msg_5_2_planning,
  msg_5_3_rendering,
  msg_5_4_plans,
];

/**
 * Phase 5 累积数据
 */
export const phase5CollectedData: Partial<CollectedData> = {
  generatedPlans: videoPlans,
};

