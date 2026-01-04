/**
 * Phase 2: 素材推荐
 * 
 * 智能检索素材库，推荐匹配的视频素材
 * 包含 4 条消息
 */

import {
  ConversationMessage,
  ConversationPhase,
  TextMessage,
  SearchLoadingMessage,
  VideoRecommendMessage,
  VideoAsset,
  CollectedData,
} from './types';

// 基础时间戳（接续 Phase 1）
const BASE_TIME = 1735714200000 + 250000;

/**
 * 消息 2.1: 检索中状态
 */
export const msg_2_1_searching: SearchLoadingMessage = {
  id: 'msg_2_1',
  role: 'agent',
  timestamp: BASE_TIME,
  phase: ConversationPhase.SEARCH_LOADING,
  type: 'search_loading',
  content: '正在为您智能检索素材库...',
  searchCriteria: {
    product: '替尔泊肽',
    indication: '肥胖管理',
    themes: ['疾病认知', '生理机制', '长期管理'],
  },
};

/**
 * 视频素材数据
 */
export const videoAssets: VideoAsset[] = [
  {
    id: 'video_001',
    title: '肥胖症长期管理专题讲座',
    speaker: '张明教授 · 复旦大学附属华山医院',
    duration: 1847,
    durationFormatted: '30:47',
    source: '2024全国内分泌学术会议',
    date: '2024-09-15',
    thumbnail: '/thumbnails/video1_cover.jpg',
    matchAnalysis: [
      {
        dimension: '主题匹配度',
        score: 5,
        description: '讲座核心主题为「肥胖的长期管理」，完全契合内容方向',
      },
      {
        dimension: '重点覆盖',
        score: 5,
        description: '系统讲解肥胖的疾病定义、代谢代偿机制，完整覆盖所需重点',
      },
      {
        dimension: '学术权威性',
        score: 5,
        description: '讲者为顶尖三甲医院内分泌科主任，学术公信力强',
      },
      {
        dimension: '表达呈现',
        score: 4,
        description: '讲解条理清晰，但部分专业术语较密集，需适当精简',
      },
      {
        dimension: '素材完整性',
        score: 5,
        description: '单一完整讲座，逻辑连贯，剪辑自由度高',
      },
    ],
    isRecommended: true,
    recommendReason: '这是目前素材库中与您需求匹配度最高的视频，内容完整覆盖「疾病认知」和「生理机制」两个核心要点，且讲者权威可信，非常适合作为科普教育类内容的基础素材。',
  },
  {
    id: 'video_002',
    title: 'GLP-1类药物临床应用进展',
    speaker: '李华主任 · 北京协和医院',
    duration: 2456,
    durationFormatted: '40:56',
    source: '中华医学会年会',
    date: '2024-10-22',
    thumbnail: '/thumbnails/video2_cover.jpg',
    matchAnalysis: [
      {
        dimension: '主题匹配度',
        score: 3,
        description: '以GLP-1药物为主线，涉及肥胖管理但非核心主题',
      },
      {
        dimension: '重点覆盖',
        score: 2,
        description: '仅简要提及肥胖机制，主要篇幅在药物机理',
      },
      {
        dimension: '学术权威性',
        score: 5,
        description: '协和医院内分泌科主任，学术权威性极高',
      },
      {
        dimension: '表达呈现',
        score: 4,
        description: '讲解生动，案例丰富，但时长较长',
      },
      {
        dimension: '素材完整性',
        score: 4,
        description: '逻辑完整，但与目标内容相关的片段分散',
      },
    ],
    isRecommended: false,
  },
  {
    id: 'video_003',
    title: '肥胖患者体重反弹机制解读',
    speaker: '王芳副主任 · 上海瑞金医院',
    duration: 1265,
    durationFormatted: '21:05',
    source: '医学继续教育平台',
    date: '2024-08-10',
    thumbnail: '/thumbnails/video1_cover.jpg',
    matchAnalysis: [
      {
        dimension: '主题匹配度',
        score: 4,
        description: '专注于体重反弹机制，与「生理机制」重点高度相关',
      },
      {
        dimension: '重点覆盖',
        score: 3,
        description: '深入讲解生理机制，但缺少疾病认知的铺垫',
      },
      {
        dimension: '学术权威性',
        score: 4,
        description: '瑞金医院内分泌科副主任，权威性较高',
      },
      {
        dimension: '表达呈现',
        score: 5,
        description: '图示丰富，讲解深入浅出，易于理解',
      },
      {
        dimension: '素材完整性',
        score: 4,
        description: '主题集中，但需要补充疾病认知相关内容',
      },
    ],
    isRecommended: false,
  },
];

/**
 * 消息 2.2: 检索结果与推荐
 */
export const msg_2_2_recommend: VideoRecommendMessage = {
  id: 'msg_2_2',
  role: 'agent',
  timestamp: BASE_TIME + 8000,
  phase: ConversationPhase.SEARCH_RESULT,
  type: 'video_recommend',
  content: `检索完成！我从素材库中找到了 **3** 个相关视频，并为您做了多维度匹配分析：`,
  videos: videoAssets,
  recommendation: {
    videoId: 'video_001',
    reasons: [
      '主题完全契合「肥胖长期管理」核心方向',
      '系统覆盖「疾病认知」和「生理机制」两个重点',
      '讲者为三甲医院权威专家，学术公信力强',
      '30分钟完整讲座，剪辑自由度高',
    ],
  },
  actions: [
    {
      id: 'use_recommend',
      label: '使用推荐视频',
      primary: true,
      icon: '✓',
    },
    {
      id: 'select_other',
      label: '我想看其他视频',
      icon: '👀',
    },
    {
      id: 'combine',
      label: '使用多个视频组合',
      icon: '🔗',
    },
  ],
};

/**
 * 消息 2.3: 用户确认使用推荐视频
 */
export const msg_2_3_user_select: TextMessage = {
  id: 'msg_2_3',
  role: 'user',
  timestamp: BASE_TIME + 30000,
  phase: ConversationPhase.SEARCH_RESULT,
  type: 'text',
  content: '好的，就用推荐的「肥胖症长期管理专题讲座」',
};

/**
 * 消息 2.4: Agent 确认选择并过渡
 */
export const msg_2_4_confirm_selection: TextMessage = {
  id: 'msg_2_4',
  role: 'agent',
  timestamp: BASE_TIME + 32000,
  phase: ConversationPhase.SEARCH_RESULT,
  type: 'text',
  content: `好的！我已锁定素材：

📹 **肥胖症长期管理专题讲座**
👨‍⚕️ 张明教授 · 复旦大学附属华山医院
⏱️ 30分47秒

接下来，我需要了解一些具体的输出需求，这样才能为您生成符合要求的成片。`,
};

/**
 * Phase 2 所有消息
 */
export const phase2Messages: ConversationMessage[] = [
  msg_2_1_searching,
  msg_2_2_recommend,
  msg_2_3_user_select,
  msg_2_4_confirm_selection,
];

/**
 * Phase 2 累积数据
 */
export const phase2CollectedData: Partial<CollectedData> = {
  selectedVideoId: 'video_001',
  selectedVideo: videoAssets[0],
};

