/**
 * 加载转录结果
 * 
 * 从 JSON 文件加载转录结果，供前端使用
 */

import type { CoreContext } from "../types/context";
import type { 
  LoadTranscriptionInput, 
  TranscriptionOutput 
} from "../types/io";

/**
 * 加载转录结果 JSON 文件
 * 
 * @param input - 包含 JSON 文件路径
 * @param ctx - CoreContext（需要 fs adapter）
 * @returns 转录结果
 */
export async function loadTranscription(
  input: LoadTranscriptionInput,
  ctx?: CoreContext
): Promise<TranscriptionOutput> {
  const logger = ctx?.adapters?.logger;
  const fs = ctx?.adapters?.fs;

  logger?.info?.("[loadTranscription] Loading:", input.jsonPath);

  if (!fs) {
    throw new Error("FileSystem adapter is required");
  }

  // 检查文件是否存在
  const exists = await fs.exists(input.jsonPath);
  if (!exists) {
    throw new Error(`Transcription file not found: ${input.jsonPath}`);
  }

  // 读取并解析 JSON
  const transcription = await fs.readJson<TranscriptionOutput>(input.jsonPath);

  logger?.info?.(
    "[loadTranscription] Loaded successfully:",
    `${transcription.metadata.totalSegments} segments,`,
    `${transcription.metadata.totalCharacters} characters`
  );

  return transcription;
}

/**
 * 浏览器端加载转录结果（通过 fetch）
 * 
 * @param url - JSON 文件 URL
 * @returns 转录结果
 */
export async function loadTranscriptionFromUrl(
  url: string
): Promise<TranscriptionOutput> {
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch transcription: ${response.status}`);
  }
  
  const transcription = await response.json() as TranscriptionOutput;
  return transcription;
}

/**
 * 从 JSON 字符串解析转录结果
 * 
 * @param jsonString - JSON 字符串
 * @returns 转录结果
 */
export function parseTranscription(jsonString: string): TranscriptionOutput {
  try {
    const transcription = JSON.parse(jsonString) as TranscriptionOutput;
    
    // 基本验证
    if (!transcription.metadata || !transcription.segments) {
      throw new Error("Invalid transcription format");
    }
    
    return transcription;
  } catch (error) {
    throw new Error(`Failed to parse transcription: ${(error as Error).message}`);
  }
}

