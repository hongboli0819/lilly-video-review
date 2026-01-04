/**
 * 根据时间获取字幕
 * 
 * 用于视频播放时同步显示当前字幕
 */

import type { 
  TranscriptionOutput,
  SegmentTimestamp,
  WordTimestamp,
  CharacterTimestamp,
  GetSubtitleAtTimeInput,
  GetSubtitleAtTimeOutput
} from "../types/io";

/**
 * 二分查找：在有序数组中找到包含指定时间的元素
 */
function binarySearchTime<T extends { start: number; end: number }>(
  items: T[],
  time: number
): T | null {
  if (items.length === 0) return null;
  
  let left = 0;
  let right = items.length - 1;
  
  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const item = items[mid];
    
    if (time >= item.start && time < item.end) {
      return item;
    } else if (time < item.start) {
      right = mid - 1;
    } else {
      left = mid + 1;
    }
  }
  
  return null;
}

/**
 * 根据时间获取当前的段落、词、字符
 * 
 * @param input - 包含转录结果和时间点
 * @returns 当前时间点的字幕信息
 */
export function getSubtitleAtTime(
  input: GetSubtitleAtTimeInput
): GetSubtitleAtTimeOutput {
  const { transcription, timeSeconds } = input;
  
  // 查找当前段落
  const segment = binarySearchTime(transcription.segments, timeSeconds);
  
  if (!segment) {
    return { segment: null, word: null, character: null };
  }
  
  // 查找当前词（如果有）
  let word: WordTimestamp | null = null;
  if (segment.words && segment.words.length > 0) {
    word = binarySearchTime(segment.words, timeSeconds);
  }
  
  // 查找当前字符
  let character: CharacterTimestamp | null = null;
  
  // 优先从词中查找字符
  if (word && word.characters && word.characters.length > 0) {
    character = binarySearchTime(word.characters, timeSeconds);
  }
  
  // 如果词中没有，从全局字符列表查找
  if (!character && transcription.characters.length > 0) {
    character = binarySearchTime(transcription.characters, timeSeconds);
  }
  
  return { segment, word, character };
}

/**
 * 获取指定时间范围内的所有段落
 * 
 * @param transcription - 转录结果
 * @param startTime - 开始时间（秒）
 * @param endTime - 结束时间（秒）
 * @returns 时间范围内的段落列表
 */
export function getSegmentsInRange(
  transcription: TranscriptionOutput,
  startTime: number,
  endTime: number
): SegmentTimestamp[] {
  return transcription.segments.filter(
    segment => segment.start < endTime && segment.end > startTime
  );
}

/**
 * 获取指定时间范围内的所有字符
 * 
 * @param transcription - 转录结果
 * @param startTime - 开始时间（秒）
 * @param endTime - 结束时间（秒）
 * @returns 时间范围内的字符列表
 */
export function getCharactersInRange(
  transcription: TranscriptionOutput,
  startTime: number,
  endTime: number
): CharacterTimestamp[] {
  return transcription.characters.filter(
    char => char.start < endTime && char.end > startTime
  );
}

/**
 * 获取当前应该高亮的字符索引
 * 
 * 用于实现卡拉OK效果
 * 
 * @param transcription - 转录结果
 * @param timeSeconds - 当前时间（秒）
 * @returns 应该高亮到的字符索引（从0开始）
 */
export function getHighlightIndex(
  transcription: TranscriptionOutput,
  timeSeconds: number
): number {
  const characters = transcription.characters;
  
  // 找到第一个 start > timeSeconds 的字符
  for (let i = 0; i < characters.length; i++) {
    if (characters[i].start > timeSeconds) {
      return i - 1;
    }
  }
  
  // 如果都小于当前时间，返回最后一个
  if (characters.length > 0 && characters[characters.length - 1].end <= timeSeconds) {
    return characters.length - 1;
  }
  
  return -1;
}

