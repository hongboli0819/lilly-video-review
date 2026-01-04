# Video Transcriber 集成文档

视频转录模块 - 提取视频音频并转换为带字符级时间戳的文字

## 功能概述

- 🎬 支持任意长度视频（3-4小时以上）
- 📝 字符级时间戳（中文每个字都有独立时间戳）
- 🔄 分段处理 + 断点续传
- 🆓 完全免费（使用开源 Whisper 模型）
- 💻 纯本地运行，无需任何账号

## 目录结构

```
packages/video-transcriber/
├── scripts/                      # Python CLI 工具
│   ├── transcribe_video.py       # 主脚本
│   ├── audio_analyzer.py         # 音频能量分析
│   ├── char_splitter.py          # 字级拆分逻辑
│   ├── progress_manager.py       # 断点续传
│   └── requirements.txt          # Python 依赖
│
├── src/
│   └── core/                     # L-Core（TypeScript）
│       ├── index.ts              # 入口
│       ├── pipelines/            # 主要功能
│       ├── steps/                # 工具函数
│       └── types/                # 类型定义
│
├── package.json
├── tsconfig.json
└── INTEGRATION.md
```

## 安装和使用

### 1. 安装 Python 依赖

```bash
cd packages/video-transcriber/scripts

# 创建虚拟环境（推荐）
python -m venv venv
source venv/bin/activate  # macOS/Linux
# 或 venv\Scripts\activate  # Windows

# 安装依赖
pip install -r requirements.txt
```

### 2. 安装 FFmpeg

```bash
# macOS
brew install ffmpeg

# Ubuntu/Debian
sudo apt install ffmpeg

# Windows
# 下载安装：https://ffmpeg.org/download.html
```

### 3. 运行转录

```bash
# 基本用法
python transcribe_video.py 视频文件.mp4

# 指定输出和模型
python transcribe_video.py 视频文件.mp4 -o result.json -m large-v3

# 中文视频
python transcribe_video.py 视频文件.mp4 -l zh

# 查看帮助
python transcribe_video.py --help
```

### 命令行选项

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `-o, --output` | 输出 JSON 路径 | `{视频名}_transcription.json` |
| `-m, --model` | Whisper 模型 | `medium` |
| `-l, --language` | 语言代码 | 自动检测 |
| `-c, --chunk` | 分段时长(分钟) | `30` |
| `--keep-cache` | 保留缓存文件 | 否 |
| `--force` | 强制从头开始 | 否 |
| `--device` | 计算设备 | `auto` |

### 可用模型

| 模型 | 大小 | 速度 | 质量 | 推荐场景 |
|------|------|------|------|---------|
| `tiny` | 39M | 最快 | 一般 | 快速测试 |
| `base` | 74M | 快 | 较好 | 简单内容 |
| `small` | 244M | 中 | 好 | 一般场景 |
| `medium` | 769M | 较慢 | 很好 | **推荐** |
| `large-v3` | 1.5G | 慢 | 最佳 | 高质量需求 |

## 输出格式

```json
{
  "metadata": {
    "videoFile": "lecture.mp4",
    "durationSeconds": 10800,
    "durationFormatted": "03:00:00",
    "language": "zh",
    "model": "medium",
    "processedAt": "2024-01-15T10:00:00Z",
    "processingTimeSeconds": 2700,
    "totalChunks": 6,
    "totalCharacters": 45678,
    "totalSegments": 1234
  },
  
  "text": "完整的转录文本...",
  
  "segments": [
    {
      "id": 0,
      "start": 0.0,
      "end": 3.5,
      "text": "大家好欢迎来到今天的课程",
      "words": [
        {
          "word": "大家好",
          "start": 0.0,
          "end": 0.6,
          "characters": [
            { "char": "大", "start": 0.0, "end": 0.2 },
            { "char": "家", "start": 0.2, "end": 0.4 },
            { "char": "好", "start": 0.4, "end": 0.6 }
          ]
        }
      ]
    }
  ],
  
  "characters": [
    { "char": "大", "start": 0.0, "end": 0.2 },
    { "char": "家", "start": 0.2, "end": 0.4 },
    { "char": "好", "start": 0.4, "end": 0.6 }
  ]
}
```

## 作为函数模块集成（L-Core）

### 安装

```bash
npm install @lilly/video-transcriber
```

### 使用示例

```typescript
import { 
  parseTranscriptionPipeline,
  getSubtitleAtTime,
  searchText,
  formatDuration
} from "@lilly/video-transcriber";

// 1. 加载转录结果
const { transcription, utils } = await parseTranscriptionPipeline({
  source: { type: 'url', url: '/transcription.json' }
});

// 2. 根据时间获取字幕
const subtitle = utils.getSubtitleAt(10.5);
console.log(subtitle.segment?.text);  // 当前段落
console.log(subtitle.character?.char); // 当前字符

// 3. 搜索文本
const results = utils.search("关键词");
console.log(results.totalMatches);

// 4. 获取高亮索引（卡拉OK效果）
const highlightIndex = utils.getHighlightIndex(10.5);

// 5. 导出为 SRT 字幕
const srtContent = utils.exportToSrt();

// 6. 导出为 VTT 字幕
const vttContent = utils.exportToVtt();
```

### 类型定义

```typescript
// 转录结果
interface TranscriptionOutput {
  metadata: TranscriptionMetadata;
  text: string;
  segments: SegmentTimestamp[];
  characters: CharacterTimestamp[];
}

// 字符时间戳
interface CharacterTimestamp {
  char: string;
  start: number;  // 秒
  end: number;    // 秒
}

// 段落时间戳
interface SegmentTimestamp {
  id: number;
  start: number;
  end: number;
  text: string;
  words?: WordTimestamp[];
}
```

## 断点续传

处理超长视频时，如果中途中断：

1. 按 `Ctrl+C` 优雅退出
2. 进度自动保存到 `.transcribe_cache/progress.json`
3. 再次运行相同命令自动继续

```bash
# 第一次运行（中途中断）
python transcribe_video.py long_video.mp4
# 输出: ⚠️ 处理已中断，进度已保存

# 继续处理
python transcribe_video.py long_video.mp4
# 输出: 🔄 发现已有进度: 3/6 已完成
```

强制从头开始：
```bash
python transcribe_video.py long_video.mp4 --force
```

## 字符级时间戳精度

采用组合策略：

1. **音频能量分析**（优先）：检测音节边界，精度 ±30-60ms
2. **发音权重分析**（备选）：基于拼音音节结构，精度 ±50-80ms
3. **简单等分**（兜底）：均匀分配，精度 ±80-150ms

## 常见问题

### Q: 首次运行很慢？

A: 首次运行会下载 Whisper 模型（约 300MB-1.5GB），下载后会缓存到本地。

### Q: 如何使用 GPU 加速？

A: 安装 CUDA 版本的 PyTorch 后自动启用：
```bash
pip install torch --index-url https://download.pytorch.org/whl/cu118
```

### Q: 纯 CPU 处理 3 小时视频需要多久？

A: 使用 `medium` 模型约需 3-6 小时，使用 `small` 模型约需 1-2 小时。

### Q: 如何提高准确率？

A: 使用 `large-v3` 模型，或手动指定语言 `-l zh`。

## 技术规范

本模块遵循 L-Project 规范：

- ✅ 纯函数形式 `CoreFn<I, O>`
- ✅ L-Core 内部使用相对路径导入
- ✅ 类型完整导出
- ✅ 支持作为独立子项目运行
- ✅ 支持被父项目集成调用

