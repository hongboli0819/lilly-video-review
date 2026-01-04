/**
 * 解析转录结果
 * 
 * 主 Pipeline：加载转录 JSON 并提供查询能力
 */

import type { CoreFn, CoreContext } from "../types/context";
import type { 
  TranscriptionOutput,
  GetSubtitleAtTimeOutput,
  SearchTextOutput
} from "../types/io";
import { loadTranscription, loadTranscriptionFromUrl, parseTranscription } from "../steps/loadTranscription";
import { getSubtitleAtTime, getHighlightIndex, getSegmentsInRange, getCharactersInRange } from "../steps/getSubtitleAtTime";
import { searchText, findNearestResult, getSegmentsContaining } from "../steps/searchText";
import { formatDuration, formatTimestamp, formatSrtTimestamp, formatVttTimestamp } from "../steps/formatTime";

// ==================== 主要输入类型 ====================

export interface ParseTranscriptionInput {
  /** 加载方式 */
  source: 
    | { type: 'file'; path: string }
    | { type: 'url'; url: string }
    | { type: 'json'; content: string };
}

export interface ParseTranscriptionOutput {
  /** 转录数据 */
  transcription: TranscriptionOutput;
  /** 工具函数 */
  utils: TranscriptionUtils;
}

// ==================== 工具函数接口 ====================

export interface TranscriptionUtils {
  /** 根据时间获取字幕 */
  getSubtitleAt: (timeSeconds: number) => GetSubtitleAtTimeOutput;
  /** 获取高亮索引（卡拉OK效果） */
  getHighlightIndex: (timeSeconds: number) => number;
  /** 获取时间范围内的段落 */
  getSegmentsInRange: (startTime: number, endTime: number) => TranscriptionOutput['segments'];
  /** 获取时间范围内的字符 */
  getCharactersInRange: (startTime: number, endTime: number) => TranscriptionOutput['characters'];
  /** 搜索文本 */
  search: (keyword: string, caseSensitive?: boolean) => SearchTextOutput;
  /** 获取包含关键词的段落 */
  getSegmentsContaining: (keyword: string, caseSensitive?: boolean) => TranscriptionOutput['segments'];
  /** 格式化时长 */
  formatDuration: (seconds: number) => string;
  /** 格式化时间戳 */
  formatTimestamp: (seconds: number) => string;
  /** 导出为 SRT 格式 */
  exportToSrt: () => string;
  /** 导出为 VTT 格式 */
  exportToVtt: () => string;
}

// ==================== 主函数 ====================

/**
 * 解析转录结果
 * 
 * 加载转录 JSON 并返回数据和工具函数
 * 
 * @example
 * ```typescript
 * // 从文件加载
 * const result = await parseTranscriptionPipeline({
 *   source: { type: 'file', path: './transcription.json' }
 * }, ctx);
 * 
 * // 从 URL 加载
 * const result = await parseTranscriptionPipeline({
 *   source: { type: 'url', url: '/api/transcription.json' }
 * });
 * 
 * // 使用工具函数
 * const subtitle = result.utils.getSubtitleAt(10.5);
 * const searchResults = result.utils.search('关键词');
 * ```
 */
export const parseTranscriptionPipeline: CoreFn<ParseTranscriptionInput, ParseTranscriptionOutput> = async (
  input,
  ctx
) => {
  const logger = ctx?.adapters?.logger;
  
  logger?.info?.("[parseTranscription] Loading transcription...");
  
  // 根据来源加载转录数据
  let transcription: TranscriptionOutput;
  
  switch (input.source.type) {
    case 'file':
      transcription = await loadTranscription(
        { jsonPath: input.source.path },
        ctx
      );
      break;
    
    case 'url':
      transcription = await loadTranscriptionFromUrl(input.source.url);
      break;
    
    case 'json':
      transcription = parseTranscription(input.source.content);
      break;
    
    default:
      throw new Error("Invalid source type");
  }
  
  logger?.info?.("[parseTranscription] Loaded successfully");
  
  // 创建工具函数
  const utils: TranscriptionUtils = {
    getSubtitleAt: (timeSeconds: number) => 
      getSubtitleAtTime({ transcription, timeSeconds }),
    
    getHighlightIndex: (timeSeconds: number) => 
      getHighlightIndex(transcription, timeSeconds),
    
    getSegmentsInRange: (startTime: number, endTime: number) => 
      getSegmentsInRange(transcription, startTime, endTime),
    
    getCharactersInRange: (startTime: number, endTime: number) => 
      getCharactersInRange(transcription, startTime, endTime),
    
    search: (keyword: string, caseSensitive?: boolean) => 
      searchText({ transcription, keyword, caseSensitive }),
    
    getSegmentsContaining: (keyword: string, caseSensitive?: boolean) => 
      getSegmentsContaining(transcription, keyword, caseSensitive),
    
    formatDuration,
    formatTimestamp,
    
    exportToSrt: () => exportToSrt(transcription),
    exportToVtt: () => exportToVtt(transcription),
  };
  
  return {
    transcription,
    utils
  };
};

// ==================== 导出函数 ====================

/**
 * 导出为 SRT 格式
 */
function exportToSrt(transcription: TranscriptionOutput): string {
  const lines: string[] = [];
  
  transcription.segments.forEach((segment, index) => {
    lines.push(`${index + 1}`);
    lines.push(`${formatSrtTimestamp(segment.start)} --> ${formatSrtTimestamp(segment.end)}`);
    lines.push(segment.text);
    lines.push('');
  });
  
  return lines.join('\n');
}

/**
 * 导出为 VTT 格式
 */
function exportToVtt(transcription: TranscriptionOutput): string {
  const lines: string[] = ['WEBVTT', ''];
  
  transcription.segments.forEach((segment, index) => {
    lines.push(`${index + 1}`);
    lines.push(`${formatVttTimestamp(segment.start)} --> ${formatVttTimestamp(segment.end)}`);
    lines.push(segment.text);
    lines.push('');
  });
  
  return lines.join('\n');
}

