/**
 * Video Transcriber - 输入/输出类型定义
 */

// ==================== 转录配置 ====================

/**
 * Whisper 模型选项
 */
export type WhisperModel = 'tiny' | 'base' | 'small' | 'medium' | 'large-v3';

/**
 * 转录配置
 */
export interface TranscriptionConfig {
  /** Whisper 模型名称 */
  model: WhisperModel;
  /** 语言代码（如 "zh", "en"），留空自动检测 */
  language?: string;
  /** 分段时长（分钟） */
  chunkMinutes: number;
  /** 是否启用字级别时间戳 */
  enableCharTimestamps: boolean;
  /** 是否保留缓存文件 */
  keepCache: boolean;
}

/**
 * 默认配置
 */
export const DEFAULT_CONFIG: TranscriptionConfig = {
  model: 'medium',
  language: undefined, // 自动检测
  chunkMinutes: 30,
  enableCharTimestamps: true,
  keepCache: false,
};

// ==================== 转录输入 ====================

/**
 * 转录任务输入
 */
export interface TranscriptionInput {
  /** 视频文件路径 */
  videoPath: string;
  /** 输出 JSON 路径 */
  outputPath: string;
  /** 配置选项 */
  config?: Partial<TranscriptionConfig>;
}

// ==================== 转录输出 ====================

/**
 * 单个字符的时间戳
 */
export interface CharacterTimestamp {
  /** 字符 */
  char: string;
  /** 开始时间（秒） */
  start: number;
  /** 结束时间（秒） */
  end: number;
  /** 置信度（0-1） */
  confidence?: number;
}

/**
 * 单词/词组的时间戳
 */
export interface WordTimestamp {
  /** 词 */
  word: string;
  /** 开始时间（秒） */
  start: number;
  /** 结束时间（秒） */
  end: number;
  /** 拆分后的字符时间戳 */
  characters?: CharacterTimestamp[];
}

/**
 * 段落/句子的时间戳
 */
export interface SegmentTimestamp {
  /** 段落 ID */
  id: number;
  /** 开始时间（秒） */
  start: number;
  /** 结束时间（秒） */
  end: number;
  /** 文本内容 */
  text: string;
  /** 词级别时间戳 */
  words?: WordTimestamp[];
}

/**
 * 转录结果元数据
 */
export interface TranscriptionMetadata {
  /** 视频文件路径 */
  videoFile: string;
  /** 总时长（秒） */
  durationSeconds: number;
  /** 格式化时长 (HH:MM:SS) */
  durationFormatted: string;
  /** 检测到的语言 */
  language: string;
  /** 使用的模型 */
  model: WhisperModel;
  /** 处理时间戳 */
  processedAt: string;
  /** 处理耗时（秒） */
  processingTimeSeconds: number;
  /** 分段数量 */
  totalChunks: number;
  /** 总字数 */
  totalCharacters: number;
  /** 总段落数 */
  totalSegments: number;
}

/**
 * 完整的转录结果
 */
export interface TranscriptionOutput {
  /** 元数据 */
  metadata: TranscriptionMetadata;
  /** 完整文本 */
  text: string;
  /** 段落级别时间戳 */
  segments: SegmentTimestamp[];
  /** 所有字符的时间戳（扁平化） */
  characters: CharacterTimestamp[];
}

// ==================== 进度跟踪 ====================

/**
 * 分段状态
 */
export type ChunkStatus = 'pending' | 'processing' | 'done' | 'failed';

/**
 * 单个分段的进度信息
 */
export interface ChunkProgress {
  /** 分段索引 */
  index: number;
  /** 开始时间（秒） */
  startSeconds: number;
  /** 结束时间（秒） */
  endSeconds: number;
  /** 状态 */
  status: ChunkStatus;
  /** 结果文件路径 */
  resultFile: string | null;
  /** 处理完成时间 */
  processedAt: string | null;
  /** 错误信息 */
  error?: string;
}

/**
 * 进度文件结构（用于断点续传）
 */
export interface ProgressFile {
  /** 版本号 */
  version: string;
  /** 视频文件路径 */
  videoPath: string;
  /** 视频文件哈希（用于验证） */
  videoHash: string;
  /** 创建时间 */
  createdAt: string;
  /** 更新时间 */
  updatedAt: string;
  /** 配置 */
  config: TranscriptionConfig;
  /** 音频信息 */
  audio: {
    path: string;
    durationSeconds: number;
    extracted: boolean;
  };
  /** 分段进度 */
  chunks: ChunkProgress[];
  /** 统计信息 */
  statistics: {
    totalChunks: number;
    completedChunks: number;
    failedChunks: number;
    totalProcessingTimeSeconds: number;
  };
}

// ==================== 解析相关 ====================

/**
 * 加载转录结果的输入
 */
export interface LoadTranscriptionInput {
  /** JSON 文件路径 */
  jsonPath: string;
}

/**
 * 根据时间获取字幕的输入
 */
export interface GetSubtitleAtTimeInput {
  /** 转录结果 */
  transcription: TranscriptionOutput;
  /** 时间点（秒） */
  timeSeconds: number;
}

/**
 * 根据时间获取字幕的输出
 */
export interface GetSubtitleAtTimeOutput {
  /** 当前段落 */
  segment: SegmentTimestamp | null;
  /** 当前词 */
  word: WordTimestamp | null;
  /** 当前字符 */
  character: CharacterTimestamp | null;
}

/**
 * 搜索文本的输入
 */
export interface SearchTextInput {
  /** 转录结果 */
  transcription: TranscriptionOutput;
  /** 搜索关键词 */
  keyword: string;
  /** 是否大小写敏感 */
  caseSensitive?: boolean;
}

/**
 * 搜索结果
 */
export interface SearchResult {
  /** 匹配的段落 */
  segment: SegmentTimestamp;
  /** 匹配位置在文本中的索引 */
  matchIndex: number;
  /** 时间点（秒） */
  timeSeconds: number;
}

/**
 * 搜索文本的输出
 */
export interface SearchTextOutput {
  /** 搜索结果列表 */
  results: SearchResult[];
  /** 总匹配数 */
  totalMatches: number;
}

