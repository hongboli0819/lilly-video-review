import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { 
  UploadIcon, 
  VideoIcon, 
  ClockIcon,
  PlayCircleIcon,
} from "@/shared/ui/Icon";
// VideoThumbnail removed - using static thumbnail images instead
import { FAKE_VIDEOS } from "@/core/data/fakeVideos";
import { MediaVideo, formatDuration } from "@/core/types/media";

/**
 * 素材库页面
 * 
 * 功能：
 * - 显示已上传的视频列表
 * - 支持上传新视频
 * - 点击视频跳转到详情页
 */
export const MediaLibraryPage: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [videos, setVideos] = useState<MediaVideo[]>(FAKE_VIDEOS);
  const [isDragging, setIsDragging] = useState(false);

  // 处理视频点击
  const handleVideoClick = (videoId: string) => {
    navigate(`/media/${videoId}`);
  };

  // 处理上传点击
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  // 处理文件选择（模拟）
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // 模拟上传 - 实际项目中会上传到服务器
      const file = files[0];
      const newVideo: MediaVideo = {
        id: `video-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, ""),
        thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop",
        videoUrl: URL.createObjectURL(file),
        duration: 0,
        durationFormatted: "00:00",
        uploadedAt: Date.now(),
      };
      setVideos(prev => [newVideo, ...prev]);
    }
  };

  // 拖拽处理
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("video/")) {
        const newVideo: MediaVideo = {
          id: `video-${Date.now()}`,
          title: file.name.replace(/\.[^/.]+$/, ""),
          thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=225&fit=crop",
          videoUrl: URL.createObjectURL(file),
          duration: 0,
          durationFormatted: "00:00",
          uploadedAt: Date.now(),
        };
        setVideos(prev => [newVideo, ...prev]);
      }
    }
  };

  // 格式化日期
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("zh-CN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Header */}
      <header className="px-6 py-5 border-b border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                background: "hsla(5, 75%, 50%, 0.85)",
                boxShadow: "0 2px 8px hsla(5, 75%, 48%, 0.3)",
              }}
            >
              <VideoIcon className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-800 tracking-wide">素材库</h1>
              <p className="text-sm text-gray-500">管理您的视频素材</p>
            </div>
          </div>
          
          <button
            onClick={handleUploadClick}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-white transition-all duration-300 hover:scale-105 active:scale-95"
            style={{
              background: "linear-gradient(135deg, hsl(5, 75%, 50%), hsl(5, 75%, 40%))",
              boxShadow: "0 4px 12px hsla(5, 75%, 48%, 0.35)",
            }}
          >
            <UploadIcon className="w-5 h-5" />
            <span>上传视频</span>
          </button>
        </div>
      </header>

      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        {/* 上传区域 */}
        <div
          className={`
            mb-8 p-8 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer
            ${isDragging 
              ? "border-lilly-500 bg-lilly-50/50" 
              : "border-gray-200 hover:border-lilly-300 hover:bg-gray-50/50"
            }
          `}
          onClick={handleUploadClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center justify-center text-center">
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{
                background: isDragging 
                  ? "hsla(5, 75%, 50%, 0.15)" 
                  : "hsla(0, 0%, 0%, 0.04)",
              }}
            >
              <UploadIcon className={`w-8 h-8 ${isDragging ? "text-lilly-500" : "text-gray-400"}`} />
            </div>
            <p className="text-lg font-semibold text-gray-700 mb-1">
              拖拽视频到这里上传
            </p>
            <p className="text-sm text-gray-500">
              或点击选择文件 · 支持 MP4, MOV, AVI 等格式
            </p>
          </div>
        </div>

        {/* 视频列表标题 */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">
            全部视频 <span className="text-gray-400 font-normal">({videos.length})</span>
          </h2>
        </div>

        {/* 视频网格 */}
        {videos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {videos.map((video) => (
              <div
                key={video.id}
                className="group rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-xl"
                style={{
                  background: "hsla(0, 0%, 100%, 0.7)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid hsla(0, 0%, 100%, 0.5)",
                  boxShadow: "0 4px 16px hsla(0, 0%, 0%, 0.06)",
                }}
                onClick={() => handleVideoClick(video.id)}
              >
                {/* 封面 - 使用静态缩略图 */}
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  {/* 播放按钮遮罩 */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center">
                    <div 
                      className="w-14 h-14 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 scale-75 group-hover:scale-100"
                      style={{
                        background: "hsla(5, 75%, 50%, 0.9)",
                        boxShadow: "0 4px 20px hsla(5, 75%, 48%, 0.5)",
                      }}
                    >
                      <PlayCircleIcon className="w-7 h-7 text-white" />
                    </div>
                  </div>
                  {/* 时长标签 */}
                  <div 
                    className="absolute bottom-2 right-2 px-2 py-1 rounded-md text-xs font-semibold text-white"
                    style={{
                      background: "hsla(0, 0%, 0%, 0.7)",
                      backdropFilter: "blur(4px)",
                    }}
                  >
                    {video.durationFormatted}
                  </div>
                  {/* 转录状态标签 */}
                  {video.transcription && (
                    <div 
                      className="absolute top-2 left-2 px-2 py-1 rounded-md text-xs font-semibold"
                      style={{
                        background: "hsla(142, 76%, 36%, 0.9)",
                        color: "white",
                      }}
                    >
                      已转录
                    </div>
                  )}
                </div>
                
                {/* 信息 */}
                <div className="p-4">
                  <h3 className="font-bold text-gray-800 mb-2 line-clamp-2 group-hover:text-lilly-600 transition-colors">
                    {video.title}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <ClockIcon className="w-4 h-4" />
                    <span>{formatDate(video.uploadedAt)}</span>
                    {video.transcription && (
                      <>
                        <span className="text-gray-300">·</span>
                        <span>{video.transcription.metadata.totalSegments} 个分段</span>
                      </>
                    )}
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
              <VideoIcon className="w-10 h-10 text-gray-300" />
            </div>
            <p className="text-lg font-semibold text-gray-600 mb-1">暂无视频</p>
            <p className="text-sm text-gray-400">上传视频开始使用素材库</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MediaLibraryPage;

