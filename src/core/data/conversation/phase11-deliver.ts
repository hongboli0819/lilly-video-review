/**
 * Phase 11: 最终交付
 * 
 * 最终预览确认并输出所有成品
 * 包含 5 条消息
 */

import {
  ConversationMessage,
  ConversationPhase,
  TextMessage,
  FinalOutputMessage,
  CompleteMessage,
  ChannelOutput,
  Attachment,
  CompletionStats,
  CollectedData,
} from './types';
import { VIDEO_URLS } from '../../config/videoUrls';

// 基础时间戳（接续 Phase 10）
const BASE_TIME = 1735714200000 + 1250000;

/**
 * 消息 11.1: 用户确认保存
 */
export const msg_11_1_user_confirm: TextMessage = {
  id: 'msg_11_1',
  role: 'user',
  timestamp: BASE_TIME,
  phase: ConversationPhase.FINAL_PREVIEW,
  type: 'text',
  content: '确认保存，其他视频也都可以了，进入最终交付',
};

/**
 * 渠道输出数据 - 4个视频：2个原版16:9 + 2个9:16延展版
 */
const channelOutputs: ChannelOutput[] = [
  {
    channel: '16:9 横屏（原版）',
    channelIcon: '📺',
    videos: [
      {
        id: 'out_1',
        title: '肥胖：一种需要长期管理的慢性病',
        duration: '02:00',
        format: '16:9 1920×1080',
        thumbnailUrl: '/thumbnails/video1_cover.jpg',
        previewUrl: VIDEO_URLS.LILLY_ORIGINAL,
        downloadUrl: '/download/out_1.mp4',
        confirmed: true,
      },
      {
        id: 'out_2',
        title: '体重反弹的真相：为什么减肥需要长期坚持',
        duration: '02:00',
        format: '16:9 1920×1080',
        thumbnailUrl: '/thumbnails/video2_cover.jpg',
        previewUrl: VIDEO_URLS.LILLY_ORIGINAL,
        downloadUrl: '/download/out_2.mp4',
        confirmed: true,
      },
    ],
  },
  {
    channel: '9:16 竖屏（延展）',
    channelIcon: '📱',
    videos: [
      {
        id: 'out_3',
        title: '肥胖：一种需要长期管理的慢性病',
        duration: '02:00',
        format: '9:16 1080×1920',
        thumbnailUrl: '/thumbnails/video3_cover.jpg',
        previewUrl: VIDEO_URLS.LILLY_EXTENDED,
        downloadUrl: '/download/out_3.mp4',
        confirmed: true,
      },
      {
        id: 'out_4',
        title: '体重反弹的真相：为什么减肥需要长期坚持',
        duration: '02:00',
        format: '9:16 1080×1920',
        thumbnailUrl: '/thumbnails/video4_cover.jpg',
        previewUrl: VIDEO_URLS.LILLY_EXTENDED,
        downloadUrl: '/download/out_4.mp4',
        confirmed: true,
      },
    ],
  },
];

/**
 * 附件数据
 */
const attachments: Attachment[] = [
  {
    name: 'MRL审核报告_MRL-2026-001-001.pdf',
    type: 'pdf',
    icon: '📄',
    downloadUrl: '/download/mrl-report.pdf',
  },
  {
    name: '片段溯源清单_BOM.xlsx',
    type: 'xlsx',
    icon: '📊',
    downloadUrl: '/download/bom.xlsx',
  },
  {
    name: '讲者授权文件.pdf',
    type: 'pdf',
    icon: '📝',
    downloadUrl: '/download/speaker-auth.pdf',
  },
  {
    name: '参考文献标注说明.docx',
    type: 'docx',
    icon: '📃',
    downloadUrl: '/download/references.docx',
  },
];

/**
 * 消息 11.2: 最终输出清单
 */
export const msg_11_2_final_output: FinalOutputMessage = {
  id: 'msg_11_2',
  role: 'agent',
  timestamp: BASE_TIME + 5000,
  phase: ConversationPhase.FINAL_PREVIEW,
  type: 'final_output',
  content: `📦 **最终交付清单**

所有视频已准备就绪，请确认后下载：`,
  taskId: 'TASK-2026-001-001',
  mrlDocumentId: 'MRL-2026-001-001',
  validPeriod: {
    from: '2026-01-01',
    to: '2027-01-01',
  },
  outputs: channelOutputs,
  attachments: attachments,
  actions: [
    {
      id: 'download_all',
      label: '一键下载全部',
      primary: true,
      icon: '📥',
    },
    {
      id: 'download_by_format',
      label: '按尺寸下载',
      icon: '📂',
    },
    {
      id: 'share_link',
      label: '生成分享链接',
      icon: '🔗',
    },
  ],
};

/**
 * 消息 11.3: 用户确认下载
 */
export const msg_11_3_user_download: TextMessage = {
  id: 'msg_11_3',
  role: 'user',
  timestamp: BASE_TIME + 60000,
  phase: ConversationPhase.FINAL_PREVIEW,
  type: 'text',
  content: '一键下载全部',
};

/**
 * 消息 11.4: 下载确认
 */
export const msg_11_4_download_confirm: TextMessage = {
  id: 'msg_11_4',
  role: 'agent',
  timestamp: BASE_TIME + 62000,
  phase: ConversationPhase.FINAL_PREVIEW,
  type: 'text',
  content: `⬇️ **正在打包下载...**

包含内容：
- 4 个视频文件（每条2分钟）
- MRL审核报告
- 片段溯源清单
- 讲者授权文件
- 参考文献标注说明

预计文件大小：约 160 MB`,
};

/**
 * 完成统计数据
 */
const completionStats: CompletionStats = {
  totalVideos: 4,
  channels: ['16:9 横屏', '9:16 竖屏'],
  totalDuration: '8分钟',
  processingTime: '约3小时（含MRL审核）',
};

/**
 * 消息 11.5: 任务完成
 */
export const msg_11_5_complete: CompleteMessage = {
  id: 'msg_11_5',
  role: 'agent',
  timestamp: BASE_TIME + 120000,
  phase: ConversationPhase.FINAL_COMPLETE,
  type: 'complete',
  content: `🎉 **任务完成！**

感谢您使用礼来内容引擎。这次协作我们从一个30分钟的讲座视频，智能生成了2种尺寸的4条2分钟视频，全程通过MRL合规审核。`,
  stats: completionStats,
  nextActions: [
    {
      id: 'new_task',
      label: '创建新任务',
      icon: '➕',
      description: '基于相同素材创建新内容',
    },
    {
      id: 'view_history',
      label: '查看历史任务',
      icon: '📋',
      description: '管理已完成的任务',
    },
    {
      id: 'feedback',
      label: '反馈建议',
      icon: '💬',
      description: '告诉我们如何做得更好',
    },
  ],
};

/**
 * Phase 11 所有消息
 */
export const phase11Messages: ConversationMessage[] = [
  msg_11_1_user_confirm,
  msg_11_2_final_output,
  msg_11_3_user_download,
  msg_11_4_download_confirm,
  msg_11_5_complete,
];

/**
 * Phase 11 累积数据
 */
export const phase11CollectedData: Partial<CollectedData> = {
  finalOutputs: channelOutputs,
};

