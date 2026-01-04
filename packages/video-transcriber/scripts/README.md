# Video Transcriber - Python CLI 工具

使用 Whisper 本地模型将视频转录为带字符级时间戳的文字。

## 快速开始

### 1. 安装依赖

```bash
# 进入脚本目录
cd scripts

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

### 3. 运行

```bash
# 基本用法
python transcribe_video.py /path/to/video.mp4

# 指定输出文件
python transcribe_video.py /path/to/video.mp4 -o result.json

# 使用最佳模型（需要更多内存和时间）
python transcribe_video.py /path/to/video.mp4 -m large-v3

# 指定中文
python transcribe_video.py /path/to/video.mp4 -l zh

# 查看所有选项
python transcribe_video.py --help
```

## 命令行选项

```
Usage: transcribe_video.py [OPTIONS] VIDEO

Options:
  -o, --output TEXT        输出 JSON 文件路径
  -m, --model [tiny|base|small|medium|large-v3]
                           Whisper 模型 (默认: medium)
  -l, --language TEXT      语言代码 (如 zh, en，默认自动检测)
  -c, --chunk INTEGER      分段时长(分钟) (默认: 30)
  --keep-cache             保留缓存文件
  --force                  强制从头开始（忽略已有进度）
  --no-audio-analysis      禁用音频分析（使用简单等分）
  --device [auto|cuda|cpu] 计算设备 (默认: auto)
  --help                   显示帮助信息
```

## 模型选择

| 模型 | 大小 | VRAM | 速度 | 质量 |
|------|------|------|------|------|
| tiny | 39M | ~1GB | 32x | ⭐ |
| base | 74M | ~1GB | 16x | ⭐⭐ |
| small | 244M | ~2GB | 6x | ⭐⭐⭐ |
| **medium** | 769M | ~5GB | 2x | ⭐⭐⭐⭐ |
| large-v3 | 1.5G | ~10GB | 1x | ⭐⭐⭐⭐⭐ |

推荐：
- **一般场景**：使用 `medium` 模型
- **快速测试**：使用 `small` 模型
- **最高质量**：使用 `large-v3` 模型

## 断点续传

处理超长视频时，可以随时中断：

1. 按 `Ctrl+C` 优雅退出
2. 再次运行相同命令自动继续

```bash
# 处理 3 小时视频
python transcribe_video.py long_lecture.mp4

# 中途中断...

# 继续处理
python transcribe_video.py long_lecture.mp4
# 输出: 🔄 发现已有进度: 3/6 已完成
```

## 输出格式

输出 JSON 包含：

```json
{
  "metadata": { ... },
  "text": "完整文本...",
  "segments": [
    {
      "id": 0,
      "start": 0.0,
      "end": 3.5,
      "text": "大家好欢迎",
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
    ...
  ]
}
```

## 常见问题

### Q: GPU 加速怎么启用？

安装 CUDA 版本的 PyTorch：

```bash
pip install torch --index-url https://download.pytorch.org/whl/cu118
```

### Q: 首次运行下载模型很慢？

模型托管在 Hugging Face，可以使用镜像：

```bash
export HF_ENDPOINT=https://hf-mirror.com
python transcribe_video.py video.mp4
```

### Q: 内存不够怎么办？

使用更小的模型：

```bash
python transcribe_video.py video.mp4 -m small
```

