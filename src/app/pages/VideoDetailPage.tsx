import React, { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { 
  ArrowLeftIcon, 
  PlayIcon,
  ClockIcon,
  DocumentTextIcon,
  VideoIcon,
} from "@/shared/ui/Icon";
import { getVideoById } from "@/core/data/fakeVideos";
import { formatTimestamp } from "@/core/types/media";
import { VideoSegment } from "@/core/types/media";

type TabType = "full" | "segments";

/**
 * 视频详情页
 * 
 * 功能：
 * - 完整视频播放
 * - 分段视频列表（纵向排列，右侧显示文案）
 * - Tab 切换
 * - 点击分段弹出独立弹窗播放
 */
export const VideoDetailPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>("full");
  const [modalSegment, setModalSegment] = useState<VideoSegment | null>(null);
  const [segmentProgress, setSegmentProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const modalVideoRef = useRef<HTMLVideoElement>(null);

  const video = videoId ? getVideoById(videoId) : undefined;
  const segments = video?.transcription?.segments || [];

  // 打开弹窗播放分段
  const openSegmentModal = useCallback((segment: VideoSegment) => {
    setModalSegment(segment);
    setSegmentProgress(0);
    setIsPlaying(false);
  }, []);

  // 关闭弹窗
  const closeModal = useCallback(() => {
    const videoEl = modalVideoRef.current;
    if (videoEl) {
      videoEl.pause();
    }
    setModalSegment(null);
    setIsPlaying(false);
    setSegmentProgress(0);
  }, []);

  // 当弹窗打开时，开始播放
  useEffect(() => {
    if (!modalSegment) return;
    
    const videoEl = modalVideoRef.current;
    if (!videoEl) return;

    const startPlayback = async () => {
      videoEl.currentTime = modalSegment.start;
      try {
        await videoEl.play();
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('播放失败:', error);
        }
      }
    };

    // 等待视频加载
    if (videoEl.readyState >= 1) {
      startPlayback();
    } else {
      videoEl.addEventListener('loadedmetadata', startPlayback, { once: true });
    }
  }, [modalSegment]);

  // 监听弹窗视频播放进度
  useEffect(() => {
    const videoEl = modalVideoRef.current;
    if (!videoEl || !modalSegment) return;

    const handleTimeUpdate = () => {
      const currentTime = videoEl.currentTime;
      const duration = modalSegment.end - modalSegment.start;
      const progress = Math.max(0, Math.min(1, (currentTime - modalSegment.start) / duration));
      setSegmentProgress(progress);

      // 到达结束时间自动暂停
      if (currentTime >= modalSegment.end - 0.1) {
        videoEl.pause();
        setIsPlaying(false);
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    videoEl.addEventListener("timeupdate", handleTimeUpdate);
    videoEl.addEventListener("play", handlePlay);
    videoEl.addEventListener("pause", handlePause);

    return () => {
      videoEl.removeEventListener("timeupdate", handleTimeUpdate);
      videoEl.removeEventListener("play", handlePlay);
      videoEl.removeEventListener("pause", handlePause);
    };
  }, [modalSegment]);

  // ESC 键关闭弹窗
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalSegment) {
        closeModal();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [modalSegment, closeModal]);

  // 播放/暂停切换
  const togglePlayPause = useCallback(async () => {
    const videoEl = modalVideoRef.current;
    if (!videoEl) return;

    if (isPlaying) {
      videoEl.pause();
    } else {
      try {
        await videoEl.play();
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('播放失败:', error);
        }
      }
    }
  }, [isPlaying]);

  if (!video) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl font-semibold text-gray-600 mb-2">视频不存在</p>
          <button
            onClick={() => navigate("/media")}
            className="text-lilly-600 hover:underline"
          >
            返回素材库
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/media")}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-gray-800 truncate">{video.title}</h1>
            <div className="flex items-center gap-3 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <ClockIcon className="w-4 h-4" />
                {video.durationFormatted}
              </span>
              {segments.length > 0 && (
                <span className="flex items-center gap-1">
                  <DocumentTextIcon className="w-4 h-4" />
                  {segments.length} 个语义分段
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="px-6 py-3 border-b border-white/10 flex-shrink-0">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab("full")}
            className={`
              px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300
              ${activeTab === "full" 
                ? "text-white" 
                : "text-gray-600 hover:bg-gray-100"
              }
            `}
            style={activeTab === "full" ? {
              background: "linear-gradient(135deg, hsl(5, 75%, 50%), hsl(5, 75%, 40%))",
              boxShadow: "0 4px 12px hsla(5, 75%, 48%, 0.35)",
            } : {}}
          >
            <span className="flex items-center gap-2">
              <VideoIcon className="w-4 h-4" />
              完整视频
            </span>
          </button>
          <button
            onClick={() => setActiveTab("segments")}
            className={`
              px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300
              ${activeTab === "segments" 
                ? "text-white" 
                : "text-gray-600 hover:bg-gray-100"
              }
            `}
            style={activeTab === "segments" ? {
              background: "linear-gradient(135deg, hsl(5, 75%, 50%), hsl(5, 75%, 40%))",
              boxShadow: "0 4px 12px hsla(5, 75%, 48%, 0.35)",
            } : {}}
          >
            <span className="flex items-center gap-2">
              <DocumentTextIcon className="w-4 h-4" />
              分段视频 ({segments.length})
            </span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {activeTab === "full" ? (
          /* 完整视频 Tab */
          <div className="p-6">
            <div 
              className="rounded-2xl overflow-hidden"
              style={{
                background: "hsla(0, 0%, 0%, 0.9)",
                boxShadow: "0 8px 32px hsla(0, 0%, 0%, 0.2)",
              }}
            >
              <video
                src={video.videoUrl}
                controls
                className="w-full aspect-video"
              />
            </div>
            
            {/* 完整文案 */}
            {video.transcription && (
              <div 
                className="mt-6 p-6 rounded-2xl"
                style={{
                  background: "hsla(0, 0%, 100%, 0.7)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid hsla(0, 0%, 100%, 0.5)",
                }}
              >
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <DocumentTextIcon className="w-5 h-5 text-lilly-600" />
                  完整文案
                </h3>
                <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                  {video.transcription.text}
                </p>
              </div>
            )}
          </div>
        ) : (
          /* 分段视频 Tab */
          <div className="p-6">
            {segments.length > 0 ? (
              <div className="space-y-4">
                {segments.map((segment, index) => (
                  <div
                    key={segment.id}
                    className="rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-lg cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                    style={{
                      background: "hsla(0, 0%, 100%, 0.8)",
                      backdropFilter: "blur(12px)",
                      border: "1px solid hsla(0, 0%, 100%, 0.5)",
                      boxShadow: "0 4px 16px hsla(0, 0%, 0%, 0.06)",
                    }}
                    onClick={() => openSegmentModal(segment)}
                  >
                    <div className="flex items-stretch">
                      {/* 左侧：分段信息和播放按钮 */}
                      <div 
                        className="w-24 sm:w-32 flex-shrink-0 flex flex-col items-center justify-center p-4 gap-2"
                        style={{ background: "hsla(0, 0%, 0%, 0.02)" }}
                      >
                        <div 
                          className="w-12 h-12 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                          style={{
                            background: "hsla(5, 75%, 50%, 0.9)",
                            boxShadow: "0 4px 12px hsla(5, 75%, 48%, 0.4)",
                          }}
                        >
                          <PlayIcon className="w-5 h-5 text-white ml-0.5" />
                        </div>
                        <div className="text-center">
                          <div className="text-xs font-bold text-lilly-600">#{index + 1}</div>
                          <div className="text-xs text-gray-500">
                            {(segment.end - segment.start).toFixed(0)}秒
                          </div>
                        </div>
                      </div>

                      {/* 右侧：文案 */}
                      <div className="flex-1 p-4 sm:p-5">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs text-gray-400 font-medium">
                            {formatTimestamp(segment.start)} - {formatTimestamp(segment.end)}
                          </span>
                        </div>
                        <p className="text-gray-700 leading-relaxed text-sm sm:text-[15px]">
                          {segment.text}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div 
                  className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: "hsla(0, 0%, 0%, 0.04)" }}
                >
                  <DocumentTextIcon className="w-10 h-10 text-gray-300" />
                </div>
                <p className="text-lg font-semibold text-gray-600 mb-1">暂无分段数据</p>
                <p className="text-sm text-gray-400">该视频尚未进行转录处理</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===== 视频播放弹窗 ===== */}
      {modalSegment && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
          onClick={closeModal}
        >
          {/* 背景遮罩 */}
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            style={{ animation: "fadeIn 0.2s ease-out" }}
          />
          
          {/* 弹窗内容 */}
          <div 
            className="relative w-full max-w-4xl rounded-2xl overflow-hidden"
            style={{
              background: "hsla(0, 0%, 10%, 0.95)",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
              animation: "scaleIn 0.2s ease-out",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 关闭按钮 */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            >
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* 分段标题 */}
            <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
              <span 
                className="px-3 py-1.5 rounded-full text-sm font-bold text-white"
                style={{ background: "hsl(5, 75%, 50%)" }}
              >
                分段 #{modalSegment.id + 1}
              </span>
              <span className="text-white/70 text-sm">
                {formatTimestamp(modalSegment.start)} - {formatTimestamp(modalSegment.end)}
              </span>
            </div>

            {/* 视频播放器 */}
            <div className="relative">
              <video
                ref={modalVideoRef}
                src={video.videoUrl}
                className="w-full aspect-video"
                preload="auto"
                onClick={togglePlayPause}
              />
              
              {/* 播放/暂停按钮（中央） */}
              <button
                onClick={togglePlayPause}
                className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                  isPlaying ? 'opacity-0 hover:opacity-100' : 'opacity-100'
                }`}
                style={{ background: isPlaying ? 'transparent' : 'rgba(0,0,0,0.3)' }}
              >
                <div 
                  className="w-20 h-20 rounded-full flex items-center justify-center transition-transform duration-300 hover:scale-110"
                  style={{
                    background: "hsla(5, 75%, 50%, 0.9)",
                    boxShadow: "0 8px 32px hsla(5, 75%, 48%, 0.5)",
                  }}
                >
                  {isPlaying ? (
                    <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                    </svg>
                  ) : (
                    <PlayIcon className="w-8 h-8 text-white ml-1" />
                  )}
                </div>
              </button>

              {/* 底部控制条 */}
              <div 
                className="absolute bottom-0 left-0 right-0 p-4"
                style={{
                  background: "linear-gradient(to top, rgba(0,0,0,0.9), transparent)",
                }}
              >
                {/* 进度条 */}
                <div className="mb-3">
                  <div className="h-1.5 bg-white/30 rounded-full overflow-hidden cursor-pointer">
                    <div 
                      className="h-full bg-lilly-500 rounded-full transition-all duration-100"
                      style={{ width: `${segmentProgress * 100}%` }}
                    />
                  </div>
                </div>
                
                {/* 控制按钮 */}
                <div className="flex items-center justify-between">
                  <button
                    onClick={togglePlayPause}
                    className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                  >
                    {isPlaying ? (
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                      </svg>
                    ) : (
                      <PlayIcon className="w-5 h-5 text-white" />
                    )}
                  </button>
                  <span className="text-white/70 text-sm">
                    {Math.floor(segmentProgress * (modalSegment.end - modalSegment.start))}s / {Math.floor(modalSegment.end - modalSegment.start)}s
                  </span>
                </div>
              </div>
            </div>

            {/* 文案区域 */}
            <div className="p-5 border-t border-white/10">
              <h4 className="text-white font-bold mb-2 flex items-center gap-2">
                <DocumentTextIcon className="w-5 h-5 text-lilly-400" />
                分段文案
              </h4>
              <p className="text-white/80 leading-relaxed text-sm">
                {modalSegment.text}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 弹窗动画样式 */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default VideoDetailPage;
