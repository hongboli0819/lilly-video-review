/**
 * 时间格式化工具函数
 */

/**
 * 将秒数格式化为 HH:MM:SS 格式
 * 
 * @param seconds - 秒数
 * @returns 格式化的时间字符串
 */
export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  
  const pad = (n: number) => n.toString().padStart(2, '0');
  
  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
  }
  return `${pad(minutes)}:${pad(secs)}`;
}

/**
 * 将秒数格式化为 MM:SS.mmm 格式（带毫秒）
 * 
 * @param seconds - 秒数
 * @returns 格式化的时间字符串
 */
export function formatTimestamp(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  
  return `${minutes.toString().padStart(2, '0')}:${secs.toFixed(3).padStart(6, '0')}`;
}

/**
 * 将秒数格式化为 SRT 格式时间戳 (HH:MM:SS,mmm)
 * 
 * @param seconds - 秒数
 * @returns SRT 格式时间字符串
 */
export function formatSrtTimestamp(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.round((seconds % 1) * 1000);
  
  const pad = (n: number, len: number = 2) => n.toString().padStart(len, '0');
  
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${pad(ms, 3)}`;
}

/**
 * 将秒数格式化为 VTT 格式时间戳 (HH:MM:SS.mmm)
 * 
 * @param seconds - 秒数
 * @returns VTT 格式时间字符串
 */
export function formatVttTimestamp(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.round((seconds % 1) * 1000);
  
  const pad = (n: number, len: number = 2) => n.toString().padStart(len, '0');
  
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)}.${pad(ms, 3)}`;
}

/**
 * 解析时间字符串为秒数
 * 
 * 支持格式：
 * - HH:MM:SS
 * - MM:SS
 * - SS
 * - HH:MM:SS.mmm
 * - HH:MM:SS,mmm (SRT 格式)
 * 
 * @param timeString - 时间字符串
 * @returns 秒数
 */
export function parseTimeString(timeString: string): number {
  // 处理 SRT 格式的逗号
  const normalized = timeString.replace(',', '.');
  
  const parts = normalized.split(':');
  
  if (parts.length === 1) {
    // 只有秒
    return parseFloat(parts[0]);
  } else if (parts.length === 2) {
    // MM:SS
    return parseInt(parts[0]) * 60 + parseFloat(parts[1]);
  } else if (parts.length === 3) {
    // HH:MM:SS
    return parseInt(parts[0]) * 3600 + parseInt(parts[1]) * 60 + parseFloat(parts[2]);
  }
  
  throw new Error(`Invalid time format: ${timeString}`);
}

