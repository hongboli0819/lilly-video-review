/**
 * 素材库相关类型定义
 */

// 视频分段
export interface VideoSegment {
  id: number;
  start: number;  // 开始时间（秒）
  end: number;    // 结束时间（秒）
  text: string;   // 该分段的文案
}

// 视频转录元数据
export interface VideoTranscription {
  metadata: {
    videoFile: string;
    durationSeconds: number;
    durationFormatted: string;
    totalSegments: number;
    language?: string;
    processedAt?: string;
  };
  text: string;       // 完整文本
  segments: VideoSegment[];  // 分段列表
}

// 素材库中的视频项
export interface MediaVideo {
  id: string;
  title: string;
  thumbnail: string;     // 封面图
  videoUrl: string;      // 视频地址
  duration: number;      // 时长（秒）
  durationFormatted: string;
  uploadedAt: number;    // 上传时间戳
  transcription?: VideoTranscription;  // 转录数据（可选）
}

// 格式化时间
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// 格式化时间带毫秒
export function formatTimestamp(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`;
}

