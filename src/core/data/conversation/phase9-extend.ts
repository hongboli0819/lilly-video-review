/**
 * Phase 9: 多尺寸延展
 * 
 * 基于已通过审核的视频，批量生成多渠道多尺寸版本
 * 包含 4 条消息
 */

import {
  ConversationMessage,
  ConversationPhase,
  FormatSelectMessage,
  TextMessage,
  ProgressMessage,
  VideoGalleryMessage,
  VideoExtensionOption,
  GalleryVideoItem,
  CollectedData,
} from './types';
import { VIDEO_URLS } from '../../config/videoUrls';

// 基础时间戳（接续精细编辑阶段）
const BASE_TIME = 1735714200000 + 1020000;

/**
 * 格式扩展选项数据 - 只保留尺寸，不含渠道
 */
const extensionOptions: VideoExtensionOption[] = [
  {
    id: 'video_1',
    title: '肥胖：一种需要长期管理的慢性病',
    baseFormat: '16:9 横屏',
    baseDuration: '02:00',
    extensions: [
      { id: 'ext_1_base', format: '16:9 横屏', aspectRatio: '16:9', duration: '02:00', selected: true, isOriginal: true },
      { id: 'ext_1_9_16', format: '9:16 竖屏', aspectRatio: '9:16', duration: '02:00', selected: true },
      { id: 'ext_1_4_3', format: '4:3 横屏', aspectRatio: '4:3', duration: '02:00', selected: false },
      { id: 'ext_1_3_4', format: '3:4 竖屏', aspectRatio: '3:4', duration: '02:00', selected: false },
      { id: 'ext_1_1_1', format: '1:1 方形', aspectRatio: '1:1', duration: '02:00', selected: false },
      { id: 'ext_1_21_9', format: '21:9 超宽屏', aspectRatio: '21:9', duration: '02:00', selected: false },
    ],
  },
  {
    id: 'video_2',
    title: '体重反弹的真相：为什么减肥需要长期坚持',
    baseFormat: '16:9 横屏',
    baseDuration: '02:00',
    extensions: [
      { id: 'ext_2_base', format: '16:9 横屏', aspectRatio: '16:9', duration: '02:00', selected: true, isOriginal: true },
      { id: 'ext_2_9_16', format: '9:16 竖屏', aspectRatio: '9:16', duration: '02:00', selected: true },
      { id: 'ext_2_4_3', format: '4:3 横屏', aspectRatio: '4:3', duration: '02:00', selected: false },
      { id: 'ext_2_3_4', format: '3:4 竖屏', aspectRatio: '3:4', duration: '02:00', selected: false },
      { id: 'ext_2_1_1', format: '1:1 方形', aspectRatio: '1:1', duration: '02:00', selected: false },
      { id: 'ext_2_21_9', format: '21:9 超宽屏', aspectRatio: '21:9', duration: '02:00', selected: false },
    ],
  },
];

/**
 * 消息 9.1: 格式选择
 */
export const msg_9_1_format_select: FormatSelectMessage = {
  id: 'msg_9_1',
  role: 'agent',
  timestamp: BASE_TIME,
  phase: ConversationPhase.EXTEND_SELECT,
  type: 'format_select',
  content: `📐 **选择需要延展的尺寸**

我已经帮您预选了一些常用的格式组合。您可以根据实际投放需求进行调整：

💡 **智能提示：** 延展后的视频会自动继承原版本的 MRL 审核状态，无需重新审核！`,
  videos: extensionOptions,
  actions: [
    {
      id: 'generate',
      label: '开始批量生成',
      primary: true,
      icon: '🚀',
    },
    {
      id: 'select_all',
      label: '全选',
    },
    {
      id: 'clear',
      label: '清空',
    },
  ],
};

/**
 * 消息 9.2: 用户确认生成
 */
export const msg_9_2_user_confirm: TextMessage = {
  id: 'msg_9_2',
  role: 'user',
  timestamp: BASE_TIME + 60000,
  phase: ConversationPhase.EXTEND_SELECT,
  type: 'text',
  content: '就按预选的来吧，开始生成',
};

/**
 * 消息 9.3: 生成进度
 */
export const msg_9_3_generating: ProgressMessage = {
  id: 'msg_9_3',
  role: 'agent',
  timestamp: BASE_TIME + 62000,
  phase: ConversationPhase.EXTEND_GENERATING,
  type: 'progress',
  content: '正在批量生成多尺寸版本...',
  steps: [
    { id: 'analyze', label: '分析画面构图', status: 'done', detail: '识别讲者位置和重要区域' },
    { id: 'crop', label: '智能裁剪', status: 'done', detail: '保持主体居中，避免信息丢失' },
    { id: 'subtitle', label: '字幕适配', status: 'done', detail: '调整字幕位置和大小' },
    { id: 'render', label: '渲染输出', status: 'running', detail: '正在渲染 4 个版本 (3/4)' },
  ],
  currentStep: 3,
  overallProgress: 85,
};

/**
 * 生成的视频画廊数据 - 4个版本：2个原版16:9 + 2个9:16延展版
 */
const galleryVideos: GalleryVideoItem[] = [
  // 原版 16:9
  { id: 'g_1', title: '肥胖：一种需要长期管理的慢性病', channel: '原版', format: '16:9', duration: '02:00', thumbnailUrl: '/thumbnails/video1_cover.jpg', previewUrl: VIDEO_URLS.LILLY_ORIGINAL, canEdit: true },
  { id: 'g_2', title: '体重反弹的真相：为什么减肥需要长期坚持', channel: '原版', format: '16:9', duration: '02:00', thumbnailUrl: '/thumbnails/video2_cover.jpg', previewUrl: VIDEO_URLS.LILLY_ORIGINAL, canEdit: true },
  // 延展版 9:16
  { id: 'g_3', title: '肥胖：一种需要长期管理的慢性病', channel: '延展版', format: '9:16', duration: '02:00', thumbnailUrl: '/thumbnails/video3_cover.jpg', previewUrl: VIDEO_URLS.LILLY_EXTENDED, canEdit: true },
  { id: 'g_4', title: '体重反弹的真相：为什么减肥需要长期坚持', channel: '延展版', format: '9:16', duration: '02:00', thumbnailUrl: '/thumbnails/video4_cover.jpg', previewUrl: VIDEO_URLS.LILLY_EXTENDED, canEdit: true },
];

/**
 * 消息 9.4: 生成完成画廊
 */
export const msg_9_4_gallery: VideoGalleryMessage = {
  id: 'msg_9_4',
  role: 'agent',
  timestamp: BASE_TIME + 180000,
  phase: ConversationPhase.EXTEND_GENERATING,
  type: 'video_gallery',
  content: `🎉 **批量生成完成！**

共生成 **4** 个版本：

| 尺寸 | 数量 |
|------|------|
| 16:9 横屏（原版） | 2 |
| 9:16 竖屏（延展） | 2 |

点击任意视频可以预览，点击编辑按钮可以调整转场、字幕样式等。`,
  videos: galleryVideos,
  actions: [
    {
      id: 'edit_all',
      label: '批量编辑',
      icon: '✏️',
    },
    {
      id: 'proceed_confirm',
      label: '确认并进入最终交付',
      primary: true,
      icon: '📦',
    },
  ],
};

/**
 * Phase 9 所有消息
 */
export const phase9Messages: ConversationMessage[] = [
  msg_9_1_format_select,
  msg_9_2_user_confirm,
  msg_9_3_generating,
  msg_9_4_gallery,
];

/**
 * Phase 9 累积数据
 */
export const phase9CollectedData: Partial<CollectedData> = {
  extendedFormats: [
    '16:9 横屏（原版）',
    '9:16 竖屏（延展）',
  ],
};

