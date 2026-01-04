/**
 * 上传入户视频到 Supabase Storage
 * 
 * 功能：
 * 1. 创建 videos bucket（如果不存在）
 * 2. 上传视频文件
 * 3. 获取公开 URL
 * 
 * 使用方法：npm run upload-video
 */

import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

// ESM 兼容的 __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supabase 配置 - 来自基础信息/supabase.md
const SUPABASE_URL = "https://qqlwechtvktkhuheoeja.supabase.co";
const SERVICE_ROLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFxbHdlY2h0dmt0a2h1aGVvZWphIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2NDE1OTY5OCwiZXhwIjoyMDc5NzM1Njk4fQ.gAGpfWJNQMx6G2kbQKiYGBt4wBVGnhmXmErMDOVGf4I";

// 使用 service_role key 创建 admin client
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

const BUCKET_NAME = "videos";
// 礼来视频文件路径
const VIDEO_PATH = path.resolve(__dirname, "../303dd27c3215b9b9404a1fd802cbd0eb_raw.mp4");
const UPLOAD_FILE_NAME = "lilly-entry-video.mp4";

async function main() {
  console.log("🎬 开始上传礼来入户视频到 Supabase Storage...\n");

  // 1. 检查视频文件是否存在
  if (!fs.existsSync(VIDEO_PATH)) {
    console.error(`❌ 视频文件不存在: ${VIDEO_PATH}`);
    process.exit(1);
  }

  const stats = fs.statSync(VIDEO_PATH);
  const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`📁 视频文件: ${VIDEO_PATH}`);
  console.log(`📊 文件大小: ${fileSizeMB} MB\n`);

  // 检查文件大小是否超过 50MB
  if (stats.size > 50 * 1024 * 1024) {
    console.error("❌ 视频文件超过 50MB，请先压缩后再上传");
    console.log("\n💡 压缩命令：");
    console.log("   ffmpeg -i 原视频.mp4 -crf 18 -preset slow -movflags +faststart 压缩后.mp4");
    process.exit(1);
  }

  // 2. 检查/创建 bucket
  console.log(`🪣 检查 bucket: ${BUCKET_NAME}...`);
  
  const { data: buckets, error: listError } = await supabase.storage.listBuckets();
  
  if (listError) {
    console.error("❌ 获取 bucket 列表失败:", listError.message);
    process.exit(1);
  }

  const bucketExists = buckets?.some(b => b.name === BUCKET_NAME);
  
  if (!bucketExists) {
    console.log(`📦 创建新 bucket: ${BUCKET_NAME}...`);
    const { error: createError } = await supabase.storage.createBucket(BUCKET_NAME, {
      public: true,
      allowedMimeTypes: ["video/mp4", "video/webm", "video/quicktime"]
    });

    if (createError) {
      console.error("❌ 创建 bucket 失败:", createError.message);
      process.exit(1);
    }
    console.log("✅ Bucket 创建成功\n");
  } else {
    console.log("✅ Bucket 已存在\n");
  }

  // 3. 读取视频文件
  console.log("📤 开始上传视频...");
  const videoBuffer = fs.readFileSync(VIDEO_PATH);

  // 4. 上传视频
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(UPLOAD_FILE_NAME, videoBuffer, {
      contentType: "video/mp4",
      upsert: true // 如果存在则覆盖
    });

  if (uploadError) {
    console.error("❌ 上传失败:", uploadError.message);
    process.exit(1);
  }

  console.log("✅ 上传成功!\n");

  // 5. 获取公开 URL
  const { data: publicUrlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(UPLOAD_FILE_NAME);

  const publicUrl = publicUrlData.publicUrl;

  console.log("🔗 视频公开 URL:");
  console.log(`   ${publicUrl}\n`);

  console.log("📝 请更新 LandingPage.tsx 中的视频 src 为:");
  console.log(`   src="${publicUrl}"\n`);

  console.log("🎉 完成！");
}

main().catch(console.error);

