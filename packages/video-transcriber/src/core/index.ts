/**
 * Video Transcriber - L-Core 入口
 * 
 * 视频转录模块：提取视频音频并转换为带时间戳的文字
 * 
 * @packageDocumentation
 */

// ==================== 项目标识 ====================
export const projectId = "video-transcriber";
export const projectName = "视频转录模块";

// ==================== 主要 Pipeline ====================
export { 
  parseTranscriptionPipeline,
  type ParseTranscriptionInput,
  type ParseTranscriptionOutput,
  type TranscriptionUtils
} from "./pipelines/parseTranscription";

// ==================== Steps ====================
export { 
  loadTranscription,
  loadTranscriptionFromUrl,
  parseTranscription 
} from "./steps/loadTranscription";

export { 
  getSubtitleAtTime,
  getHighlightIndex,
  getSegmentsInRange,
  getCharactersInRange
} from "./steps/getSubtitleAtTime";

export { 
  searchText,
  findNearestResult,
  getSegmentsContaining
} from "./steps/searchText";

export {
  formatDuration,
  formatTimestamp,
  formatSrtTimestamp,
  formatVttTimestamp,
  parseTimeString
} from "./steps/formatTime";

// ==================== 类型导出 ====================
export type {
  CoreContext,
  CoreFn,
  FileSystemAdapter,
  Logger,
  ProgressAdapter
} from "./types/context";

export type {
  // 配置
  WhisperModel,
  TranscriptionConfig,
  
  // 输入输出
  TranscriptionInput,
  TranscriptionOutput,
  TranscriptionMetadata,
  
  // 时间戳
  CharacterTimestamp,
  WordTimestamp,
  SegmentTimestamp,
  
  // 进度
  ChunkStatus,
  ChunkProgress,
  ProgressFile,
  
  // 查询相关
  LoadTranscriptionInput,
  GetSubtitleAtTimeInput,
  GetSubtitleAtTimeOutput,
  SearchTextInput,
  SearchTextOutput,
  SearchResult
} from "./types/io";

export { DEFAULT_CONFIG } from "./types/io";

