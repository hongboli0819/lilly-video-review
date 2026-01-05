/**
 * 批量上传所有视频到 Supabase Storage
 * 
 * 功能：
 * 1. 扫描 compressed 目录下的所有视频
 * 2. 检查文件大小（必须小于 50MB）
 * 3. 上传到 Supabase Storage
 * 4. 输出公开 URL 映射
 * 
 * 使用方法：npx tsx scripts/upload-all-videos.ts
 */

import { createClient } from "@supabase/supabase-js";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

// ESM 兼容的 __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supabase 配置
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
const COMPRESSED_DIR = path.resolve(__dirname, "../public/compressed");
const MAX_SIZE_MB = 50;

interface VideoFile {
  localPath: string;
  uploadName: string;
  sizeMB: number;
}

// 递归扫描目录获取所有视频文件
function scanVideos(dir: string, baseDir: string = dir): VideoFile[] {
  const videos: VideoFile[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    
    if (entry.isDirectory()) {
      videos.push(...scanVideos(fullPath, baseDir));
    } else if (entry.isFile() && /\.(mp4|mov|webm)$/i.test(entry.name)) {
      const stats = fs.statSync(fullPath);
      const sizeMB = stats.size / (1024 * 1024);
      const relativePath = path.relative(baseDir, fullPath);
      // 使用相对路径作为上传名称，用 / 分隔
      const uploadName = relativePath.replace(/\\/g, "/");
      
      videos.push({
        localPath: fullPath,
        uploadName,
        sizeMB
      });
    }
  }

  return videos;
}

async function main() {
  console.log("🎬 批量上传视频到 Supabase Storage\n");

  // 1. 检查 compressed 目录是否存在
  if (!fs.existsSync(COMPRESSED_DIR)) {
    console.error(`❌ 压缩目录不存在: ${COMPRESSED_DIR}`);
    process.exit(1);
  }

  // 2. 扫描所有视频文件
  console.log(`📁 扫描目录: ${COMPRESSED_DIR}\n`);
  const videos = scanVideos(COMPRESSED_DIR);

  if (videos.length === 0) {
    console.log("⚠️ 未找到任何视频文件");
    process.exit(0);
  }

  console.log(`📊 找到 ${videos.length} 个视频文件:\n`);
  
  // 检查文件大小
  let hasOversized = false;
  for (const video of videos) {
    const status = video.sizeMB > MAX_SIZE_MB ? "❌ 超过限制" : "✅";
    console.log(`   ${status} ${video.uploadName} (${video.sizeMB.toFixed(2)} MB)`);
    if (video.sizeMB > MAX_SIZE_MB) {
      hasOversized = true;
    }
  }
  console.log("");

  if (hasOversized) {
    console.error(`❌ 有文件超过 ${MAX_SIZE_MB}MB 限制，请先压缩`);
    process.exit(1);
  }

  // 3. 检查/创建 bucket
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

  // 4. 上传所有视频
  console.log("📤 开始上传视频...\n");
  
  const urlMapping: Record<string, string> = {};
  
  for (const video of videos) {
    console.log(`   上传: ${video.uploadName}...`);
    
    const videoBuffer = fs.readFileSync(video.localPath);
    const contentType = video.uploadName.endsWith(".mov") 
      ? "video/quicktime" 
      : "video/mp4";

    // 为礼来子目录的文件添加 lilly/ 前缀
    const storagePath = video.uploadName.startsWith("礼来/") 
      ? `lilly/${video.uploadName.replace("礼来/", "")}`
      : video.uploadName;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, videoBuffer, {
        contentType,
        upsert: true
      });

    if (uploadError) {
      console.error(`   ❌ 上传失败: ${uploadError.message}`);
      continue;
    }

    // 获取公开 URL
    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(storagePath);

    const publicUrl = publicUrlData.publicUrl;
    urlMapping[video.uploadName] = publicUrl;
    
    console.log(`   ✅ 完成`);
  }

  console.log("\n🔗 视频 URL 映射:\n");
  console.log("```typescript");
  console.log("// 视频 URL 配置");
  console.log("export const VIDEO_URLS = {");
  for (const [name, url] of Object.entries(urlMapping)) {
    const key = name
      .replace(/\//g, "_")
      .replace(/\./g, "_")
      .replace(/[^a-zA-Z0-9_]/g, "");
    console.log(`  ${key}: "${url}",`);
  }
  console.log("};");
  console.log("```\n");

  console.log("🎉 全部上传完成！");
}

main().catch(console.error);

