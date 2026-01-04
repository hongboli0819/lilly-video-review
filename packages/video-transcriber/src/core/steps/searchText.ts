/**
 * 搜索文本
 * 
 * 在转录结果中搜索关键词，返回匹配位置和时间
 */

import type { 
  TranscriptionOutput,
  SearchTextInput,
  SearchTextOutput,
  SearchResult
} from "../types/io";

/**
 * 在转录结果中搜索文本
 * 
 * @param input - 搜索输入
 * @returns 搜索结果
 */
export function searchText(input: SearchTextInput): SearchTextOutput {
  const { transcription, keyword, caseSensitive = false } = input;
  
  if (!keyword || keyword.trim() === '') {
    return { results: [], totalMatches: 0 };
  }
  
  const results: SearchResult[] = [];
  const searchKeyword = caseSensitive ? keyword : keyword.toLowerCase();
  
  for (const segment of transcription.segments) {
    const segmentText = caseSensitive ? segment.text : segment.text.toLowerCase();
    let searchIndex = 0;
    
    while (true) {
      const matchIndex = segmentText.indexOf(searchKeyword, searchIndex);
      if (matchIndex === -1) break;
      
      // 估算匹配位置对应的时间
      // 使用字符在段落中的位置比例来估算
      const segmentDuration = segment.end - segment.start;
      const charRatio = matchIndex / segment.text.length;
      const estimatedTime = segment.start + (segmentDuration * charRatio);
      
      results.push({
        segment,
        matchIndex,
        timeSeconds: estimatedTime
      });
      
      searchIndex = matchIndex + 1;
    }
  }
  
  return {
    results,
    totalMatches: results.length
  };
}

/**
 * 根据时间跳转到最近的搜索结果
 * 
 * @param results - 搜索结果列表
 * @param currentTime - 当前时间（秒）
 * @param direction - 搜索方向：'next' 下一个，'prev' 上一个
 * @returns 目标搜索结果，如果没有则返回 null
 */
export function findNearestResult(
  results: SearchResult[],
  currentTime: number,
  direction: 'next' | 'prev'
): SearchResult | null {
  if (results.length === 0) return null;
  
  if (direction === 'next') {
    // 找到第一个时间大于当前时间的结果
    for (const result of results) {
      if (result.timeSeconds > currentTime) {
        return result;
      }
    }
    // 没有找到，循环到第一个
    return results[0];
  } else {
    // 找到最后一个时间小于当前时间的结果
    for (let i = results.length - 1; i >= 0; i--) {
      if (results[i].timeSeconds < currentTime) {
        return results[i];
      }
    }
    // 没有找到，循环到最后一个
    return results[results.length - 1];
  }
}

/**
 * 获取包含关键词的所有段落
 * 
 * @param transcription - 转录结果
 * @param keyword - 关键词
 * @param caseSensitive - 是否大小写敏感
 * @returns 包含关键词的段落列表
 */
export function getSegmentsContaining(
  transcription: TranscriptionOutput,
  keyword: string,
  caseSensitive: boolean = false
): typeof transcription.segments {
  if (!keyword || keyword.trim() === '') {
    return [];
  }
  
  const searchKeyword = caseSensitive ? keyword : keyword.toLowerCase();
  
  return transcription.segments.filter(segment => {
    const text = caseSensitive ? segment.text : segment.text.toLowerCase();
    return text.includes(searchKeyword);
  });
}

