#!/usr/bin/env python3
"""
视频转录脚本

使用 faster-whisper 将视频转录为带时间戳的文字

功能：
- 提取视频音频
- 使用 Whisper 进行语音识别
- 智能拆分字符级时间戳
- 分段处理 + 断点续传（支持超长视频）
- 输出标准 JSON 格式

用法：
    python transcribe_video.py <video_file> [options]

示例：
    python transcribe_video.py lecture.mp4
    python transcribe_video.py lecture.mp4 -o result.json -m large-v3 -l zh
"""

import os
import sys
import json
import time
import signal
import subprocess
from datetime import datetime
from typing import Optional, Dict, List, Any
from pathlib import Path

import click
from tqdm import tqdm

# 添加当前目录到路径
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from progress_manager import ProgressManager, ProgressData
from char_splitter import process_segment_words, flatten_characters


# ==================== 全局变量 ====================

# 用于优雅退出
interrupted = False


def signal_handler(signum, frame):
    """处理中断信号"""
    global interrupted
    interrupted = True
    print("\n\n⚠️  检测到中断信号，正在保存进度...")


# 注册信号处理
signal.signal(signal.SIGINT, signal_handler)
signal.signal(signal.SIGTERM, signal_handler)


# ==================== 工具函数 ====================

def format_duration(seconds: float) -> str:
    """格式化时长为 HH:MM:SS"""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    
    if hours > 0:
        return f"{hours:02d}:{minutes:02d}:{secs:02d}"
    return f"{minutes:02d}:{secs:02d}"


def get_video_duration(video_path: str) -> float:
    """
    获取视频时长
    
    Args:
        video_path: 视频文件路径
    
    Returns:
        时长（秒）
    """
    try:
        result = subprocess.run(
            [
                "ffprobe", "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                video_path
            ],
            capture_output=True,
            text=True,
            check=True
        )
        return float(result.stdout.strip())
    except Exception as e:
        print(f"❌ 获取视频时长失败: {e}")
        sys.exit(1)


def extract_audio(video_path: str, audio_path: str) -> bool:
    """
    从视频中提取音频
    
    Args:
        video_path: 视频文件路径
        audio_path: 输出音频路径
    
    Returns:
        是否成功
    """
    try:
        print("📀 正在提取音频...")
        
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-i", video_path,
                "-vn",  # 不要视频
                "-acodec", "libmp3lame",
                "-ar", "16000",  # 16kHz 采样率
                "-ac", "1",  # 单声道
                "-q:a", "2",  # 质量
                audio_path
            ],
            capture_output=True,
            check=True
        )
        
        print(f"✅ 音频已提取: {audio_path}")
        return True
    except subprocess.CalledProcessError as e:
        print(f"❌ 提取音频失败: {e.stderr.decode()}")
        return False
    except Exception as e:
        print(f"❌ 提取音频失败: {e}")
        return False


def extract_audio_segment(
    audio_path: str,
    output_path: str,
    start_seconds: float,
    duration_seconds: float
) -> bool:
    """
    提取音频片段
    
    Args:
        audio_path: 源音频路径
        output_path: 输出路径
        start_seconds: 开始时间（秒）
        duration_seconds: 时长（秒）
    
    Returns:
        是否成功
    """
    try:
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-ss", str(start_seconds),
                "-t", str(duration_seconds),
                "-i", audio_path,
                "-acodec", "copy",
                output_path
            ],
            capture_output=True,
            check=True
        )
        return True
    except Exception:
        return False


def load_whisper_model(model_name: str, device: str = "auto"):
    """
    加载 Whisper 模型
    
    Args:
        model_name: 模型名称
        device: 设备 ("auto", "cuda", "cpu")
    
    Returns:
        WhisperModel 实例
    """
    from faster_whisper import WhisperModel
    
    print(f"🤖 正在加载 Whisper 模型: {model_name}")
    print("   (首次运行会自动下载模型，请耐心等待)")
    
    # 自动选择设备
    if device == "auto":
        try:
            import torch
            device = "cuda" if torch.cuda.is_available() else "cpu"
        except ImportError:
            device = "cpu"
    
    compute_type = "float16" if device == "cuda" else "int8"
    
    model = WhisperModel(
        model_name,
        device=device,
        compute_type=compute_type
    )
    
    print(f"✅ 模型已加载 (设备: {device}, 精度: {compute_type})")
    
    return model


def transcribe_audio_segment(
    model,
    audio_path: str,
    language: Optional[str] = None,
    time_offset: float = 0.0
) -> Dict[str, Any]:
    """
    转录音频片段
    
    Args:
        model: Whisper 模型
        audio_path: 音频路径
        language: 语言代码
        time_offset: 时间偏移量（秒）
    
    Returns:
        转录结果
    """
    # 转录
    segments, info = model.transcribe(
        audio_path,
        language=language,
        word_timestamps=True,
        vad_filter=True,  # 语音活动检测
    )
    
    # 处理结果
    result_segments = []
    all_text = []
    
    for segment in segments:
        # 调整时间偏移
        adjusted_start = segment.start + time_offset
        adjusted_end = segment.end + time_offset
        
        # 处理词
        words = []
        if segment.words:
            for word in segment.words:
                words.append({
                    "word": word.word.strip(),
                    "start": word.start + time_offset,
                    "end": word.end + time_offset
                })
        
        result_segments.append({
            "id": len(result_segments),
            "start": adjusted_start,
            "end": adjusted_end,
            "text": segment.text.strip(),
            "words": words
        })
        
        all_text.append(segment.text.strip())
    
    return {
        "text": " ".join(all_text),
        "language": info.language,
        "segments": result_segments
    }


def process_chunk(
    model,
    progress_manager: ProgressManager,
    progress: ProgressData,
    chunk: Dict,
    audio_path: str,
    language: Optional[str],
    use_audio_analysis: bool
) -> bool:
    """
    处理单个分段
    
    Args:
        model: Whisper 模型
        progress_manager: 进度管理器
        progress: 进度数据
        chunk: 分段信息
        audio_path: 音频文件路径
        language: 语言代码
        use_audio_analysis: 是否使用音频分析
    
    Returns:
        是否成功
    """
    global interrupted
    
    chunk_index = chunk["index"]
    start_seconds = chunk["start_seconds"]
    end_seconds = chunk["end_seconds"]
    duration = end_seconds - start_seconds
    
    # 更新状态为处理中
    progress_manager.update_chunk_status(progress, chunk_index, "processing")
    
    try:
        # 提取音频片段
        temp_audio = os.path.join(
            progress_manager.cache_dir,
            f"temp_chunk_{chunk_index}.mp3"
        )
        
        if not extract_audio_segment(audio_path, temp_audio, start_seconds, duration):
            raise Exception("提取音频片段失败")
        
        # 检查中断
        if interrupted:
            return False
        
        # 转录
        result = transcribe_audio_segment(
            model, temp_audio, language, start_seconds
        )
        
        # 检查中断
        if interrupted:
            return False
        
        # 字符级拆分
        for segment in result["segments"]:
            if segment.get("words"):
                segment["words"] = process_segment_words(
                    segment["words"],
                    audio_path=audio_path,
                    use_audio_analysis=use_audio_analysis
                )
        
        # 保存结果
        result_path = progress_manager.save_chunk_result(chunk_index, result)
        
        # 更新状态
        progress_manager.update_chunk_status(
            progress, chunk_index, "done", result_path
        )
        
        # 清理临时文件
        if os.path.exists(temp_audio):
            os.remove(temp_audio)
        
        return True
        
    except Exception as e:
        progress_manager.update_chunk_status(
            progress, chunk_index, "failed", error=str(e)
        )
        return False


def merge_results(
    chunk_results: List[Dict],
    metadata: Dict
) -> Dict:
    """
    合并所有分段结果
    
    Args:
        chunk_results: 分段结果列表
        metadata: 元数据
    
    Returns:
        合并后的完整结果
    """
    all_segments = []
    all_text = []
    detected_language = "unknown"
    
    segment_id = 0
    
    for result in chunk_results:
        if result.get("language"):
            detected_language = result["language"]
        
        all_text.append(result.get("text", ""))
        
        for segment in result.get("segments", []):
            segment["id"] = segment_id
            all_segments.append(segment)
            segment_id += 1
    
    # 提取所有字符
    all_characters = flatten_characters(all_segments)
    
    # 统计
    total_chars = sum(len(seg.get("text", "")) for seg in all_segments)
    
    return {
        "metadata": {
            **metadata,
            "language": detected_language,
            "totalCharacters": total_chars,
            "totalSegments": len(all_segments)
        },
        "text": " ".join(all_text),
        "segments": all_segments,
        "characters": all_characters
    }


# ==================== 主函数 ====================

@click.command()
@click.argument('video', type=click.Path(exists=True))
@click.option('-o', '--output', default=None, help='输出 JSON 文件路径')
@click.option('-m', '--model', default='medium', 
              type=click.Choice(['tiny', 'base', 'small', 'medium', 'large-v3']),
              help='Whisper 模型 (默认: medium)')
@click.option('-l', '--language', default=None, help='语言代码 (如 zh, en，默认自动检测)')
@click.option('-c', '--chunk', default=30, type=int, help='分段时长(分钟) (默认: 30)')
@click.option('--keep-cache', is_flag=True, help='保留缓存文件')
@click.option('--force', is_flag=True, help='强制从头开始（忽略已有进度）')
@click.option('--no-audio-analysis', is_flag=True, help='禁用音频分析（使用简单等分）')
@click.option('--device', default='auto', type=click.Choice(['auto', 'cuda', 'cpu']),
              help='计算设备 (默认: auto)')
def main(
    video: str,
    output: Optional[str],
    model: str,
    language: Optional[str],
    chunk: int,
    keep_cache: bool,
    force: bool,
    no_audio_analysis: bool,
    device: str
):
    """
    视频转录工具 - 将视频转换为带字符级时间戳的文字
    
    \b
    示例：
        python transcribe_video.py lecture.mp4
        python transcribe_video.py lecture.mp4 -o result.json -m large-v3 -l zh
    """
    global interrupted
    
    start_time = time.time()
    
    # 确定输出路径
    if output is None:
        video_name = os.path.splitext(os.path.basename(video))[0]
        output = os.path.join(os.path.dirname(video), f"{video_name}_transcription.json")
    
    print("═" * 70)
    print("🎬 Video Transcriber v1.0")
    print("═" * 70)
    print()
    
    # 获取视频信息
    print(f"📁 视频: {video}")
    duration = get_video_duration(video)
    print(f"⏱️  时长: {format_duration(duration)} ({duration:.1f} 秒)")
    print(f"🧩 分段: {chunk} 分钟/段")
    print(f"🤖 模型: {model}")
    print(f"🌐 语言: {language or '自动检测'}")
    print(f"📝 输出: {output}")
    print()
    
    # 初始化进度管理器
    progress_manager = ProgressManager(video)
    
    # 检查已有进度
    progress = None
    if not force and progress_manager.has_existing_progress():
        existing_progress = progress_manager.load_progress()
        
        if existing_progress:
            valid, error = progress_manager.validate_progress(existing_progress)
            
            if valid:
                pending = progress_manager.get_pending_chunks(existing_progress)
                completed = existing_progress.statistics["completed_chunks"]
                total = existing_progress.statistics["total_chunks"]
                
                print(f"🔄 发现已有进度: {completed}/{total} 已完成")
                print(f"   剩余: {len(pending)} 个分段待处理")
                print()
                
                progress = existing_progress
            else:
                print(f"⚠️  已有进度无效: {error}")
                print("   将从头开始处理")
                print()
    
    # 创建新进度
    if progress is None:
        config = {
            "model": model,
            "language": language,
            "chunkMinutes": chunk,
            "enableCharTimestamps": not no_audio_analysis
        }
        
        progress = progress_manager.create_new_progress(config, duration, chunk)
        progress_manager.save_progress(progress)
        
        total_chunks = progress.statistics["total_chunks"]
        print(f"📊 创建转录计划: {total_chunks} 个分段")
        print()
    
    # 提取音频
    audio_path = progress.audio["path"]
    if not progress.audio["extracted"]:
        if not extract_audio(video, audio_path):
            print("❌ 音频提取失败")
            sys.exit(1)
        
        progress.audio["extracted"] = True
        progress_manager.save_progress(progress)
    else:
        print(f"✅ 使用已提取的音频: {audio_path}")
    
    print()
    print("─" * 70)
    print()
    
    # 加载模型
    whisper_model = load_whisper_model(model, device)
    print()
    
    # 处理分段
    pending_chunks = progress_manager.get_pending_chunks(progress)
    total_chunks = progress.statistics["total_chunks"]
    completed_before = progress.statistics["completed_chunks"]
    
    if len(pending_chunks) == 0:
        print("✅ 所有分段已处理完成")
    else:
        print(f"📝 开始处理 {len(pending_chunks)} 个分段...")
        print()
        
        # 创建进度条
        pbar = tqdm(
            pending_chunks,
            desc="转录进度",
            unit="段",
            ncols=80
        )
        
        for chunk_info in pbar:
            if interrupted:
                break
            
            chunk_index = chunk_info["index"]
            start = chunk_info["start_seconds"]
            end = chunk_info["end_seconds"]
            
            pbar.set_description(
                f"[{chunk_index + 1}/{total_chunks}] "
                f"{format_duration(start)} - {format_duration(end)}"
            )
            
            success = process_chunk(
                whisper_model,
                progress_manager,
                progress,
                chunk_info,
                audio_path,
                language,
                not no_audio_analysis
            )
            
            if not success and not interrupted:
                print(f"\n⚠️  分段 {chunk_index} 处理失败，继续下一个...")
        
        pbar.close()
    
    # 检查是否被中断
    if interrupted:
        print()
        print("⚠️  处理已中断，进度已保存")
        print(f"   再次运行相同命令即可继续")
        sys.exit(0)
    
    print()
    print("─" * 70)
    print()
    
    # 合并结果
    print("📦 正在合并结果...")
    
    chunk_results = progress_manager.load_all_chunk_results(progress)
    
    if len(chunk_results) == 0:
        print("❌ 没有成功处理的分段")
        sys.exit(1)
    
    # 构建元数据
    processing_time = time.time() - start_time
    metadata = {
        "videoFile": os.path.basename(video),
        "durationSeconds": duration,
        "durationFormatted": format_duration(duration),
        "model": model,
        "processedAt": datetime.now().isoformat(),
        "processingTimeSeconds": round(processing_time, 1),
        "totalChunks": total_chunks
    }
    
    final_result = merge_results(chunk_results, metadata)
    
    # 保存结果
    with open(output, 'w', encoding='utf-8') as f:
        json.dump(final_result, f, ensure_ascii=False, indent=2)
    
    print(f"✅ 结果已保存: {output}")
    
    # 清理缓存
    if not keep_cache:
        progress_manager.cleanup_cache()
    
    # 统计信息
    print()
    print("═" * 70)
    print("📊 处理完成统计")
    print("═" * 70)
    print(f"   总时长: {format_duration(duration)}")
    print(f"   处理时间: {format_duration(processing_time)}")
    print(f"   分段数: {total_chunks}")
    print(f"   段落数: {final_result['metadata']['totalSegments']}")
    print(f"   总字符: {final_result['metadata']['totalCharacters']}")
    print(f"   语言: {final_result['metadata']['language']}")
    print("═" * 70)
    print()
    print("🎉 转录完成!")


if __name__ == "__main__":
    main()

