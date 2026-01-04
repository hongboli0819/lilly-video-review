/**
 * Phase 9: 精细编辑（原Phase 10，现在在多尺寸延展之前）
 * 
 * MRL审核通过后，用户可以对视频进行精细调整
 * 包含 6 条消息
 */

import {
  ConversationMessage,
  ConversationPhase,
  VideoListWithEditMessage,
  TimelineItem,
  EditorSettings,
  VideoPreviewItem,
  CollectedData,
} from './types';

// 基础时间戳（接续 Phase 8，现在在正式审核之后）
const BASE_TIME = 1735714200000 + 880000;

/**
 * 可编辑的视频列表
 */
const editableVideos: VideoPreviewItem[] = [
  {
    id: 'video_1',
    title: '肥胖：一种需要长期管理的慢性病',
    channel: '通用',
    format: '16:9',
    duration: '02:00',
    status: 'ready',
    previewUrl: '/preview/video_1.mp4',
    thumbnailUrl: '/thumbnails/video1_cover.jpg',
  },
  {
    id: 'video_2',
    title: '体重反弹的真相：为什么减肥需要长期坚持',
    channel: '通用',
    format: '16:9',
    duration: '02:00',
    status: 'ready',
    previewUrl: '/preview/video_2.mp4',
    thumbnailUrl: '/thumbnails/video2_cover.jpg',
  },
];

/**
 * 消息 9.1: 展示可编辑视频列表
 */
export const msg_9_1_video_list: VideoListWithEditMessage = {
  id: 'msg_10_1',
  role: 'agent',
  timestamp: BASE_TIME,
  phase: ConversationPhase.EDIT_LIST,
  type: 'video_list_with_edit',
  content: `🎬 **视频已通过 MRL 审核！**

您可以对以下视频进行精细编辑（如转场动画、字幕样式等），也可以跳过直接进入多尺寸延展：`,
  videos: editableVideos,
  actions: [
    {
      id: 'skip_edit',
      label: '跳过编辑，直接延展',
      primary: false,
      icon: '⏭️',
    },
  ],
};

/**
 * 时间轴数据（用于弹窗编辑器）
 */
export const timeline: TimelineItem[] = [
  { id: 'tl_1', type: 'segment', label: '开场引入', duration: '15秒' },
  { id: 'tl_2', type: 'transition', label: '转场', duration: '1秒' },
  { id: 'tl_3', type: 'segment', label: '疾病定义', duration: '40秒' },
  { id: 'tl_4', type: 'transition', label: '转场', duration: '1秒' },
  { id: 'tl_5', type: 'segment', label: '代偿机制', duration: '37秒' },
  { id: 'tl_6', type: 'transition', label: '转场', duration: '1秒' },
  { id: 'tl_7', type: 'segment', label: '临床意义', duration: '22秒' },
  { id: 'tl_8', type: 'ending', label: '品牌结尾', duration: '3秒' },
];

/**
 * 编辑器设置（用于弹窗编辑器）
 */
export const editorSettings: EditorSettings = {
  transitionStyle: {
    current: '淡入淡出',
    options: ['淡入淡出', '滑动切换', '缩放过渡', '闪白过渡', '无转场'],
  },
  subtitleStyle: {
    current: '医学蓝',
    options: ['医学蓝', '纯白', '渐变蓝', '黑底白字', '无字幕'],
  },
  subtitlePosition: {
    current: '底部居中',
    options: ['底部居中', '底部左对齐', '顶部居中'],
  },
  subtitleSize: {
    current: '中',
    options: ['小', '中', '大'],
  },
  bgm: {
    current: '无背景音乐',
    options: ['无背景音乐'],
    volume: 0,
  },
};

/**
 * Phase 9（原Phase 10）所有消息 - 只保留视频列表，编辑在弹窗中完成
 */
export const phase10Messages: ConversationMessage[] = [
  msg_9_1_video_list,
];

/**
 * Phase 9（原Phase 10）累积数据
 */
export const phase10CollectedData: Partial<CollectedData> = {};

