import React, { useRef, useEffect, useState } from "react";

interface VideoThumbnailProps {
  videoUrl: string;
  alt?: string;
  className?: string;
  /** 从哪一秒截取封面，默认 0.5 秒避免黑屏 */
  captureTime?: number;
}

/**
 * 视频缩略图组件
 * 
 * 使用 video 元素自动显示视频的首帧（或指定时间点的帧）
 * 比使用静态图片更准确地反映视频内容
 */
export const VideoThumbnail: React.FC<VideoThumbnailProps> = ({
  videoUrl,
  alt = "视频封面",
  className = "",
  captureTime = 0.5,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedData = () => {
      // 跳转到指定时间点以避免可能的黑屏
      video.currentTime = Math.min(captureTime, video.duration);
    };

    const handleSeeked = () => {
      setIsLoaded(true);
    };

    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('seeked', handleSeeked);

    return () => {
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('seeked', handleSeeked);
    };
  }, [captureTime, videoUrl]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* 加载占位 */}
      {!isLoaded && (
        <div 
          className="absolute inset-0 flex items-center justify-center"
          style={{ background: "hsla(0, 0%, 0%, 0.1)" }}
        >
          <div className="w-8 h-8 border-2 border-lilly-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      
      {/* 视频元素作为缩略图 */}
      <video
        ref={videoRef}
        src={videoUrl}
        className={`w-full h-full object-cover transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        muted
        playsInline
        preload="metadata"
        aria-label={alt}
      />
    </div>
  );
};

export default VideoThumbnail;

