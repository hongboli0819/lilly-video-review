/**
 * 对话消息渲染组件
 * 
 * 根据消息类型渲染不同的UI组件
 * 支持交互式演示模式
 */

import React, { useState, createContext, useContext } from 'react';
import { createPortal } from 'react-dom';
import { 
  ConversationMessage as MessageType,
  TextMessage,
  TextWithOptionsMessage,
  DirectionConfirmMessage,
  SearchLoadingMessage,
  VideoRecommendMessage,
  FormInputMessage,
  TaskCardMessage,
  ProgressMessage,
  VideoPlanMessage,
  ReviewResultMessage,
  VideoPreviewMessage,
  FormatSelectMessage,
  VideoGalleryMessage,
  VideoListWithEditMessage,
  VideoEditorMessage,
  FinalOutputMessage,
  CompleteMessage,
} from '@/core/data/conversation/types';
import { SparklesIcon, UserIcon } from './Icon';

// ==================== 交互上下文 ====================

interface InteractionContextType {
  // 是否为交互模式
  isInteractive: boolean;
  // 添加用户消息的回调
  onUserAction?: (userMessage: string, nextMessageIds?: string[]) => void;
  // 已点击的按钮ID集合
  clickedButtons: Set<string>;
  // 标记按钮已点击
  markButtonClicked: (buttonId: string) => void;
  // 触发下一条消息
  triggerNextMessage?: () => void;
}

const InteractionContext = createContext<InteractionContextType>({
  isInteractive: false,
  clickedButtons: new Set(),
  markButtonClicked: () => {},
});

export const useInteraction = () => useContext(InteractionContext);

export const InteractionProvider: React.FC<{
  children: React.ReactNode;
  isInteractive: boolean;
  onUserAction?: (userMessage: string, nextMessageIds?: string[]) => void;
  triggerNextMessage?: () => void;
}> = ({ children, isInteractive, onUserAction, triggerNextMessage }) => {
  const [clickedButtons, setClickedButtons] = useState<Set<string>>(new Set());
  
  const markButtonClicked = (buttonId: string) => {
    setClickedButtons(prev => new Set([...prev, buttonId]));
  };
  
  return (
    <InteractionContext.Provider value={{ 
      isInteractive, 
      onUserAction, 
      clickedButtons, 
      markButtonClicked,
      triggerNextMessage,
    }}>
      {children}
    </InteractionContext.Provider>
  );
};

// ==================== 基础样式 ====================

const glassStyle = {
  background: 'hsla(0, 0%, 100%, 0.65)',
  backdropFilter: 'blur(24px) saturate(180%)',
  WebkitBackdropFilter: 'blur(24px) saturate(180%)',
  border: '1px solid hsla(0, 0%, 100%, 0.4)',
  boxShadow: '0 4px 16px hsla(0, 0%, 0%, 0.08), inset 0 1px 0 hsla(0, 0%, 100%, 0.4)',
};

const cardStyle = {
  background: 'hsla(0, 0%, 100%, 0.75)',
  backdropFilter: 'blur(16px)',
  border: '1px solid hsla(0, 0%, 100%, 0.5)',
  boxShadow: '0 2px 12px hsla(0, 0%, 0%, 0.06)',
};

// ==================== Markdown 解析组件 ====================

const MarkdownText: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  // 解析 Markdown 格式
  const parseMarkdown = (content: string): React.ReactNode[] => {
    const result: React.ReactNode[] = [];
    let remaining = content;
    let keyIndex = 0;
    
    while (remaining.length > 0) {
      // 处理加粗 **text**
      const boldMatch = remaining.match(/^\*\*(.+?)\*\*/);
      if (boldMatch) {
        result.push(<strong key={keyIndex++} className="font-semibold">{boldMatch[1]}</strong>);
        remaining = remaining.slice(boldMatch[0].length);
        continue;
      }
      
      // 处理斜体 *text*
      const italicMatch = remaining.match(/^\*(.+?)\*/);
      if (italicMatch) {
        result.push(<em key={keyIndex++}>{italicMatch[1]}</em>);
        remaining = remaining.slice(italicMatch[0].length);
        continue;
      }
      
      // 处理行内代码 `code`
      const codeMatch = remaining.match(/^`(.+?)`/);
      if (codeMatch) {
        result.push(
          <code key={keyIndex++} className="px-1.5 py-0.5 rounded bg-gray-100 text-lilly-600 text-sm font-mono">
            {codeMatch[1]}
          </code>
        );
        remaining = remaining.slice(codeMatch[0].length);
        continue;
      }
      
      // 找到下一个特殊字符的位置
      const nextSpecial = remaining.search(/[\*`]/);
      if (nextSpecial === -1) {
        // 没有更多特殊字符，添加剩余文本
        result.push(remaining);
        break;
      } else if (nextSpecial === 0) {
        // 特殊字符在开头但不匹配模式，作为普通文本处理
        result.push(remaining[0]);
        remaining = remaining.slice(1);
      } else {
        // 添加到下一个特殊字符之前的普通文本
        result.push(remaining.slice(0, nextSpecial));
        remaining = remaining.slice(nextSpecial);
      }
    }
    
    return result;
  };
  
  // 按行分割，支持换行
  const lines = text.split('\n');
  
  return (
    <div className={`whitespace-pre-wrap leading-relaxed ${className}`}>
      {lines.map((line, lineIndex) => (
        <React.Fragment key={lineIndex}>
          {parseMarkdown(line)}
          {lineIndex < lines.length - 1 && <br />}
        </React.Fragment>
      ))}
    </div>
  );
};

// ==================== 子组件 ====================

const OptionButton: React.FC<{ 
  option: { id: string; label: string; icon?: string; description?: string; selected?: boolean };
  selected?: boolean;
  onClick?: () => void;
}> = ({ option, selected, onClick }) => (
  <button
    onClick={onClick}
    className={`
      text-left p-4 rounded-2xl transition-all duration-300 w-full
      ${selected 
        ? 'bg-lilly-500 text-white shadow-lg shadow-lilly-500/30' 
        : 'bg-white/60 hover:bg-white/80 border border-white/50'
      }
    `}
  >
    <div className="flex items-start gap-3">
      {option.icon && <span className="text-xl">{option.icon}</span>}
      <div>
        <div className="font-semibold">{option.label}</div>
        {option.description && (
          <div className={`text-sm mt-1 ${selected ? 'text-white/80' : 'text-gray-500'}`}>
            {option.description}
          </div>
        )}
      </div>
    </div>
  </button>
);

// 交互式按钮配置：按钮ID -> 用户自动回复消息
const buttonResponseMap: Record<string, string> = {
  // Phase 1: 需求探索
  'confirm': '确认，开始检索',
  
  // Phase 2: 素材推荐
  'use_recommend': '好的，就用推荐的「肥胖症长期管理专题讲座」',
  
  // Phase 3: 需求细化
  'submit': '2分钟的视频需要2条，目标受众是全科/基层医生，需要字幕、关键词花字和转场动画',
  
  // Phase 4: 任务确认
  'confirm_start': '确认，开始生成',
  
  // Phase 5: 智能生成
  'start_review': '开始MRL预审',
  
  // Phase 6: MRL预审
  'proceed': '确认，继续',
  
  // Phase 7: 用户反馈
  'approve': '满意，提交MRL正式审核',
  'request_adjust': '需要调整',
  
  // Phase 8: 正式审核
  'auto_fix': '自动修复',
  
  // Phase 9: 精细编辑
  'skip_edit': '确认，进入多尺寸延展',
  
  // Phase 10: 多尺寸延展
  'generate': '开始批量生成',
  'proceed_confirm': '确认并进入最终交付',
  
  // Phase 11: 最终交付
  'confirm_save': '确认保存',
  'download_all': '一键下载全部',
  'complete': '完成',
};

// 按钮点击后的标签变化
const buttonClickedLabelMap: Record<string, string> = {
  'confirm': '✓ 已确认',
  'use_recommend': '✓ 已使用推荐视频',
  'submit': '✓ 已确认',
  'confirm_start': '✓ 已确认',
  'start_review': '✓ 已开始',
  'proceed': '✓ 已确认',
  'approve': '✓ 已提交',
  'request_adjust': '✓ 已请求',
  'auto_fix': '✓ 已修复',
  'skip_edit': '✓ 已跳过',
  'generate': '✓ 已开始',
  'proceed_confirm': '✓ 已确认',
  'confirm_save': '✓ 已保存',
  'download_all': '✓ 正在下载',
  'complete': '✓ 已完成',
};

const ActionButton: React.FC<{
  action: { id: string; label: string; primary?: boolean; icon?: string };
  onClick?: () => void;
  disabled?: boolean;
  allButtonsInGroup?: string[]; // 同组的所有按钮ID
}> = ({ action, onClick, disabled: externalDisabled, allButtonsInGroup }) => {
  const { isInteractive, onUserAction, clickedButtons, markButtonClicked, triggerNextMessage } = useInteraction();
  
  // 检查是否有任何同组按钮已被点击
  const isAnyInGroupClicked = allButtonsInGroup?.some(id => clickedButtons.has(id)) ?? false;
  const isThisClicked = clickedButtons.has(action.id);
  const isDisabled = externalDisabled || (isInteractive && isAnyInGroupClicked && !isThisClicked);
  
  const handleClick = () => {
    if (isDisabled) return;
    
    if (isInteractive && !isThisClicked) {
      // 标记按钮已点击
      markButtonClicked(action.id);
      
      // 如果有对应的用户消息，自动发送
      const userMessage = buttonResponseMap[action.id];
      if (userMessage && onUserAction) {
        onUserAction(userMessage);
      }
      
      // 触发下一条消息
      if (triggerNextMessage) {
        setTimeout(() => triggerNextMessage(), 500);
      }
    }
    
    onClick?.();
  };
  
  // 获取显示的标签
  const displayLabel = isThisClicked && buttonClickedLabelMap[action.id] 
    ? buttonClickedLabelMap[action.id] 
    : action.label;
  
  return (
    <button
      onClick={handleClick}
      disabled={isDisabled}
      className={`
        px-5 py-2.5 rounded-xl font-medium transition-all duration-300 flex items-center gap-2
        ${isThisClicked
          ? 'bg-green-100 text-green-700 border border-green-300 cursor-default'
          : isDisabled
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
            : action.primary 
              ? 'bg-lilly-500 text-white shadow-lg shadow-lilly-500/30 hover:bg-lilly-600 cursor-pointer' 
              : 'bg-white/60 hover:bg-white/80 border border-white/50 text-gray-700 cursor-pointer'
        }
      `}
    >
      {isThisClicked ? <span>✓</span> : action.icon && <span>{action.icon}</span>}
      {displayLabel}
    </button>
  );
};

const ProgressBar: React.FC<{ progress: number }> = ({ progress }) => (
  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
    <div 
      className="h-full bg-gradient-to-r from-lilly-400 to-lilly-600 rounded-full transition-all duration-500"
      style={{ width: `${progress}%` }}
    />
  </div>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const statusColors: Record<string, string> = {
    pass: 'bg-green-100 text-green-700 border-green-200',
    note: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    warning: 'bg-orange-100 text-orange-700 border-orange-200',
    error: 'bg-red-100 text-red-700 border-red-200',
    done: 'bg-green-100 text-green-700',
    running: 'bg-blue-100 text-blue-700',
    pending: 'bg-gray-100 text-gray-500',
  };
  
  const labels: Record<string, string> = {
    pass: '通过',
    note: '注意',
    warning: '警告',
    error: '错误',
    done: '完成',
    running: '进行中',
    pending: '待处理',
  };
  
  return (
    <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${statusColors[status] || 'bg-gray-100'}`}>
      {labels[status] || status}
    </span>
  );
};

// ==================== 消息类型渲染器 ====================

const TextMessageRenderer: React.FC<{ msg: TextMessage }> = ({ msg }) => (
  <MarkdownText text={msg.content} />
);

const TextWithOptionsRenderer: React.FC<{ msg: TextWithOptionsMessage }> = ({ msg }) => {
  const [selected, setSelected] = useState<string[]>([]);
  
  return (
    <div className="space-y-4">
      <MarkdownText text={msg.content} />
      <div className="grid gap-3">
        {msg.options.map((opt) => (
          <OptionButton 
            key={opt.id} 
            option={opt}
            selected={selected.includes(opt.id)}
            onClick={() => {
              if (msg.allowMultiple) {
                setSelected(prev => 
                  prev.includes(opt.id) 
                    ? prev.filter(id => id !== opt.id) 
                    : [...prev, opt.id]
                );
              } else {
                setSelected([opt.id]);
              }
            }}
          />
        ))}
      </div>
    </div>
  );
};

const DirectionConfirmRenderer: React.FC<{ msg: DirectionConfirmMessage }> = ({ msg }) => {
  const allButtonIds = msg.actions.map(a => a.id);
  return (
    <div className="space-y-4">
      <MarkdownText text={msg.content} />
      <div className="rounded-2xl p-5" style={cardStyle}>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-lg">🎯</span>
            <span className="font-semibold text-lilly-600">{msg.summary.product}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">📚</span>
            <span>{msg.summary.contentType}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">💡</span>
            <span className="font-medium">核心信息：{msg.summary.coreMessage}</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-lg">✨</span>
            <div>
              <span className="text-sm text-gray-500">重点方向：</span>
              <div className="flex flex-wrap gap-2 mt-1">
                {msg.summary.focusPoints.map((point, i) => (
                  <span key={i} className="px-3 py-1 bg-lilly-100 text-lilly-600 rounded-full text-sm font-medium">
                    {point}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="flex gap-3 flex-wrap">
        {msg.actions.map(action => (
          <ActionButton key={action.id} action={action} allButtonsInGroup={allButtonIds} />
        ))}
      </div>
    </div>
  );
};

const SearchLoadingRenderer: React.FC<{ msg: SearchLoadingMessage }> = ({ msg }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-3">
      <div className="w-6 h-6 border-2 border-lilly-500 border-t-transparent rounded-full animate-spin" />
      <span className="font-medium">{msg.content}</span>
    </div>
    <div className="rounded-2xl p-4" style={cardStyle}>
      <div className="text-sm text-gray-500 mb-2">检索条件</div>
      <div className="flex flex-wrap gap-2">
        <span className="px-3 py-1 bg-lilly-100 text-lilly-600 rounded-full text-sm">
          产品: {msg.searchCriteria.product}
        </span>
        <span className="px-3 py-1 bg-lilly-100 text-lilly-600 rounded-full text-sm">
          适应症: {msg.searchCriteria.indication}
        </span>
        {msg.searchCriteria.themes.map((theme, i) => (
          <span key={i} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
            {theme}
          </span>
        ))}
      </div>
    </div>
  </div>
);

const VideoRecommendRenderer: React.FC<{ msg: VideoRecommendMessage }> = ({ msg }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  return (
    <div className="space-y-4">
      <MarkdownText text={msg.content} />
      
      <div className="space-y-4">
        {msg.videos.map((video) => (
          <div 
            key={video.id}
            className={`rounded-2xl overflow-hidden transition-all duration-300 ${
              video.isRecommended ? 'ring-2 ring-lilly-500 ring-offset-2' : ''
            }`}
            style={cardStyle}
          >
            <div 
              className="p-4 cursor-pointer"
              onClick={() => setExpandedId(expandedId === video.id ? null : video.id)}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {video.isRecommended && (
                      <span className="px-2 py-0.5 bg-lilly-500 text-white text-xs font-bold rounded-full">推荐</span>
                    )}
                    <span className="font-semibold">{video.title}</span>
                  </div>
                  <div className="text-sm text-gray-500">{video.speaker}</div>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                    <span>⏱️ {video.durationFormatted}</span>
                    <span>📅 {video.date}</span>
                    <span>🎤 {video.source}</span>
                  </div>
                </div>
                <div className="text-2xl text-gray-300">
                  {expandedId === video.id ? '▼' : '▶'}
                </div>
              </div>
              
              {/* 匹配度雷达图简化展示 */}
              <div className="flex gap-1 mt-3">
                {video.matchAnalysis.map((analysis, i) => (
                  <div key={i} className="flex-1">
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-lilly-400 to-lilly-600 rounded-full"
                        style={{ width: `${analysis.score * 20}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* 展开详情 */}
            {expandedId === video.id && (
              <div className="border-t border-gray-100 p-4 bg-gray-50/50">
                <div className="text-sm font-medium text-gray-600 mb-3">匹配度分析</div>
                <div className="space-y-2">
                  {video.matchAnalysis.map((analysis, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="w-24 text-xs text-gray-500 flex-shrink-0">{analysis.dimension}</div>
                      <div className="flex-1">
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map(n => (
                            <div 
                              key={n}
                              className={`w-4 h-4 rounded ${n <= analysis.score ? 'bg-lilly-500' : 'bg-gray-200'}`}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="text-xs text-gray-400 flex-1">{analysis.description}</div>
                    </div>
                  ))}
                </div>
                {video.recommendReason && (
                  <div className="mt-4 p-3 bg-lilly-50 rounded-xl border border-lilly-100">
                    <div className="text-sm text-lilly-700">
                      <span className="font-semibold">💡 推荐理由：</span>
                      {video.recommendReason}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="flex gap-3 flex-wrap">
        {msg.actions.map(action => {
          const allButtonIds = msg.actions.map(a => a.id);
          return <ActionButton key={action.id} action={action} allButtonsInGroup={allButtonIds} />;
        })}
      </div>
    </div>
  );
};

const FormInputRenderer: React.FC<{ msg: FormInputMessage }> = ({ msg }) => {
  const { isInteractive, onUserAction, clickedButtons, markButtonClicked, triggerNextMessage } = useInteraction();
  
  // 交互模式下初始化为空，非交互模式保持原逻辑
  // 时长目标状态 - 交互模式下初始为空
  const [durationTargets, setDurationTargets] = useState(
    isInteractive ? [] : msg.formFields.durationTargets.targets.map(t => ({ ...t }))
  );
  const [showAddDuration, setShowAddDuration] = useState(isInteractive); // 交互模式下默认显示添加
  const [newDuration, setNewDuration] = useState(120); // 默认2分钟
  
  // 受众状态 - 交互模式下初始为空
  const [selectedAudiences, setSelectedAudiences] = useState<string[]>(
    isInteractive ? [] : msg.formFields.audience.options.filter(o => o.selected).map(o => o.id)
  );
  const [showAddAudience, setShowAddAudience] = useState(false);
  const [newAudience, setNewAudience] = useState('');
  const [customAudiences, setCustomAudiences] = useState<string[]>([]);
  
  // 附加选项状态 - 交互模式下初始为空
  const [extras, setExtras] = useState<string[]>(
    isInteractive ? [] : msg.formFields.extras.options.filter(e => e.checked).map(e => e.id)
  );
  
  // 是否已提交
  const isSubmitted = clickedButtons.has('submit');

  const formatDuration = (seconds: number): string => {
    if (seconds >= 60) {
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      return secs > 0 ? `${mins}分${secs}秒` : `${mins}分钟`;
    }
    return `${seconds}秒`;
  };

  const addDurationTarget = () => {
    const newTarget = {
      id: `duration_${Date.now()}`,
      duration: newDuration,
      durationDisplay: formatDuration(newDuration),
      quantity: 1,
    };
    setDurationTargets(prev => [...prev, newTarget]);
    setShowAddDuration(false);
    setNewDuration(60);
  };

  const updateTargetQuantity = (id: string, delta: number) => {
    setDurationTargets(prev => prev.map(t => 
      t.id === id ? { ...t, quantity: Math.max(1, t.quantity + delta) } : t
    ));
  };

  const updateTargetDuration = (id: string, duration: number) => {
    setDurationTargets(prev => prev.map(t => 
      t.id === id ? { ...t, duration, durationDisplay: formatDuration(duration) } : t
    ));
  };

  const removeTarget = (id: string) => {
    setDurationTargets(prev => prev.filter(t => t.id !== id));
  };

  const toggleAudience = (id: string) => {
    setSelectedAudiences(prev => 
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const toggleExtra = (id: string) => {
    setExtras(prev => 
      prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]
    );
  };

  const addCustomAudience = () => {
    if (newAudience.trim()) {
      const id = `custom_audience_${Date.now()}`;
      setCustomAudiences(prev => [...prev, newAudience.trim()]);
      setSelectedAudiences(prev => [...prev, id]);
      setNewAudience('');
      setShowAddAudience(false);
    }
  };

  const { durationRange } = msg.formFields.durationTargets;

  return (
    <div className="space-y-5">
      <MarkdownText text={msg.content} className="font-medium" />
      
      <div className="rounded-2xl overflow-hidden" style={cardStyle}>
        {/* 目标时长设置 */}
        <div className="p-4 border-b border-gray-100">
          <div className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className="text-lg">⏱️</span>
            {msg.formFields.durationTargets.label}
          </div>
          
          <div className="space-y-3">
            {durationTargets.map((target) => (
              <div key={target.id} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100">
                {/* 时长滑块 */}
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500">视频时长</span>
                    <span className="text-lg font-bold text-lilly-600">{target.durationDisplay}</span>
                  </div>
                  <input
                    type="range"
                    min={durationRange.min}
                    max={durationRange.max}
                    step={durationRange.step}
                    value={target.duration}
                    onChange={(e) => updateTargetDuration(target.id, Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-full appearance-none cursor-pointer
                      [&::-webkit-slider-thumb]:appearance-none
                      [&::-webkit-slider-thumb]:w-5
                      [&::-webkit-slider-thumb]:h-5
                      [&::-webkit-slider-thumb]:bg-lilly-500
                      [&::-webkit-slider-thumb]:rounded-full
                      [&::-webkit-slider-thumb]:cursor-pointer
                      [&::-webkit-slider-thumb]:shadow-md
                    "
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>{formatDuration(durationRange.min)}</span>
                    <span>{formatDuration(durationRange.max)}</span>
                  </div>
                </div>

                {/* 数量设置 */}
                <div className="flex flex-col items-center gap-1">
                  <span className="text-xs text-gray-400">需要条数</span>
                  <div className="flex items-center bg-gray-100 rounded-xl">
                    <button 
                      onClick={() => updateTargetQuantity(target.id, -1)}
                      className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-lilly-600 text-lg font-medium"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-bold text-lg">{target.quantity}</span>
                    <button 
                      onClick={() => updateTargetQuantity(target.id, 1)}
                      className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-lilly-600 text-lg font-medium"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* 删除按钮 */}
                {durationTargets.length > 1 && (
                  <button
                    onClick={() => removeTarget(target.id)}
                    className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}

            {/* 添加时长按钮 */}
            {showAddDuration ? (
              <div className="p-4 bg-lilly-50 rounded-xl border-2 border-dashed border-lilly-300">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-gray-600">选择新的时长</span>
                  <span className="text-lg font-bold text-lilly-600">{formatDuration(newDuration)}</span>
                </div>
                <input
                  type="range"
                  min={durationRange.min}
                  max={durationRange.max}
                  step={durationRange.step}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  className="w-full h-2 bg-white rounded-full appearance-none cursor-pointer mb-3
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-5
                    [&::-webkit-slider-thumb]:h-5
                    [&::-webkit-slider-thumb]:bg-lilly-500
                    [&::-webkit-slider-thumb]:rounded-full
                    [&::-webkit-slider-thumb]:cursor-pointer
                  "
                />
                <div className="flex gap-2">
                  <button
                    onClick={addDurationTarget}
                    className="flex-1 py-2 bg-lilly-500 text-white rounded-xl text-sm font-medium hover:bg-lilly-600"
                  >
                    添加此时长
                  </button>
                  <button
                    onClick={() => setShowAddDuration(false)}
                    className="px-4 py-2 bg-white text-gray-600 rounded-xl text-sm hover:bg-gray-100"
                  >
                    取消
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowAddDuration(true)}
                className="w-full p-4 rounded-xl text-sm font-medium bg-white border-2 border-dashed border-gray-300 text-gray-500 hover:border-lilly-400 hover:text-lilly-600 transition-all duration-200 flex items-center justify-center gap-2"
              >
                <span className="text-xl leading-none">+</span>
                添加其他时长
              </button>
            )}
          </div>
        </div>

        {/* 目标受众 */}
        <div className="p-4 border-b border-gray-100">
          <div className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className="text-lg">👥</span>
            {msg.formFields.audience.label}
          </div>
          <div className="flex flex-wrap gap-2">
            {msg.formFields.audience.options.map(audience => (
              <button
                key={audience.id}
                onClick={() => toggleAudience(audience.id)}
                className={`
                  px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                  ${selectedAudiences.includes(audience.id)
                    ? 'bg-lilly-500 text-white shadow-md shadow-lilly-500/30'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }
                `}
              >
                {audience.label}
              </button>
            ))}
            {customAudiences.map((aud, idx) => (
              <button
                key={`custom_audience_${idx}`}
                onClick={() => toggleAudience(`custom_audience_${idx}`)}
                className={`
                  px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                  ${selectedAudiences.includes(`custom_audience_${idx}`)
                    ? 'bg-lilly-500 text-white shadow-md shadow-lilly-500/30'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }
                `}
              >
                {aud}
              </button>
            ))}
            {showAddAudience ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newAudience}
                  onChange={(e) => setNewAudience(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addCustomAudience()}
                  placeholder="输入受众类型"
                  className="px-3 py-2 rounded-xl text-sm border border-gray-200 focus:border-lilly-500 focus:outline-none w-32"
                  autoFocus
                />
                <button
                  onClick={addCustomAudience}
                  className="px-3 py-2 bg-lilly-500 text-white rounded-xl text-sm hover:bg-lilly-600"
                >
                  确定
                </button>
                <button
                  onClick={() => { setShowAddAudience(false); setNewAudience(''); }}
                  className="px-3 py-2 bg-gray-100 text-gray-600 rounded-xl text-sm hover:bg-gray-200"
                >
                  取消
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowAddAudience(true)}
                className="px-4 py-2 rounded-xl text-sm font-medium bg-white border-2 border-dashed border-gray-300 text-gray-500 hover:border-lilly-400 hover:text-lilly-600 transition-all duration-200 flex items-center gap-1"
              >
                <span className="text-lg leading-none">+</span>
                添加受众
              </button>
            )}
          </div>
        </div>

        {/* 附加选项 */}
        <div className="p-4">
          <div className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className="text-lg">⚙️</span>
            {msg.formFields.extras.label}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {msg.formFields.extras.options.map(extra => (
              <label
                key={extra.id}
                className={`
                  flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200
                  ${extras.includes(extra.id)
                    ? 'bg-lilly-50 border-2 border-lilly-500'
                    : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  }
                `}
              >
                <input
                  type="checkbox"
                  checked={extras.includes(extra.id)}
                  onChange={() => toggleExtra(extra.id)}
                  className="w-4 h-4 rounded border-gray-300 text-lilly-500 focus:ring-lilly-500"
                />
                <span className={`text-sm font-medium ${
                  extras.includes(extra.id) ? 'text-lilly-600' : 'text-gray-600'
                }`}>
                  {extra.label}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* 当前选择摘要 - 只有选择了内容才显示 */}
      {(durationTargets.length > 0 || selectedAudiences.length > 0) && (
        <div className="p-4 rounded-xl bg-lilly-50 border border-lilly-100">
          <div className="text-sm text-lilly-700">
            <span className="font-semibold">当前选择：</span>
            {durationTargets.map(t => `${t.durationDisplay} × ${t.quantity}条`).join('，')}
            {selectedAudiences.length > 0 && ` · ${selectedAudiences.map(id => {
              const aud = msg.formFields.audience.options.find(a => a.id === id);
              const customIdx = id.startsWith('custom_audience_') ? parseInt(id.split('_').pop() || '0') : -1;
              return aud?.label || (customIdx >= 0 ? customAudiences[customIdx] : id);
            }).join('、')}`}
          </div>
        </div>
      )}
      
      {/* 确认按钮 */}
      <div className="flex gap-3 flex-wrap">
        {msg.actions.map(action => {
          // 自定义按钮点击处理
          const handleFormSubmit = () => {
            if (action.id === 'submit' && isInteractive && !isSubmitted) {
              // 生成用户消息
              const durationStr = durationTargets.map(t => `${t.durationDisplay}的视频需要${t.quantity}条`).join('，');
              const audienceStr = selectedAudiences.map(id => {
                const aud = msg.formFields.audience.options.find(a => a.id === id);
                const customIdx = id.startsWith('custom_audience_') ? parseInt(id.split('_').pop() || '0') : -1;
                return aud?.label || (customIdx >= 0 ? customAudiences[customIdx] : id);
              }).join('、');
              const extrasStr = extras.map(id => {
                const extra = msg.formFields.extras.options.find(e => e.id === id);
                return extra?.label;
              }).filter(Boolean).join('、');
              
              const userMessage = `${durationStr}，目标受众是${audienceStr}${extrasStr ? `，需要${extrasStr}` : ''}`;
              
              markButtonClicked(action.id);
              if (onUserAction) {
                onUserAction(userMessage);
              }
              if (triggerNextMessage) {
                setTimeout(() => triggerNextMessage(), 500);
              }
            }
          };
          
          // 检查是否可以提交
          const canSubmit = durationTargets.length > 0 && selectedAudiences.length > 0;
          
          return (
            <button
              key={action.id}
              onClick={handleFormSubmit}
              disabled={isInteractive && (isSubmitted || (action.id === 'submit' && !canSubmit))}
              className={`
                px-5 py-2.5 rounded-xl font-medium transition-all duration-300 flex items-center gap-2
                ${isSubmitted
                  ? 'bg-green-100 text-green-700 border border-green-300 cursor-default'
                  : isInteractive && !canSubmit
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200'
                    : action.primary 
                      ? 'bg-lilly-500 text-white shadow-lg shadow-lilly-500/30 hover:bg-lilly-600 cursor-pointer' 
                      : 'bg-white/60 hover:bg-white/80 border border-white/50 text-gray-700 cursor-pointer'
                }
              `}
            >
              {isSubmitted ? <span>✓</span> : action.icon && <span>{action.icon}</span>}
              {isSubmitted ? '✓ 已确认' : action.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const TaskCardRenderer: React.FC<{ msg: TaskCardMessage }> = ({ msg }) => (
  <div className="space-y-4">
    <MarkdownText text={msg.content} />
    <div className="rounded-2xl overflow-hidden" style={cardStyle}>
      <div className="bg-gradient-to-r from-lilly-500 to-lilly-600 p-4 text-white">
        <div className="text-sm opacity-80">任务单号</div>
        <div className="font-bold text-lg">{msg.taskCard.id}</div>
      </div>
      <div className="p-5 space-y-4">
        {/* 源视频 */}
        <div>
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">源视频</div>
          <div className="font-medium">{msg.taskCard.sourceVideo.title}</div>
          <div className="text-sm text-gray-500">
            {msg.taskCard.sourceVideo.duration} · {msg.taskCard.sourceVideo.source}
          </div>
        </div>
        
        {/* 内容方向 */}
        <div className="border-t border-gray-100 pt-4">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">内容方向</div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-gray-400">产品：</span>{msg.taskCard.contentDirection.product}</div>
            <div><span className="text-gray-400">类型：</span>{msg.taskCard.contentDirection.contentType}</div>
          </div>
          <div className="mt-2 text-sm">
            <span className="text-gray-400">核心信息：</span>{msg.taskCard.contentDirection.coreMessage}
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {msg.taskCard.contentDirection.focusPoints.map((point, i) => (
              <span key={i} className="px-2 py-1 bg-lilly-100 text-lilly-600 rounded-lg text-xs">{point}</span>
            ))}
          </div>
        </div>
        
        {/* 输出需求 */}
        <div className="border-t border-gray-100 pt-4">
          <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">输出需求</div>
          <div className="space-y-2">
            {msg.taskCard.outputRequirements.map((req, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl text-sm">
                <span className="font-medium">{req.channel}</span>
                <div className="flex gap-4 text-gray-500">
                  <span>{req.quantity} 条</span>
                  <span>{req.duration}</span>
                  <span>{req.format}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* 附加信息 */}
        <div className="border-t border-gray-100 pt-4 flex flex-wrap gap-2">
          <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
            👥 {msg.taskCard.audience}
          </span>
          {msg.taskCard.extras.map((extra, i) => (
            <span key={i} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
              ✓ {extra}
            </span>
          ))}
        </div>
      </div>
    </div>
    <div className="flex gap-3 flex-wrap">
      {msg.actions.map(action => {
        const allButtonIds = msg.actions.map(a => a.id);
        return <ActionButton key={action.id} action={action} allButtonsInGroup={allButtonIds} />;
      })}
    </div>
  </div>
);

const ProgressRenderer: React.FC<{ msg: ProgressMessage }> = ({ msg }) => (
  <div className="space-y-4">
    <MarkdownText text={msg.content} className="font-medium" />
    
    {msg.overallProgress !== undefined && (
      <div className="space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-500">总进度</span>
          <span className="font-medium text-lilly-600">{msg.overallProgress}%</span>
        </div>
        <ProgressBar progress={msg.overallProgress} />
      </div>
    )}
    
    <div className="space-y-2">
      {msg.steps.map((step, i) => (
        <div key={step.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/50">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold
            ${step.status === 'done' ? 'bg-green-100 text-green-600' :
              step.status === 'running' ? 'bg-blue-100 text-blue-600 animate-pulse' :
              step.status === 'error' ? 'bg-red-100 text-red-600' :
              'bg-gray-100 text-gray-400'}
          `}>
            {step.status === 'done' ? '✓' : 
             step.status === 'running' ? '●' : 
             step.status === 'error' ? '✗' : i + 1}
          </div>
          <div className="flex-1">
            <div className="font-medium text-sm">{step.label}</div>
            {step.detail && <div className="text-xs text-gray-500">{step.detail}</div>}
          </div>
          <StatusBadge status={step.status} />
        </div>
      ))}
    </div>
    
    {msg.discoveries && msg.discoveries.length > 0 && (
      <div className="rounded-xl p-4 bg-lilly-50 border border-lilly-100">
        <div className="text-sm font-medium text-lilly-700 mb-2">发现</div>
        <div className="space-y-2">
          {msg.discoveries.map((d, i) => (
            <div key={i} className="flex items-start gap-2 text-sm text-lilly-600">
              <span>{d.icon}</span>
              <span>{d.text}</span>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

const VideoPlanRenderer: React.FC<{ msg: VideoPlanMessage }> = ({ msg }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  return (
    <div className="space-y-4">
      <MarkdownText text={msg.content} />
      
      <div className="space-y-3">
        {msg.plans.map((plan) => (
          <div key={plan.id} className="rounded-2xl overflow-hidden" style={cardStyle}>
            <div 
              className="p-4 cursor-pointer"
              onClick={() => setExpandedId(expandedId === plan.id ? null : plan.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="font-semibold">{plan.title}</div>
                  <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                    <span>{plan.channel}</span>
                    <span>|</span>
                    <span>{plan.format}</span>
                    <span>|</span>
                    <span>{plan.durationFormatted}</span>
                  </div>
                </div>
                <div className="text-gray-300">{expandedId === plan.id ? '▼' : '▶'}</div>
              </div>
            </div>
            
            {expandedId === plan.id && (
              <div className="border-t border-gray-100 p-4 bg-gray-50/50 space-y-4">
                {/* 片段时间线 */}
                <div className="flex gap-1 h-8">
                  {plan.segments.map((seg) => (
                    <div 
                      key={seg.segmentId}
                      className={`flex-1 rounded-lg flex items-center justify-center text-xs font-medium
                        ${seg.role === 'hook' ? 'bg-purple-100 text-purple-600' :
                          seg.role === 'core' ? 'bg-lilly-100 text-lilly-600' :
                          seg.role === 'support' ? 'bg-blue-100 text-blue-600' :
                          'bg-gray-100 text-gray-500'}
                      `}
                      title={seg.text}
                    >
                      {seg.label}
                    </div>
                  ))}
                </div>
                
                {/* 片段列表 */}
                <div className="space-y-2">
                  {plan.segments.map((seg) => (
                    <div key={seg.segmentId} className="flex items-center gap-3 text-sm">
                      <span className="w-6 h-6 rounded-full bg-lilly-100 text-lilly-600 flex items-center justify-center text-xs font-bold">
                        {seg.order}
                      </span>
                      <span className="w-20 font-medium">{seg.label}</span>
                      <span className="w-24 text-gray-400">{seg.timeRange}</span>
                      <span className="w-12 text-gray-400">{seg.duration}</span>
                      <span className="flex-1 text-gray-500 truncate">{seg.text}</span>
                    </div>
                  ))}
                </div>
                
                {/* 剪辑逻辑 */}
                <div className="p-3 bg-white rounded-xl border border-gray-100">
                  <div className="text-xs text-gray-400 mb-1">剪辑逻辑</div>
                  <div className="text-sm text-gray-600">{plan.logic}</div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {msg.actions && (
        <div className="flex gap-3 flex-wrap">
          {msg.actions.map(action => {
            const allButtonIds = msg.actions!.map(a => a.id);
            return <ActionButton key={action.id} action={action} allButtonsInGroup={allButtonIds} />;
          })}
        </div>
      )}
    </div>
  );
};

const ReviewResultRenderer: React.FC<{ msg: ReviewResultMessage }> = ({ msg }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  
  const overallStatusColors: Record<string, string> = {
    pass: 'bg-green-100 text-green-700 border-green-200',
    pass_with_notes: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    needs_revision: 'bg-orange-100 text-orange-700 border-orange-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
  };
  
  const overallStatusLabels: Record<string, string> = {
    pass: '✅ 全部通过',
    pass_with_notes: '⚠️ 通过（有注意事项）',
    needs_revision: '🔧 需要修订',
    rejected: '❌ 未通过',
  };
  
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <MarkdownText text={msg.content} className="text-lg" />
        <span className={`px-4 py-1.5 rounded-full font-medium border ${overallStatusColors[msg.overallStatus]}`}>
          {overallStatusLabels[msg.overallStatus]}
        </span>
      </div>
      
      {/* 审核维度 */}
      <div className="space-y-3">
        {msg.dimensions.map((dim) => (
          <div key={dim.id} className="rounded-2xl overflow-hidden" style={cardStyle}>
            <div 
              className="p-4 cursor-pointer"
              onClick={() => setExpandedId(expandedId === dim.id ? null : dim.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{dim.icon}</span>
                  <span className="font-semibold">{dim.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={dim.status} />
                  <span className="text-gray-300">{expandedId === dim.id ? '▼' : '▶'}</span>
                </div>
              </div>
            </div>
            
            {expandedId === dim.id && (
              <div className="border-t border-gray-100 p-4 bg-gray-50/50 space-y-2">
                {dim.checks.map((check, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm">
                    <span className={`mt-0.5 ${
                      check.status === 'pass' ? 'text-green-500' :
                      check.status === 'note' ? 'text-yellow-500' :
                      check.status === 'warning' ? 'text-orange-500' : 'text-red-500'
                    }`}>
                      {check.status === 'pass' ? '✓' : check.status === 'note' ? '!' : '⚠'}
                    </span>
                    <div className="flex-1">
                      <div>{check.rule}</div>
                      {check.note && <div className="text-gray-500 mt-1">{check.note}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
      
      {/* 视频状态列表 */}
      {msg.videos && (
        <div className="rounded-2xl p-4" style={cardStyle}>
          <div className="text-sm font-medium text-gray-600 mb-3">视频审核状态</div>
          <div className="space-y-2">
            {msg.videos.map((v) => (
              <div key={v.id} className="flex items-center justify-between p-2 rounded-xl bg-white/50">
                <span className="text-sm font-medium">{v.title}</span>
                <StatusBadge status={v.status === 'pass' ? 'pass' : 'warning'} />
              </div>
            ))}
          </div>
        </div>
      )}
      
    </div>
  );
};

const VideoPreviewRenderer: React.FC<{ msg: VideoPreviewMessage }> = ({ msg }) => (
  <div className="space-y-4">
    <MarkdownText text={msg.content} />
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {msg.videos.map((video) => (
        <div key={video.id} className="rounded-2xl overflow-hidden" style={cardStyle}>
          <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative overflow-hidden">
            {video.thumbnailUrl ? (
              <img 
                src={video.thumbnailUrl} 
                alt={video.title}
                className="w-full h-full object-cover"
              />
            ) : null}
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <span className="text-4xl drop-shadow-lg">▶️</span>
            </div>
          </div>
          <div className="p-4">
            <div className="font-semibold mb-1">{video.title}</div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>{video.channel}</span>
              <span>·</span>
              <span>{video.format}</span>
              <span>·</span>
              <span>{video.duration}</span>
            </div>
            {video.adjustments && video.adjustments.length > 0 && (
              <div className="mt-2 space-y-1">
                {video.adjustments.map((adj, i) => (
                  <div key={i} className="text-xs text-lilly-600 flex items-center gap-1">
                    <span>✓</span>
                    {adj}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
    
    <div className="flex gap-3 flex-wrap">
      {msg.actions.map(action => {
        const allButtonIds = msg.actions.map(a => a.id);
        return <ActionButton key={action.id} action={action} allButtonsInGroup={allButtonIds} />;
      })}
    </div>
  </div>
);

const FormatSelectRenderer: React.FC<{ msg: FormatSelectMessage }> = ({ msg }) => {
  const { isInteractive, onUserAction, clickedButtons, markButtonClicked, triggerNextMessage } = useInteraction();
  
  const [selections, setSelections] = useState<Record<string, string[]>>(() => {
    const initial: Record<string, string[]> = {};
    msg.videos.forEach(video => {
      initial[video.id] = video.extensions.filter(e => e.selected).map(e => e.id);
    });
    return initial;
  });
  
  // 自定义尺寸状态
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customWidth, setCustomWidth] = useState('');
  const [customHeight, setCustomHeight] = useState('');
  const [customFormats, setCustomFormats] = useState<Array<{id: string; ratio: string; format: string}>>([]);

  const toggleFormat = (videoId: string, formatId: string) => {
    setSelections(prev => {
      const current = prev[videoId] || [];
      return {
        ...prev,
        [videoId]: current.includes(formatId) 
          ? current.filter(id => id !== formatId)
          : [...current, formatId]
      };
    });
  };
  
  // 添加自定义尺寸
  const addCustomFormat = () => {
    const w = parseInt(customWidth);
    const h = parseInt(customHeight);
    if (w > 0 && h > 0) {
      const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
      const d = gcd(w, h);
      const ratio = `${w/d}:${h/d}`;
      const format = w > h ? `${ratio} 横屏` : w < h ? `${ratio} 竖屏` : `${ratio} 方形`;
      const newFormat = { id: `custom_${Date.now()}`, ratio, format };
      setCustomFormats(prev => [...prev, newFormat]);
      setCustomWidth('');
      setCustomHeight('');
      setShowCustomInput(false);
    }
  };

  const totalSelected = Object.values(selections).flat().length;
  const isConfirmed = clickedButtons.has('generate');

  const handleGenerate = () => {
    if (isInteractive && !isConfirmed) {
      markButtonClicked('generate');
      const selectedCount = totalSelected + customFormats.length * msg.videos.length;
      onUserAction?.(`确认，生成 ${selectedCount} 个版本`);
      setTimeout(() => triggerNextMessage?.(), 300);
    }
  };

  return (
    <div className="space-y-4">
      <MarkdownText text={msg.content} />
      
      <div className="space-y-4">
        {msg.videos.map((video) => (
          <div key={video.id} className="rounded-2xl overflow-hidden" style={cardStyle}>
            <div className="p-4 bg-gray-50 border-b border-gray-100">
              <div className="font-semibold">{video.title}</div>
              <div className="text-sm text-gray-500 mt-1">
                原始格式：{video.baseFormat} · {video.baseDuration}
              </div>
            </div>
            <div className="p-4">
              {/* 尺寸选择网格 */}
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {video.extensions.map((ext) => {
                  const isSelected = (selections[video.id] || []).includes(ext.id);
                  return (
                    <button
                      key={ext.id}
                      onClick={() => !ext.isOriginal && !isConfirmed && toggleFormat(video.id, ext.id)}
                      disabled={ext.isOriginal || isConfirmed}
                      className={`
                        p-3 rounded-xl text-center transition-all duration-200
                        ${ext.isOriginal 
                          ? 'bg-lilly-100 border-2 border-lilly-500 cursor-default' 
                          : isSelected
                            ? 'bg-lilly-50 border-2 border-lilly-400'
                            : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100 cursor-pointer'
                        }
                        ${isConfirmed ? 'opacity-60' : ''}
                      `}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className={`text-lg font-bold ${
                          ext.isOriginal || isSelected ? 'text-lilly-600' : 'text-gray-700'
                        }`}>
                          {ext.aspectRatio || ext.format.split(' ')[0]}
                        </span>
                        <span className="text-xs text-gray-500">
                          {ext.format.includes('横') ? '横屏' : ext.format.includes('竖') ? '竖屏' : ext.format.includes('方') ? '方形' : '超宽'}
                        </span>
                        {ext.isOriginal && (
                          <span className="text-xs bg-lilly-500 text-white px-2 py-0.5 rounded-full mt-1">原版</span>
                        )}
                        {!ext.isOriginal && isSelected && (
                          <span className="text-lilly-500 text-lg">✓</span>
                        )}
                      </div>
                    </button>
                  );
                })}
                
                {/* 自定义尺寸按钮 */}
                {customFormats.map((cf) => (
                  <div
                    key={cf.id}
                    className="p-3 rounded-xl text-center bg-green-50 border-2 border-green-400"
                  >
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-lg font-bold text-green-600">{cf.ratio}</span>
                      <span className="text-xs text-gray-500">自定义</span>
                      <span className="text-green-500 text-lg">✓</span>
                    </div>
                  </div>
                ))}
                
                {/* 新增尺寸按钮 */}
                {!isConfirmed && (
                  <button
                    onClick={() => setShowCustomInput(true)}
                    className="p-3 rounded-xl text-center border-2 border-dashed border-gray-300 hover:border-lilly-400 hover:bg-lilly-50 transition-all duration-200"
                  >
                    <div className="flex flex-col items-center gap-1">
                      <span className="text-2xl text-gray-400">+</span>
                      <span className="text-xs text-gray-500">新增尺寸</span>
                    </div>
                  </button>
                )}
              </div>
              
              {/* 自定义尺寸输入 */}
              {showCustomInput && (
                <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <div className="text-sm font-medium text-gray-700 mb-3">添加自定义尺寸</div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder="宽度"
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                      className="w-24 px-3 py-2 rounded-lg border border-gray-300 text-center focus:outline-none focus:border-lilly-500"
                    />
                    <span className="text-gray-500 font-bold">:</span>
                    <input
                      type="number"
                      placeholder="高度"
                      value={customHeight}
                      onChange={(e) => setCustomHeight(e.target.value)}
                      className="w-24 px-3 py-2 rounded-lg border border-gray-300 text-center focus:outline-none focus:border-lilly-500"
                    />
                    <button
                      onClick={addCustomFormat}
                      className="px-4 py-2 bg-lilly-500 text-white rounded-lg hover:bg-lilly-600 transition-colors text-sm"
                    >
                      添加
                    </button>
                    <button
                      onClick={() => setShowCustomInput(false)}
                      className="px-4 py-2 bg-gray-200 text-gray-600 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                    >
                      取消
                    </button>
                  </div>
                  <div className="text-xs text-gray-400 mt-2">
                    例如：输入 1920 : 1080 自动计算为 16:9
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 选择统计 */}
      <div className="p-4 rounded-xl bg-lilly-50 border border-lilly-100">
        <div className="flex items-center justify-between">
          <div className="text-sm text-lilly-700">
            <span className="font-semibold">已选择：</span>
            {totalSelected + customFormats.length * msg.videos.length} 个版本
          </div>
          <div className="text-xs text-gray-500">
            包含 {msg.videos.length} 个原版 + {totalSelected - msg.videos.length + customFormats.length * msg.videos.length} 个延展版本
          </div>
        </div>
      </div>
      
      <div className="flex gap-3 flex-wrap">
        {msg.actions.map(action => {
          if (action.id === 'generate') {
            return (
              <button
                key={action.id}
                onClick={handleGenerate}
                disabled={isConfirmed}
                className={`
                  flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-200
                  ${isConfirmed 
                    ? 'bg-green-100 text-green-700 cursor-default' 
                    : 'bg-lilly-500 text-white hover:bg-lilly-600 shadow-md hover:shadow-lg'
                  }
                `}
              >
                {isConfirmed ? '✓ 已确认' : (
                  <>
                    {action.icon && <span>{action.icon}</span>}
                    {action.label}
                  </>
                )}
              </button>
            );
          }
          const allButtonIds = msg.actions.map(a => a.id);
          return <ActionButton key={action.id} action={action} allButtonsInGroup={allButtonIds} />;
        })}
      </div>
    </div>
  );
};

const VideoGalleryRenderer: React.FC<{ msg: VideoGalleryMessage }> = ({ msg }) => (
  <div className="space-y-4">
    <MarkdownText text={msg.content} />
    
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {msg.videos.map((video) => (
        <div key={video.id} className="rounded-xl overflow-hidden group cursor-pointer" style={cardStyle}>
          <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 relative flex items-center justify-center overflow-hidden">
            {video.thumbnailUrl ? (
              <img 
                src={video.thumbnailUrl} 
                alt={video.title}
                className="w-full h-full object-cover"
              />
            ) : null}
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-3xl text-white drop-shadow-lg">▶️</span>
            </div>
            {video.canEdit && (
              <button className="absolute top-2 right-2 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                ✏️
              </button>
            )}
          </div>
          <div className="p-3">
            <div className="font-medium text-sm truncate">{video.title}</div>
            <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
              <span>{video.channel}</span>
              <span>·</span>
              <span>{video.duration}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
    
    {msg.actions && (
      <div className="flex gap-3 flex-wrap">
        {msg.actions.map(action => {
          const allButtonIds = msg.actions!.map(a => a.id);
          return <ActionButton key={action.id} action={action} allButtonsInGroup={allButtonIds} />;
        })}
      </div>
    )}
  </div>
);

const VideoListWithEditRenderer: React.FC<{ msg: VideoListWithEditMessage }> = ({ msg }) => {
  const { isInteractive, onUserAction, clickedButtons, markButtonClicked, triggerNextMessage } = useInteraction();
  const [editingVideo, setEditingVideo] = useState<string | null>(null);
  const [editorSettings, setEditorSettings] = useState({
    transitionStyle: '淡入淡出',
    subtitleStyle: '医学蓝',
    subtitlePosition: '底部居中',
    subtitleSize: '中',
  });
  
  const isSkipped = clickedButtons.has('skip_edit');
  
  // 处理跳过按钮点击
  const handleSkipClick = () => {
    if (isSkipped) return;
    
    markButtonClicked('skip_edit');
    if (onUserAction) {
      onUserAction('确认，进入多尺寸延展');
    }
    if (triggerNextMessage) {
      setTimeout(() => triggerNextMessage(), 500);
    }
  };
  
  // 时间轴数据
  const timeline = [
    { id: 'tl_1', type: 'segment', label: '开场引入', duration: '15秒' },
    { id: 'tl_2', type: 'transition', label: '转场', duration: '1秒' },
    { id: 'tl_3', type: 'segment', label: '疾病定义', duration: '40秒' },
    { id: 'tl_4', type: 'transition', label: '转场', duration: '1秒' },
    { id: 'tl_5', type: 'segment', label: '代偿机制', duration: '37秒' },
    { id: 'tl_6', type: 'transition', label: '转场', duration: '1秒' },
    { id: 'tl_7', type: 'segment', label: '临床意义', duration: '22秒' },
    { id: 'tl_8', type: 'ending', label: '品牌结尾', duration: '3秒' },
  ];
  
  const editingVideoData = msg.videos.find(v => v.id === editingVideo);
  
  return (
    <div className="space-y-4">
      <MarkdownText text={msg.content} />
      
      <div className="space-y-3">
        {msg.videos.map((video, idx) => (
          <div key={video.id} className="rounded-xl overflow-hidden" style={cardStyle}>
            <div className="flex items-stretch">
              {/* 视频缩略图 */}
              <div className="w-48 aspect-video bg-gradient-to-br from-gray-800 to-gray-900 flex-shrink-0 flex items-center justify-center relative overflow-hidden">
                {video.thumbnailUrl ? (
                  <img 
                    src={video.thumbnailUrl} 
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-4xl">🎬</span>
                )}
                <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  {video.duration}
                </div>
              </div>
              
              {/* 视频信息 */}
              <div className="flex-1 p-4 flex flex-col justify-between">
                <div>
                  <div className="text-sm text-gray-500 mb-1">视频 {idx + 1}</div>
                  <div className="font-semibold text-gray-800">{video.title}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    {video.format} · {video.duration}
                  </div>
                </div>
              </div>
              
              {/* 编辑按钮 */}
              <div className="flex items-center px-4 border-l border-gray-100">
                <button 
                  onClick={() => setEditingVideo(video.id)}
                  disabled={isSkipped}
                  className={`px-4 py-2 rounded-xl font-medium transition-colors flex items-center gap-2 ${
                    isSkipped 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-lilly-100 text-lilly-600 hover:bg-lilly-200'
                  }`}
                >
                  <span>✏️</span>
                  编辑
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* 跳过按钮 */}
      <div className="flex gap-3 flex-wrap">
        <button
          onClick={handleSkipClick}
          disabled={isSkipped}
          className={`px-5 py-2.5 rounded-xl font-medium transition-all duration-300 flex items-center gap-2 ${
            isSkipped
              ? 'bg-green-100 text-green-700 border border-green-300 cursor-default'
              : 'bg-white/60 hover:bg-white/80 border border-white/50 text-gray-700 cursor-pointer'
          }`}
        >
          {isSkipped ? <span>✓</span> : <span>⏭️</span>}
          {isSkipped ? '✓ 已跳过' : '跳过编辑，直接延展'}
        </button>
      </div>
      
      {/* 全屏编辑弹窗 - 使用 Portal 渲染到 body */}
      {editingVideo && editingVideoData && createPortal(
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-8"
          onClick={() => setEditingVideo(null)}
        >
          {/* 背景遮罩 */}
          <div 
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            style={{ animation: "fadeIn 0.2s ease-out" }}
          />
          
          {/* 弹窗内容 */}
          <div 
            className="relative w-full max-w-5xl max-h-[90vh] overflow-auto rounded-2xl"
            style={{
              background: "hsla(0, 0%, 10%, 0.95)",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)",
              animation: "scaleIn 0.2s ease-out",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 关闭按钮 */}
            <button
              onClick={() => setEditingVideo(null)}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <span className="text-xl">✕</span>
            </button>
            
            {/* 视频标题 */}
            <div className="absolute top-4 left-4 z-10 flex items-center gap-3">
              <span 
                className="px-3 py-1.5 rounded-full text-sm font-bold text-white"
                style={{ background: "hsl(5, 75%, 50%)" }}
              >
                {editingVideoData.format}
              </span>
              <span className="text-white font-medium">
                {editingVideoData.title}
              </span>
            </div>
            
            {/* 视频预览区 */}
            <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center relative overflow-hidden">
              {editingVideoData.thumbnailUrl ? (
                <img 
                  src={editingVideoData.thumbnailUrl} 
                  alt={editingVideoData.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-8xl opacity-50">🎬</span>
              )}
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <span className="text-6xl drop-shadow-lg cursor-pointer hover:scale-110 transition-transform">▶️</span>
              </div>
              <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-1 rounded-lg text-sm">
                {editingVideoData.duration}
              </div>
            </div>
            
            {/* 时间线 */}
            <div className="p-5 border-t border-white/10">
              <div className="text-xs text-white/50 mb-3 font-medium">时间轴</div>
              <div className="flex gap-1 h-14">
                {timeline.map((item) => (
                  <div 
                    key={item.id}
                    className={`flex-1 rounded-lg flex flex-col items-center justify-center text-xs transition-all hover:scale-105
                      ${item.type === 'ending' ? 'bg-blue-500/30 text-blue-300 border border-blue-500/30' :
                        item.type === 'transition' ? 'bg-yellow-500/30 text-yellow-300 border border-yellow-500/30' :
                        'bg-lilly-500/30 text-lilly-300 border border-lilly-500/30'}
                    `}
                  >
                    <span className="font-medium truncate px-1">{item.label}</span>
                    <span className="text-[10px] opacity-70">{item.duration}</span>
                  </div>
                ))}
              </div>
            </div>
            
            {/* 编辑设置 */}
            <div className="p-5 border-t border-white/10">
              <div className="text-white font-semibold mb-4">编辑设置</div>
              
              <div className="grid grid-cols-2 gap-4">
                {/* 转场动画 */}
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="text-white/50 text-xs mb-2">转场动画</div>
                  <select 
                    value={editorSettings.transitionStyle}
                    onChange={(e) => setEditorSettings(prev => ({ ...prev, transitionStyle: e.target.value }))}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:border-lilly-500"
                  >
                    <option className="bg-gray-800">淡入淡出</option>
                    <option className="bg-gray-800">滑动切换</option>
                    <option className="bg-gray-800">缩放过渡</option>
                    <option className="bg-gray-800">闪白过渡</option>
                    <option className="bg-gray-800">无转场</option>
                  </select>
                </div>
                
                {/* 字幕样式 */}
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="text-white/50 text-xs mb-2">字幕样式</div>
                  <select 
                    value={editorSettings.subtitleStyle}
                    onChange={(e) => setEditorSettings(prev => ({ ...prev, subtitleStyle: e.target.value }))}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:border-lilly-500"
                  >
                    <option className="bg-gray-800">医学蓝</option>
                    <option className="bg-gray-800">纯白</option>
                    <option className="bg-gray-800">渐变蓝</option>
                    <option className="bg-gray-800">黑底白字</option>
                    <option className="bg-gray-800">无字幕</option>
                  </select>
                </div>
                
                {/* 字幕位置 */}
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="text-white/50 text-xs mb-2">字幕位置</div>
                  <select 
                    value={editorSettings.subtitlePosition}
                    onChange={(e) => setEditorSettings(prev => ({ ...prev, subtitlePosition: e.target.value }))}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:border-lilly-500"
                  >
                    <option className="bg-gray-800">底部居中</option>
                    <option className="bg-gray-800">底部左对齐</option>
                    <option className="bg-gray-800">顶部居中</option>
                  </select>
                </div>
                
                {/* 字幕大小 */}
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <div className="text-white/50 text-xs mb-2">字幕大小</div>
                  <select 
                    value={editorSettings.subtitleSize}
                    onChange={(e) => setEditorSettings(prev => ({ ...prev, subtitleSize: e.target.value }))}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:border-lilly-500"
                  >
                    <option className="bg-gray-800">小</option>
                    <option className="bg-gray-800">中</option>
                    <option className="bg-gray-800">大</option>
                  </select>
                </div>
              </div>
              
              {/* 背景音乐 */}
              <div className="mt-4 p-4 bg-white/5 rounded-xl border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-white/50 text-xs mb-1">背景音乐</div>
                  <div className="text-white/70 text-sm">无背景音乐</div>
                </div>
                <span className="text-2xl opacity-50">🔇</span>
              </div>
            </div>
            
            {/* 底部操作按钮 */}
            <div className="p-5 border-t border-white/10 flex items-center justify-between">
              <button
                onClick={() => setEditorSettings({
                  transitionStyle: '淡入淡出',
                  subtitleStyle: '医学蓝',
                  subtitlePosition: '底部居中',
                  subtitleSize: '中',
                })}
                className="px-4 py-2 text-white/60 hover:text-white transition-colors text-sm"
              >
                恢复默认
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => setEditingVideo(null)}
                  className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => setEditingVideo(null)}
                  className="px-5 py-2.5 bg-lilly-500 hover:bg-lilly-600 text-white rounded-xl font-medium transition-colors flex items-center gap-2 shadow-lg shadow-lilly-500/30"
                >
                  <span>💾</span>
                  保存修改
                </button>
              </div>
            </div>
          </div>
          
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
        </div>,
        document.body
      )}
    </div>
  );
};

const VideoEditorRenderer: React.FC<{ msg: VideoEditorMessage }> = ({ msg }) => (
  <div className="space-y-4">
    <div className="rounded-2xl overflow-hidden" style={cardStyle}>
      {/* 视频预览区 */}
      <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center relative">
        <span className="text-6xl">▶️</span>
        <div className="absolute top-4 left-4 bg-black/60 text-white px-3 py-1 rounded-lg text-sm">
          {msg.videoTitle}
        </div>
        <div className="absolute bottom-4 right-4 bg-black/60 text-white px-2 py-1 rounded text-xs">
          {msg.format}
        </div>
      </div>
      
      {/* 时间线 */}
      <div className="p-4 bg-gray-50 border-t border-gray-100">
        <div className="text-xs text-gray-500 mb-2">时间轴</div>
        <div className="flex gap-1 h-12">
          {msg.timeline.map((item) => (
            <div 
              key={item.id}
              className={`flex-1 rounded-lg flex flex-col items-center justify-center text-xs
                ${item.type === 'opening' ? 'bg-purple-100 text-purple-600' :
                  item.type === 'ending' ? 'bg-blue-100 text-blue-600' :
                  item.type === 'transition' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-lilly-100 text-lilly-600'}
              `}
            >
              <span className="font-medium truncate px-1">{item.label}</span>
              <span className="text-[10px] opacity-70">{item.duration}</span>
            </div>
          ))}
        </div>
      </div>
      
      {/* 设置面板 */}
      <div className="p-4 space-y-4">
        <div className="font-semibold text-gray-700">编辑设置</div>
        
        <div className="grid grid-cols-2 gap-4">
          {/* 转场动画（新字段） */}
          {msg.settings.transitionStyle && (
            <div>
              <div className="text-xs text-gray-400 mb-2">转场动画</div>
              <select className="w-full p-2 rounded-lg bg-gray-50 border border-gray-200 text-sm">
                {msg.settings.transitionStyle.options.map(opt => (
                  <option key={opt} value={opt} selected={opt === msg.settings.transitionStyle!.current}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          )}
          
          {/* 字幕样式 */}
          <div>
            <div className="text-xs text-gray-400 mb-2">字幕样式</div>
            <select className="w-full p-2 rounded-lg bg-gray-50 border border-gray-200 text-sm">
              {msg.settings.subtitleStyle.options.map(opt => (
                <option key={opt} value={opt} selected={opt === msg.settings.subtitleStyle.current}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
          
          {/* 字幕位置（新字段） */}
          {msg.settings.subtitlePosition && (
            <div>
              <div className="text-xs text-gray-400 mb-2">字幕位置</div>
              <select className="w-full p-2 rounded-lg bg-gray-50 border border-gray-200 text-sm">
                {msg.settings.subtitlePosition.options.map(opt => (
                  <option key={opt} value={opt} selected={opt === msg.settings.subtitlePosition!.current}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          )}
          
          {/* 字幕大小（新字段） */}
          {msg.settings.subtitleSize && (
            <div>
              <div className="text-xs text-gray-400 mb-2">字幕大小</div>
              <select className="w-full p-2 rounded-lg bg-gray-50 border border-gray-200 text-sm">
                {msg.settings.subtitleSize.options.map(opt => (
                  <option key={opt} value={opt} selected={opt === msg.settings.subtitleSize!.current}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          )}
          
          {/* 背景音乐 */}
          <div>
            <div className="text-xs text-gray-400 mb-2">背景音乐</div>
            <select className="w-full p-2 rounded-lg bg-gray-50 border border-gray-200 text-sm">
              {msg.settings.bgm.options.map(opt => (
                <option key={opt} value={opt} selected={opt === msg.settings.bgm.current}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {/* 音量滑块（仅当有背景音乐时显示） */}
        {msg.settings.bgm.current !== '无背景音乐' && msg.settings.bgm.volume > 0 && (
          <div>
            <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
              <span>音量</span>
              <span>{msg.settings.bgm.volume}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={msg.settings.bgm.volume}
              className="w-full"
            />
          </div>
        )}
      </div>
    </div>
    
    <div className="flex gap-3 flex-wrap">
      {msg.actions.map(action => {
        const allButtonIds = msg.actions.map(a => a.id);
        return <ActionButton key={action.id} action={action} allButtonsInGroup={allButtonIds} />;
      })}
    </div>
  </div>
);

const FinalOutputRenderer: React.FC<{ msg: FinalOutputMessage }> = ({ msg }) => (
  <div className="space-y-4">
    <MarkdownText text={msg.content} />
    
    {/* 任务信息 */}
    <div className="rounded-2xl p-4" style={cardStyle}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="text-xs text-gray-400">任务单号</div>
          <div className="font-bold text-lg">{msg.taskId}</div>
        </div>
        <div className="text-right">
          <div className="text-xs text-gray-400">MRL文档号</div>
          <div className="font-medium text-lilly-600">{msg.mrlDocumentId}</div>
        </div>
      </div>
      <div className="text-sm text-gray-500">
        有效期：{msg.validPeriod.from} 至 {msg.validPeriod.to}
      </div>
    </div>
    
    {/* 渠道输出 */}
    {msg.outputs.map((channel) => (
      <div key={channel.channel} className="rounded-2xl overflow-hidden" style={cardStyle}>
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex items-center gap-2">
          <span className="text-xl">{channel.channelIcon}</span>
          <span className="font-semibold">{channel.channel}</span>
          <span className="text-sm text-gray-400">({channel.videos.length} 条)</span>
        </div>
        <div className="p-4 space-y-2">
          {channel.videos.map((video) => (
            <div key={video.id} className="flex items-center justify-between p-3 rounded-xl bg-white/50 hover:bg-white transition-colors">
              <div className="flex items-center gap-3">
                {video.thumbnailUrl ? (
                  <div className="w-14 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    <img 
                      src={video.thumbnailUrl} 
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">▶️</div>
                )}
                <div>
                  <div className="font-medium text-sm">{video.title}</div>
                  <div className="text-xs text-gray-400">{video.duration} · {video.format}</div>
                </div>
              </div>
              <button className="px-3 py-1.5 bg-lilly-100 text-lilly-600 rounded-lg text-sm font-medium hover:bg-lilly-200 transition-colors">
                下载
              </button>
            </div>
          ))}
        </div>
      </div>
    ))}
    
    {/* 附件 */}
    <div className="rounded-2xl p-4" style={cardStyle}>
      <div className="text-sm font-medium text-gray-600 mb-3">附件文档</div>
      <div className="grid grid-cols-2 gap-2">
        {msg.attachments.map((att, i) => (
          <button key={i} className="flex items-center gap-3 p-3 rounded-xl bg-white/50 hover:bg-white transition-colors text-left">
            <span className="text-xl">{att.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium truncate">{att.name}</div>
              <div className="text-xs text-gray-400">{att.type.toUpperCase()}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
    
    <div className="flex gap-3 flex-wrap">
      {msg.actions.map(action => {
        const allButtonIds = msg.actions.map(a => a.id);
        return <ActionButton key={action.id} action={action} allButtonsInGroup={allButtonIds} />;
      })}
    </div>
  </div>
);

const CompleteRenderer: React.FC<{ msg: CompleteMessage }> = ({ msg }) => (
  <div className="space-y-6 text-center">
    <div className="text-6xl">🎉</div>
    <MarkdownText text={msg.content} className="text-lg" />
    
    {/* 统计信息 */}
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div className="rounded-2xl p-4" style={cardStyle}>
        <div className="text-3xl font-bold text-lilly-600">{msg.stats.totalVideos}</div>
        <div className="text-sm text-gray-500">条视频</div>
      </div>
      <div className="rounded-2xl p-4" style={cardStyle}>
        <div className="text-3xl font-bold text-lilly-600">{msg.stats.channels.length}</div>
        <div className="text-sm text-gray-500">种尺寸</div>
      </div>
      <div className="rounded-2xl p-4" style={cardStyle}>
        <div className="text-xl font-bold text-lilly-600">{msg.stats.totalDuration}</div>
        <div className="text-sm text-gray-500">总时长</div>
      </div>
      <div className="rounded-2xl p-4" style={cardStyle}>
        <div className="text-xl font-bold text-lilly-600">{msg.stats.processingTime}</div>
        <div className="text-sm text-gray-500">处理耗时</div>
      </div>
    </div>
    
    {/* 后续操作 */}
    <div className="flex flex-wrap justify-center gap-4">
      {msg.nextActions.map((action) => (
        <button 
          key={action.id}
          className="flex flex-col items-center gap-2 p-6 rounded-2xl min-w-[140px] transition-all hover:scale-105"
          style={cardStyle}
        >
          <span className="text-3xl">{action.icon}</span>
          <span className="font-semibold">{action.label}</span>
          {action.description && (
            <span className="text-xs text-gray-500">{action.description}</span>
          )}
        </button>
      ))}
    </div>
  </div>
);

// ==================== 主组件 ====================

interface ConversationMessageProps {
  message: MessageType;
}

export const ConversationMessageRenderer: React.FC<ConversationMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';
  
  // 根据消息类型渲染内容
  const renderContent = () => {
    switch (message.type) {
      case 'text':
        return <TextMessageRenderer msg={message as TextMessage} />;
      case 'text_with_options':
        return <TextWithOptionsRenderer msg={message as TextWithOptionsMessage} />;
      case 'direction_confirm':
        return <DirectionConfirmRenderer msg={message as DirectionConfirmMessage} />;
      case 'search_loading':
        return <SearchLoadingRenderer msg={message as SearchLoadingMessage} />;
      case 'video_recommend':
        return <VideoRecommendRenderer msg={message as VideoRecommendMessage} />;
      case 'form_input':
        return <FormInputRenderer msg={message as FormInputMessage} />;
      case 'task_card':
        return <TaskCardRenderer msg={message as TaskCardMessage} />;
      case 'progress':
        return <ProgressRenderer msg={message as ProgressMessage} />;
      case 'video_plan':
        return <VideoPlanRenderer msg={message as VideoPlanMessage} />;
      case 'review_result':
        return <ReviewResultRenderer msg={message as ReviewResultMessage} />;
      case 'video_preview':
        return <VideoPreviewRenderer msg={message as VideoPreviewMessage} />;
      case 'format_select':
        return <FormatSelectRenderer msg={message as FormatSelectMessage} />;
      case 'video_gallery':
        return <VideoGalleryRenderer msg={message as VideoGalleryMessage} />;
      case 'video_list_with_edit':
        return <VideoListWithEditRenderer msg={message as VideoListWithEditMessage} />;
      case 'video_editor':
        return <VideoEditorRenderer msg={message as VideoEditorMessage} />;
      case 'final_output':
        return <FinalOutputRenderer msg={message as FinalOutputMessage} />;
      case 'complete':
        return <CompleteRenderer msg={message as CompleteMessage} />;
      default:
        return <div className="text-gray-500">[未知消息类型]</div>;
    }
  };
  
  // 系统消息特殊样式
  if (isSystem) {
    return (
      <div className="flex justify-center mb-6 animate-slide-up">
        <div 
          className="max-w-[90%] md:max-w-[80%] px-6 py-4 rounded-2xl text-sm"
          style={{
            background: 'hsla(220, 20%, 95%, 0.8)',
            backdropFilter: 'blur(12px)',
            border: '1px solid hsla(220, 20%, 90%, 0.5)',
          }}
        >
          {renderContent()}
        </div>
      </div>
    );
  }
  
  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6 animate-slide-up group`}>
      <div className={`flex max-w-[90%] md:max-w-[85%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        <div
          className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center mt-1"
          style={isUser ? {
            background: 'hsla(5, 75%, 50%, 0.85)',
            backdropFilter: 'blur(12px)',
            border: '1px solid hsla(0, 0%, 100%, 0.15)',
            boxShadow: '0 2px 8px hsla(5, 75%, 48%, 0.3)',
            color: 'white',
          } : {
            background: 'hsla(0, 0%, 100%, 0.55)',
            backdropFilter: 'blur(12px)',
            border: '1px solid hsla(0, 0%, 100%, 0.35)',
            boxShadow: '0 2px 8px hsla(0, 0%, 0%, 0.06)',
            color: 'hsl(5, 75%, 48%)',
          }}
        >
          {isUser ? <UserIcon className="w-4 h-4" /> : <SparklesIcon className="w-4 h-4" />}
        </div>

        {/* Message Content */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
          <div
            className={`px-5 py-4 rounded-2xl text-[15px] leading-relaxed relative overflow-hidden
              ${isUser ? 'rounded-tr-sm' : 'rounded-tl-sm'}
            `}
            style={isUser ? {
              background: 'hsla(5, 75%, 50%, 0.85)',
              backdropFilter: 'blur(20px) saturate(180%)',
              color: 'white',
              border: '1px solid hsla(0, 0%, 100%, 0.15)',
              boxShadow: '0 4px 12px hsla(5, 75%, 48%, 0.25)',
            } : glassStyle}
          >
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

