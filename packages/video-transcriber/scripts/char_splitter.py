"""
字级拆分模块

将 Whisper 输出的词级时间戳拆分为字符级时间戳
"""

from typing import List, Dict, Optional, Any
import re

# 尝试导入 pypinyin（用于发音权重）
try:
    from pypinyin import pinyin, Style
    HAS_PYPINYIN = True
except ImportError:
    HAS_PYPINYIN = False
    print("[char_splitter] 警告: pypinyin 未安装，将使用简单等分法")

# 尝试导入音频分析模块
try:
    from audio_analyzer import analyze_audio_for_char_boundaries
    HAS_AUDIO_ANALYZER = True
except ImportError:
    HAS_AUDIO_ANALYZER = False


def is_chinese_char(char: str) -> bool:
    """检查是否是中文字符"""
    if len(char) != 1:
        return False
    code = ord(char)
    # 基本汉字范围
    return 0x4E00 <= code <= 0x9FFF or 0x3400 <= code <= 0x4DBF


def is_punctuation(char: str) -> bool:
    """检查是否是标点符号"""
    punctuation = set('，。！？、；：""''（）【】《》…—·,.!?;:\'"()[]<>-')
    return char in punctuation


def get_pronunciation_weight(char: str) -> float:
    """
    获取汉字的发音时长权重
    
    基于音节结构分析：
    - 简单韵母（a, e, i, o, u）: 1.0
    - 复合韵母（ai, ao, ou 等）: 1.2
    - 鼻韵母（an, en, ang, eng 等）: 1.3
    - 长音节（iang, uang 等）: 1.4
    
    Args:
        char: 单个汉字
    
    Returns:
        权重值（1.0 - 1.4）
    """
    if not is_chinese_char(char):
        return 1.0
    
    if not HAS_PYPINYIN:
        return 1.0
    
    try:
        py = pinyin(char, style=Style.TONE3)[0][0]
        
        # 提取韵母（去掉声母和声调）
        # 声母列表
        initials = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l',
                   'g', 'k', 'h', 'j', 'q', 'x', 'z', 'c', 's', 'r', 'y', 'w']
        
        vowel_part = py
        for initial in initials:
            if py.startswith(initial):
                vowel_part = py[len(initial):]
                break
        
        # 去掉声调数字
        vowel_part = re.sub(r'[1-5]', '', vowel_part)
        
        # 分析韵母长度
        long_finals = ['iang', 'uang', 'iong', 'ueng']
        nasal_finals = ['ang', 'eng', 'ing', 'ong', 'an', 'en', 'in', 'un', 'ün']
        compound_finals = ['ai', 'ei', 'ao', 'ou', 'ia', 'ie', 'iu', 'ua', 'ue', 'uo', 'üe']
        
        if any(vowel_part.endswith(f) or vowel_part == f for f in long_finals):
            return 1.4
        elif any(vowel_part.endswith(f) or vowel_part == f for f in nasal_finals):
            return 1.3
        elif any(vowel_part.endswith(f) or vowel_part == f for f in compound_finals):
            return 1.2
        else:
            return 1.0
            
    except Exception:
        return 1.0


def split_word_to_chars_simple(
    word_text: str,
    start_time: float,
    end_time: float
) -> List[Dict[str, Any]]:
    """
    简单等分法拆分词为字符
    
    Args:
        word_text: 词文本
        start_time: 开始时间（秒）
        end_time: 结束时间（秒）
    
    Returns:
        字符时间戳列表
    """
    chars = list(word_text)
    if len(chars) == 0:
        return []
    
    duration = end_time - start_time
    char_duration = duration / len(chars)
    
    result = []
    for i, char in enumerate(chars):
        result.append({
            "char": char,
            "start": round(start_time + i * char_duration, 3),
            "end": round(start_time + (i + 1) * char_duration, 3)
        })
    
    return result


def split_word_to_chars_weighted(
    word_text: str,
    start_time: float,
    end_time: float
) -> List[Dict[str, Any]]:
    """
    基于发音权重的智能拆分
    
    Args:
        word_text: 词文本
        start_time: 开始时间（秒）
        end_time: 结束时间（秒）
    
    Returns:
        字符时间戳列表
    """
    chars = list(word_text)
    if len(chars) == 0:
        return []
    
    if len(chars) == 1:
        return [{
            "char": chars[0],
            "start": round(start_time, 3),
            "end": round(end_time, 3)
        }]
    
    duration = end_time - start_time
    
    # 计算每个字符的权重
    weights = [get_pronunciation_weight(char) for char in chars]
    total_weight = sum(weights)
    
    result = []
    current_time = start_time
    
    for i, char in enumerate(chars):
        # 根据权重分配时长
        char_duration = duration * (weights[i] / total_weight)
        
        result.append({
            "char": char,
            "start": round(current_time, 3),
            "end": round(current_time + char_duration, 3)
        })
        
        current_time += char_duration
    
    # 确保最后一个字符结束时间正确
    if result:
        result[-1]["end"] = round(end_time, 3)
    
    return result


def split_word_to_chars(
    word_text: str,
    start_time: float,
    end_time: float,
    audio_path: Optional[str] = None,
    use_audio_analysis: bool = True
) -> List[Dict[str, Any]]:
    """
    将词拆分为字符级时间戳
    
    优先级：
    1. 音频能量分析（最精确）
    2. 发音权重智能拆分（较精确）
    3. 简单等分（兜底）
    
    Args:
        word_text: 词文本
        start_time: 开始时间（秒）
        end_time: 结束时间（秒）
        audio_path: 音频文件路径（用于能量分析）
        use_audio_analysis: 是否尝试音频分析
    
    Returns:
        字符时间戳列表
    """
    chars = list(word_text)
    
    if len(chars) == 0:
        return []
    
    if len(chars) == 1:
        return [{
            "char": chars[0],
            "start": round(start_time, 3),
            "end": round(end_time, 3)
        }]
    
    # 尝试音频能量分析
    if use_audio_analysis and HAS_AUDIO_ANALYZER and audio_path:
        try:
            result = analyze_audio_for_char_boundaries(
                audio_path, word_text, start_time, end_time
            )
            if result:
                return result
        except Exception as e:
            pass  # 失败时回退到权重法
    
    # 使用发音权重拆分
    if HAS_PYPINYIN:
        return split_word_to_chars_weighted(word_text, start_time, end_time)
    
    # 兜底：简单等分
    return split_word_to_chars_simple(word_text, start_time, end_time)


def process_segment_words(
    words: List[Dict],
    audio_path: Optional[str] = None,
    use_audio_analysis: bool = True
) -> List[Dict[str, Any]]:
    """
    处理一个段落中所有词的字符拆分
    
    Args:
        words: Whisper 输出的词列表
        audio_path: 音频文件路径
        use_audio_analysis: 是否使用音频分析
    
    Returns:
        处理后的词列表（包含字符时间戳）
    """
    result = []
    
    for word in words:
        word_text = word.get("word", "").strip()
        start = word.get("start", 0)
        end = word.get("end", 0)
        
        if not word_text or end <= start:
            continue
        
        # 拆分字符
        characters = split_word_to_chars(
            word_text, start, end,
            audio_path=audio_path,
            use_audio_analysis=use_audio_analysis
        )
        
        result.append({
            "word": word_text,
            "start": round(start, 3),
            "end": round(end, 3),
            "characters": characters
        })
    
    return result


def flatten_characters(
    segments: List[Dict]
) -> List[Dict[str, Any]]:
    """
    从所有段落中提取扁平化的字符列表
    
    Args:
        segments: 包含 words 的段落列表
    
    Returns:
        扁平化的字符时间戳列表
    """
    all_chars = []
    
    for segment in segments:
        words = segment.get("words", [])
        for word in words:
            characters = word.get("characters", [])
            all_chars.extend(characters)
    
    # 按时间排序
    all_chars.sort(key=lambda x: x["start"])
    
    return all_chars


if __name__ == "__main__":
    # 测试
    print("字级拆分模块已加载")
    
    # 测试权重拆分
    test_word = "人工智能"
    result = split_word_to_chars(test_word, 0.0, 2.0)
    print(f"\n测试词: {test_word}")
    for char in result:
        print(f"  {char['char']}: {char['start']:.3f} - {char['end']:.3f}")

