/**
 * 对话演示页面
 * 
 * 展示完整的11阶段对话流程
 */

import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ConversationMessageRenderer } from '@/shared/ui/ConversationMessage';
import {
  fullConversationMessages,
  getPhaseGroups,
  getPhaseMessages,
  conversationStats,
  PhaseGroup,
  ConversationMessage,
} from '@/core/data/conversation';

export const ConversationDemoPage: React.FC = () => {
  const [activePhase, setActivePhase] = useState<string>('phase1');
  const [visibleMessages, setVisibleMessages] = useState<ConversationMessage[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const phaseGroups = getPhaseGroups();
  
  // 切换阶段时加载对应消息
  useEffect(() => {
    if (showAll) {
      setVisibleMessages(fullConversationMessages);
    } else {
      const phaseMessages = getPhaseMessages(activePhase);
      setVisibleMessages(phaseMessages);
    }
  }, [activePhase, showAll]);
  
  // 滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [visibleMessages]);
  
  // 自动播放动画
  const playAnimation = async () => {
    setIsAnimating(true);
    setShowAll(false);
    setVisibleMessages([]);
    
    const allMessages = fullConversationMessages;
    
    for (let i = 0; i < allMessages.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 800));
      setVisibleMessages(prev => [...prev, allMessages[i]]);
      
      // 更新当前阶段
      const currentPhase = phaseGroups.find(
        g => i >= g.startIndex && i <= g.endIndex
      );
      if (currentPhase) {
        setActivePhase(currentPhase.id);
      }
    }
    
    setIsAnimating(false);
    setShowAll(true);
  };
  
  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* 侧边栏 - 阶段导航 */}
      <aside className="w-72 bg-white/80 backdrop-blur-xl border-r border-gray-200/50 flex flex-col">
        {/* 标题 */}
        <div className="p-6 border-b border-gray-100">
          <Link to="/app" className="text-gray-400 text-sm hover:text-lilly-600 transition-colors">
            ← 返回主页
          </Link>
          <h1 className="text-xl font-bold text-gray-800 mt-3">对话流程演示</h1>
          <p className="text-sm text-gray-500 mt-1">完整的11阶段内容生产流程</p>
        </div>
        
        {/* 统计信息 */}
        <div className="p-4 border-b border-gray-100">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-lilly-50 rounded-xl">
              <div className="text-2xl font-bold text-lilly-600">{conversationStats.totalMessages}</div>
              <div className="text-xs text-gray-500">条消息</div>
            </div>
            <div className="p-3 bg-lilly-50 rounded-xl">
              <div className="text-2xl font-bold text-lilly-600">{conversationStats.outputVideos}</div>
              <div className="text-xs text-gray-500">条视频</div>
            </div>
          </div>
        </div>
        
        {/* 阶段列表 */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            {phaseGroups.map((group) => (
              <button
                key={group.id}
                onClick={() => {
                  setShowAll(false);
                  setActivePhase(group.id);
                }}
                className={`
                  w-full text-left p-3 rounded-xl transition-all duration-300
                  ${activePhase === group.id && !showAll
                    ? 'bg-lilly-500 text-white shadow-lg shadow-lilly-500/30'
                    : 'bg-white hover:bg-gray-50 text-gray-700'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`
                    w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold
                    ${activePhase === group.id && !showAll
                      ? 'bg-white/20 text-white'
                      : 'bg-lilly-100 text-lilly-600'
                    }
                  `}>
                    {group.order}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{group.label}</div>
                    <div className={`text-xs truncate ${
                      activePhase === group.id && !showAll ? 'text-white/70' : 'text-gray-400'
                    }`}>
                      {group.description}
                    </div>
                  </div>
                  <div className={`text-xs ${
                    activePhase === group.id && !showAll ? 'text-white/60' : 'text-gray-400'
                  }`}>
                    {group.messageCount}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
        
        {/* 操作按钮 */}
        <div className="p-4 border-t border-gray-100 space-y-2">
          <button
            onClick={() => setShowAll(true)}
            className={`
              w-full py-3 rounded-xl font-medium transition-all
              ${showAll 
                ? 'bg-gray-800 text-white' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }
            `}
          >
            查看全部对话
          </button>
          <button
            onClick={playAnimation}
            disabled={isAnimating}
            className={`
              w-full py-3 rounded-xl font-medium transition-all
              ${isAnimating
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-lilly-500 text-white hover:bg-lilly-600 shadow-lg shadow-lilly-500/30'
              }
            `}
          >
            {isAnimating ? '播放中...' : '▶ 播放动画'}
          </button>
        </div>
      </aside>
      
      {/* 主内容区 - 对话展示 */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* 顶部信息栏 */}
        <header className="h-16 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-sm font-medium text-gray-600">LILLY AI 内容引擎</span>
            </div>
            {!showAll && (
              <div className="px-3 py-1 bg-lilly-100 text-lilly-600 rounded-full text-sm font-medium">
                阶段 {phaseGroups.find(g => g.id === activePhase)?.order || 1}: {phaseGroups.find(g => g.id === activePhase)?.label}
              </div>
            )}
            {showAll && (
              <div className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm font-medium">
                完整对话 · {fullConversationMessages.length} 条消息
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span>演示场景：替尔泊肽 · 肥胖管理 · 科普教育</span>
          </div>
        </header>
        
        {/* 对话消息区 */}
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="max-w-4xl mx-auto">
            {visibleMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-20">
                <div className="text-6xl mb-6">💬</div>
                <h2 className="text-2xl font-bold text-gray-700 mb-2">选择一个阶段开始</h2>
                <p className="text-gray-500 max-w-md">
                  点击左侧的阶段卡片查看对应的对话内容，或点击「播放动画」按钮观看完整流程演示
                </p>
              </div>
            ) : (
              <>
                {visibleMessages.map((msg, index) => (
                  <div 
                    key={msg.id} 
                    className="animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <ConversationMessageRenderer message={msg} />
                  </div>
                ))}
                <div ref={messagesEndRef} className="h-8" />
              </>
            )}
          </div>
        </div>
        
        {/* 底部提示 */}
        <div className="h-12 bg-white/60 backdrop-blur-sm border-t border-gray-200/50 flex items-center justify-center text-sm text-gray-400">
          {isAnimating ? (
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-lilly-500 animate-pulse"></span>
              正在播放对话演示...
            </span>
          ) : (
            <span>
              这是一个演示页面，展示 LILLY AI 内容引擎的完整工作流程
            </span>
          )}
        </div>
      </main>
    </div>
  );
};

