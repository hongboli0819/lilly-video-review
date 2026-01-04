"""
音频分析模块

通过音频能量变化检测音节边界，用于精确的字级别时间戳
"""

import numpy as np
from scipy import signal
from typing import List, Optional, Tuple
import warnings

# 忽略 librosa 的一些警告
warnings.filterwarnings('ignore', category=FutureWarning)


def load_audio_segment(
    audio_path: str,
    start_time: float,
    end_time: float,
    sr: int = 16000
) -> Tuple[np.ndarray, int]:
    """
    加载指定时间段的音频
    
    Args:
        audio_path: 音频文件路径
        start_time: 开始时间（秒）
        end_time: 结束时间（秒）
        sr: 采样率
    
    Returns:
        (音频数据, 采样率)
    """
    try:
        import librosa
        
        # 加载指定时间段
        y, sr_loaded = librosa.load(
            audio_path,
            sr=sr,
            offset=start_time,
            duration=end_time - start_time
        )
        
        return y, sr_loaded
    except Exception as e:
        print(f"[audio_analyzer] 加载音频失败: {e}")
        return np.array([]), sr


def compute_energy(
    audio: np.ndarray,
    sr: int,
    frame_length_ms: float = 25,
    hop_length_ms: float = 10
) -> Tuple[np.ndarray, float]:
    """
    计算音频的短时能量
    
    Args:
        audio: 音频数据
        sr: 采样率
        frame_length_ms: 帧长（毫秒）
        hop_length_ms: 帧移（毫秒）
    
    Returns:
        (能量数组, 每帧对应的时间步长)
    """
    frame_length = int(frame_length_ms * sr / 1000)
    hop_length = int(hop_length_ms * sr / 1000)
    
    # 计算帧数
    num_frames = 1 + (len(audio) - frame_length) // hop_length
    
    if num_frames <= 0:
        return np.array([]), hop_length_ms / 1000
    
    # 计算每帧能量
    energy = np.zeros(num_frames)
    for i in range(num_frames):
        start = i * hop_length
        end = start + frame_length
        frame = audio[start:end]
        energy[i] = np.sum(frame ** 2)
    
    # 归一化
    if np.max(energy) > 0:
        energy = energy / np.max(energy)
    
    time_step = hop_length / sr
    
    return energy, time_step


def smooth_energy(
    energy: np.ndarray,
    window_size: int = 11
) -> np.ndarray:
    """
    平滑能量曲线
    
    Args:
        energy: 原始能量数组
        window_size: 平滑窗口大小（奇数）
    
    Returns:
        平滑后的能量数组
    """
    if len(energy) < window_size:
        return energy
    
    # Savitzky-Golay 滤波器
    try:
        smoothed = signal.savgol_filter(energy, window_size, 3)
        return smoothed
    except:
        # 如果失败，使用简单移动平均
        kernel = np.ones(window_size) / window_size
        return np.convolve(energy, kernel, mode='same')


def detect_syllable_boundaries(
    audio: np.ndarray,
    sr: int,
    num_syllables: int,
    min_distance_ms: float = 50
) -> Optional[List[float]]:
    """
    通过音频能量变化检测音节边界
    
    原理：每个汉字发音之间通常有微小的能量下降
    
    Args:
        audio: 音频数据
        sr: 采样率
        num_syllables: 预期的音节数量
        min_distance_ms: 边界之间的最小距离（毫秒）
    
    Returns:
        边界时间点列表（秒），如果检测失败返回 None
    """
    if len(audio) == 0 or num_syllables <= 1:
        return None
    
    # 计算能量
    energy, time_step = compute_energy(audio, sr)
    
    if len(energy) < 10:
        return None
    
    # 平滑处理
    energy_smooth = smooth_energy(energy)
    
    # 计算最小距离（帧数）
    min_distance_frames = int(min_distance_ms / (time_step * 1000))
    min_distance_frames = max(min_distance_frames, 3)
    
    # 找到能量低谷点（音节边界）
    # 使用 scipy 的峰值检测（反转找低谷）
    valleys, properties = signal.find_peaks(
        -energy_smooth,
        distance=min_distance_frames,
        prominence=0.05  # 最小突出度
    )
    
    if len(valleys) == 0:
        return None
    
    # 需要 (num_syllables - 1) 个边界
    num_boundaries_needed = num_syllables - 1
    
    if len(valleys) < num_boundaries_needed:
        return None
    
    # 按能量差排序，选择最明显的边界
    valley_depths = energy_smooth[valleys]
    
    # 选择能量最低的 N 个边界
    sorted_indices = np.argsort(valley_depths)[:num_boundaries_needed]
    top_valleys = np.sort(valleys[sorted_indices])
    
    # 转换为时间
    boundaries = [v * time_step for v in top_valleys]
    
    return boundaries


def create_char_timestamps_from_boundaries(
    chars: List[str],
    start_time: float,
    end_time: float,
    boundaries: List[float]
) -> List[dict]:
    """
    根据边界创建字符时间戳
    
    Args:
        chars: 字符列表
        start_time: 开始时间（秒）
        end_time: 结束时间（秒）
        boundaries: 边界时间点（相对于 start_time）
    
    Returns:
        字符时间戳列表
    """
    result = []
    
    # 添加开始和结束边界
    all_boundaries = [0.0] + boundaries + [end_time - start_time]
    
    for i, char in enumerate(chars):
        if i < len(all_boundaries) - 1:
            char_start = start_time + all_boundaries[i]
            char_end = start_time + all_boundaries[i + 1]
        else:
            # 边界不够时，使用剩余时间
            char_start = start_time + all_boundaries[-2] if len(all_boundaries) > 1 else start_time
            char_end = end_time
        
        result.append({
            "char": char,
            "start": round(char_start, 3),
            "end": round(char_end, 3)
        })
    
    return result


def analyze_audio_for_char_boundaries(
    audio_path: str,
    word_text: str,
    start_time: float,
    end_time: float,
    sr: int = 16000
) -> Optional[List[dict]]:
    """
    分析音频，为一个词生成字符级时间戳
    
    Args:
        audio_path: 音频文件路径
        word_text: 词文本
        start_time: 开始时间（秒）
        end_time: 结束时间（秒）
        sr: 采样率
    
    Returns:
        字符时间戳列表，失败时返回 None
    """
    chars = list(word_text)
    
    if len(chars) <= 1:
        return None
    
    # 加载音频片段
    audio, sr_loaded = load_audio_segment(audio_path, start_time, end_time, sr)
    
    if len(audio) == 0:
        return None
    
    # 检测音节边界
    boundaries = detect_syllable_boundaries(audio, sr_loaded, len(chars))
    
    if boundaries is None:
        return None
    
    # 创建时间戳
    return create_char_timestamps_from_boundaries(
        chars, start_time, end_time, boundaries
    )


if __name__ == "__main__":
    # 简单测试
    print("音频分析模块已加载")
    print("使用 analyze_audio_for_char_boundaries() 进行字符边界检测")

