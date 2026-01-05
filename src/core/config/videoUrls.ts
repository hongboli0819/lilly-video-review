/**
 * 视频 URL 配置 - Supabase Storage
 * 
 * 所有视频都存储在 Supabase Storage 的 videos bucket 中
 */

const SUPABASE_STORAGE_BASE = "https://qqlwechtvktkhuheoeja.supabase.co/storage/v1/object/public/videos";

export const VIDEO_URLS = {
  // 入口视频（登录页）
  ENTRY_VIDEO: `${SUPABASE_STORAGE_BASE}/lilly-entry-video.mp4`,
  
  // 素材库主视频（25分钟讲座）
  LECTURE_VIDEO: `${SUPABASE_STORAGE_BASE}/88bc2e4f.mp4`,
  
  // 原版视频（16:9 横屏）
  LILLY_ORIGINAL: `${SUPABASE_STORAGE_BASE}/lilly-original.mp4`,
  
  // 延展版视频（9:16 竖屏）
  LILLY_EXTENDED: `${SUPABASE_STORAGE_BASE}/lilly-extended.mp4`,
  
  // 备用入口视频
  ENTRY_VIDEO_RAW: `${SUPABASE_STORAGE_BASE}/303dd27c3215b9b9404a1fd802cbd0eb_raw.mp4`,
};

export default VIDEO_URLS;

