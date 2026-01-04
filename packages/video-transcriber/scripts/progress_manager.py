"""
进度管理模块

实现断点续传功能，支持超长视频的分段处理
"""

import os
import json
import hashlib
from datetime import datetime
from typing import Dict, List, Optional, Any
from dataclasses import dataclass, asdict
from pathlib import Path


@dataclass
class ChunkProgress:
    """分段进度信息"""
    index: int
    start_seconds: float
    end_seconds: float
    status: str  # 'pending' | 'processing' | 'done' | 'failed'
    result_file: Optional[str]
    processed_at: Optional[str]
    error: Optional[str] = None


@dataclass
class ProgressData:
    """进度文件数据结构"""
    version: str
    video_path: str
    video_hash: str
    created_at: str
    updated_at: str
    config: Dict[str, Any]
    audio: Dict[str, Any]
    chunks: List[Dict[str, Any]]
    statistics: Dict[str, Any]


class ProgressManager:
    """
    进度管理器
    
    负责：
    - 创建和管理进度文件
    - 断点续传支持
    - 视频文件验证
    """
    
    PROGRESS_VERSION = "1.0"
    CACHE_DIR_NAME = ".transcribe_cache"
    PROGRESS_FILE_NAME = "progress.json"
    CHUNKS_DIR_NAME = "chunks"
    
    def __init__(self, video_path: str, output_dir: Optional[str] = None):
        """
        初始化进度管理器
        
        Args:
            video_path: 视频文件路径
            output_dir: 输出目录（默认为视频所在目录）
        """
        self.video_path = os.path.abspath(video_path)
        
        if output_dir:
            self.output_dir = os.path.abspath(output_dir)
        else:
            self.output_dir = os.path.dirname(self.video_path)
        
        # 缓存目录
        self.cache_dir = os.path.join(self.output_dir, self.CACHE_DIR_NAME)
        self.chunks_dir = os.path.join(self.cache_dir, self.CHUNKS_DIR_NAME)
        self.progress_file = os.path.join(self.cache_dir, self.PROGRESS_FILE_NAME)
        
        # 确保目录存在
        os.makedirs(self.chunks_dir, exist_ok=True)
    
    def compute_video_hash(self) -> str:
        """
        计算视频文件的哈希值（只读取部分内容以加速）
        
        Returns:
            哈希值字符串
        """
        hash_md5 = hashlib.md5()
        
        try:
            file_size = os.path.getsize(self.video_path)
            
            with open(self.video_path, "rb") as f:
                # 读取开头
                hash_md5.update(f.read(1024 * 1024))  # 1MB
                
                # 读取中间
                if file_size > 2 * 1024 * 1024:
                    f.seek(file_size // 2)
                    hash_md5.update(f.read(1024 * 1024))
                
                # 读取结尾
                if file_size > 3 * 1024 * 1024:
                    f.seek(-1024 * 1024, 2)
                    hash_md5.update(f.read())
            
            # 加入文件大小
            hash_md5.update(str(file_size).encode())
            
            return hash_md5.hexdigest()
        except Exception as e:
            print(f"[progress_manager] 计算哈希失败: {e}")
            return ""
    
    def has_existing_progress(self) -> bool:
        """检查是否有已存在的进度文件"""
        return os.path.exists(self.progress_file)
    
    def load_progress(self) -> Optional[ProgressData]:
        """
        加载进度文件
        
        Returns:
            进度数据，如果不存在或无效则返回 None
        """
        if not self.has_existing_progress():
            return None
        
        try:
            with open(self.progress_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            return ProgressData(
                version=data.get('version', ''),
                video_path=data.get('video_path', ''),
                video_hash=data.get('video_hash', ''),
                created_at=data.get('created_at', ''),
                updated_at=data.get('updated_at', ''),
                config=data.get('config', {}),
                audio=data.get('audio', {}),
                chunks=data.get('chunks', []),
                statistics=data.get('statistics', {})
            )
        except Exception as e:
            print(f"[progress_manager] 加载进度文件失败: {e}")
            return None
    
    def save_progress(self, progress: ProgressData) -> bool:
        """
        保存进度文件
        
        Args:
            progress: 进度数据
        
        Returns:
            是否保存成功
        """
        try:
            progress.updated_at = datetime.now().isoformat()
            
            with open(self.progress_file, 'w', encoding='utf-8') as f:
                json.dump(asdict(progress), f, ensure_ascii=False, indent=2)
            
            return True
        except Exception as e:
            print(f"[progress_manager] 保存进度文件失败: {e}")
            return False
    
    def validate_progress(self, progress: ProgressData) -> tuple[bool, str]:
        """
        验证进度文件是否有效
        
        检查：
        - 视频文件哈希是否匹配
        - 版本是否兼容
        
        Args:
            progress: 进度数据
        
        Returns:
            (是否有效, 错误信息)
        """
        # 检查版本
        if progress.version != self.PROGRESS_VERSION:
            return False, f"版本不兼容 (缓存: v{progress.version}, 当前: v{self.PROGRESS_VERSION})"
        
        # 检查视频哈希
        current_hash = self.compute_video_hash()
        if current_hash and progress.video_hash != current_hash:
            return False, "视频文件已变更"
        
        return True, ""
    
    def create_new_progress(
        self,
        config: Dict[str, Any],
        audio_duration: float,
        chunk_minutes: int
    ) -> ProgressData:
        """
        创建新的进度数据
        
        Args:
            config: 转录配置
            audio_duration: 音频总时长（秒）
            chunk_minutes: 每段时长（分钟）
        
        Returns:
            新的进度数据
        """
        now = datetime.now().isoformat()
        chunk_seconds = chunk_minutes * 60
        
        # 计算分段
        chunks = []
        current_start = 0.0
        index = 0
        
        while current_start < audio_duration:
            chunk_end = min(current_start + chunk_seconds, audio_duration)
            
            chunks.append({
                "index": index,
                "start_seconds": current_start,
                "end_seconds": chunk_end,
                "status": "pending",
                "result_file": None,
                "processed_at": None,
                "error": None
            })
            
            current_start = chunk_end
            index += 1
        
        progress = ProgressData(
            version=self.PROGRESS_VERSION,
            video_path=self.video_path,
            video_hash=self.compute_video_hash(),
            created_at=now,
            updated_at=now,
            config=config,
            audio={
                "path": os.path.join(self.cache_dir, "audio.mp3"),
                "duration_seconds": audio_duration,
                "extracted": False
            },
            chunks=chunks,
            statistics={
                "total_chunks": len(chunks),
                "completed_chunks": 0,
                "failed_chunks": 0,
                "total_processing_time_seconds": 0
            }
        )
        
        return progress
    
    def get_pending_chunks(self, progress: ProgressData) -> List[Dict]:
        """获取所有待处理的分段"""
        pending = []
        
        for chunk in progress.chunks:
            status = chunk.get("status", "pending")
            # pending 或 processing（被中断的）都需要处理
            if status in ("pending", "processing"):
                pending.append(chunk)
        
        return pending
    
    def update_chunk_status(
        self,
        progress: ProgressData,
        chunk_index: int,
        status: str,
        result_file: Optional[str] = None,
        error: Optional[str] = None
    ) -> None:
        """
        更新分段状态
        
        Args:
            progress: 进度数据
            chunk_index: 分段索引
            status: 新状态
            result_file: 结果文件路径
            error: 错误信息
        """
        for chunk in progress.chunks:
            if chunk["index"] == chunk_index:
                chunk["status"] = status
                chunk["result_file"] = result_file
                chunk["error"] = error
                
                if status in ("done", "failed"):
                    chunk["processed_at"] = datetime.now().isoformat()
                
                break
        
        # 更新统计
        completed = sum(1 for c in progress.chunks if c["status"] == "done")
        failed = sum(1 for c in progress.chunks if c["status"] == "failed")
        
        progress.statistics["completed_chunks"] = completed
        progress.statistics["failed_chunks"] = failed
        
        # 保存进度
        self.save_progress(progress)
    
    def get_chunk_result_path(self, chunk_index: int) -> str:
        """获取分段结果文件路径"""
        return os.path.join(self.chunks_dir, f"chunk_{chunk_index}.json")
    
    def save_chunk_result(self, chunk_index: int, result: Dict) -> str:
        """
        保存分段结果
        
        Args:
            chunk_index: 分段索引
            result: 转录结果
        
        Returns:
            结果文件路径
        """
        result_path = self.get_chunk_result_path(chunk_index)
        
        with open(result_path, 'w', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
        
        return result_path
    
    def load_chunk_result(self, chunk_index: int) -> Optional[Dict]:
        """
        加载分段结果
        
        Args:
            chunk_index: 分段索引
        
        Returns:
            转录结果，如果不存在返回 None
        """
        result_path = self.get_chunk_result_path(chunk_index)
        
        if not os.path.exists(result_path):
            return None
        
        try:
            with open(result_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception:
            return None
    
    def load_all_chunk_results(self, progress: ProgressData) -> List[Dict]:
        """
        加载所有已完成的分段结果
        
        Args:
            progress: 进度数据
        
        Returns:
            所有分段结果列表（按索引排序）
        """
        results = []
        
        for chunk in progress.chunks:
            if chunk["status"] == "done" and chunk["result_file"]:
                result = self.load_chunk_result(chunk["index"])
                if result:
                    results.append((chunk["index"], result))
        
        # 按索引排序
        results.sort(key=lambda x: x[0])
        
        return [r[1] for r in results]
    
    def cleanup_cache(self) -> None:
        """清理缓存文件"""
        import shutil
        
        if os.path.exists(self.cache_dir):
            shutil.rmtree(self.cache_dir)
            print(f"[progress_manager] 已清理缓存目录: {self.cache_dir}")


if __name__ == "__main__":
    print("进度管理模块已加载")

