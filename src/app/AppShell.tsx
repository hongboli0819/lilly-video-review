import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Sidebar } from "@/shared/ui/Sidebar";
import { ChatMessage } from "@/shared/ui/ChatMessage";
import { ConversationMessageRenderer, InteractionProvider } from "@/shared/ui/ConversationMessage";
import { SunIcon, MoonIcon, SparklesIcon, SendIcon, PanelLeftIcon } from "@/shared/ui/Icon";
import { Message, Role, ChatSession } from "@/core/types/io";
import { fullConversationMessages, ConversationMessage } from "@/core/data/conversation";

interface AppShellProps {
  children?: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [brightness, setBrightness] = useState(100);
  const [showBrightnessPanel, setShowBrightnessPanel] = useState(false);
  
  // 预设的完整对话会话ID
  const DEMO_SESSION_ID = 'demo_full_conversation';
  
  // 过滤掉中间loading类型的消息，只保留实际对话内容
  const filteredDemoMessages: ConversationMessage[] = fullConversationMessages.filter(
    msg => msg.type !== 'progress' && msg.type !== 'search_loading'
  );
  
  // 预设的完整对话会话
  const demoSession: ChatSession = {
    id: DEMO_SESSION_ID,
    title: '我想做一些关于替尔泊肽在肥胖管理方面的内容',
    messages: [],
    createdAt: 1735714200000,
  };
  
  // 聊天相关状态
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([demoSession]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // 交互式演示相关状态
  const [displayedMessages, setDisplayedMessages] = useState<ConversationMessage[]>([]);
  const [currentMsgIndex, setCurrentMsgIndex] = useState(0);
  const [showLoading, setShowLoading] = useState(false);
  const [isInteractiveMode, setIsInteractiveMode] = useState(true); // 是否为交互模式
  
  // 是否正在查看演示对话
  const isViewingDemo = currentSessionId === DEMO_SESSION_ID;
  
  // 需要自动继续的消息类型（不需要用户交互，显示后自动延迟继续）
  const autoProgressTypes = ['review_result', 'progress'];
  
  // 检查消息是否需要自动继续
  const shouldAutoProgress = useCallback((msg: ConversationMessage): boolean => {
    // review_result 和 progress 类型需要自动继续
    if (autoProgressTypes.includes(msg.type)) {
      return true;
    }
    return false;
  }, []);
  
  // 获取下一批需要显示的消息（直到遇到需要用户操作的消息）
  const getNextAgentMessages = useCallback((startIndex: number): ConversationMessage[] => {
    const result: ConversationMessage[] = [];
    let i = startIndex;
    
    while (i < filteredDemoMessages.length) {
      const msg = filteredDemoMessages[i];
      
      // 如果是用户消息，停止（等待用户点击按钮生成）
      if (msg.role === 'user') {
        break;
      }
      
      result.push(msg);
      i++;
      
      // 如果这条消息有 actions（按钮）且不是自动继续类型，停止等待用户点击
      if (msg.type !== 'text' && 'actions' in msg && msg.actions && msg.actions.length > 0) {
        // 但如果是 review_result 类型，不停止，继续自动进行
        if (!autoProgressTypes.includes(msg.type)) {
          break;
        }
      }
    }
    
    return result;
  }, [filteredDemoMessages]);
  
  // 处理用户按钮点击后的回调
  const handleUserAction = useCallback((userMessage: string) => {
    // 创建用户消息
    const userMsg = {
      id: `user_action_${Date.now()}`,
      role: 'user' as const,
      type: 'text' as const,
      content: userMessage,
      timestamp: Date.now(),
      phase: 0,
    };
    
    // 添加用户消息
    setDisplayedMessages(prev => [...prev, userMsg as unknown as ConversationMessage]);
  }, []);
  
  // 触发下一批消息（在用户消息添加后调用）
  const triggerNextMessages = useCallback(() => {
    // 跳过已经显示过的和用户生成的消息
    let nextIndex = currentMsgIndex;
    
    // 跳过当前可能的用户原始消息
    while (nextIndex < filteredDemoMessages.length && filteredDemoMessages[nextIndex].role === 'user') {
      nextIndex++;
    }
    
    if (nextIndex >= filteredDemoMessages.length) {
      return;
    }
    
    // 显示 loading
    setShowLoading(true);
    
    // 延迟后显示下一批 agent 消息
    setTimeout(() => {
      setShowLoading(false);
      const nextMsgs = getNextAgentMessages(nextIndex);
      if (nextMsgs.length > 0) {
        setDisplayedMessages(prev => [...prev, ...nextMsgs]);
        setCurrentMsgIndex(nextIndex + nextMsgs.length);
      }
    }, 2000);
  }, [currentMsgIndex, filteredDemoMessages, getNextAgentMessages, displayedMessages.length]);
  
  // 自动继续效果：检测最后一条消息是否需要自动继续
  useEffect(() => {
    if (!isViewingDemo || displayedMessages.length === 0 || showLoading) return;
    
    const lastMsg = displayedMessages[displayedMessages.length - 1];
    
    // 检查是否需要自动继续
    if (shouldAutoProgress(lastMsg) && currentMsgIndex < filteredDemoMessages.length) {
      // 检查下一条消息是否是用户消息
      let nextIdx = currentMsgIndex;
      while (nextIdx < filteredDemoMessages.length && filteredDemoMessages[nextIdx].role === 'user') {
        nextIdx++;
      }
      
      if (nextIdx < filteredDemoMessages.length) {
        // 延迟10秒后自动继续
        const timer = setTimeout(() => {
          setShowLoading(true);
          
          // 再延迟2秒显示下一批消息
          setTimeout(() => {
            setShowLoading(false);
            const nextMsgs = getNextAgentMessages(nextIdx);
            if (nextMsgs.length > 0) {
              setDisplayedMessages(prev => [...prev, ...nextMsgs]);
              setCurrentMsgIndex(nextIdx + nextMsgs.length);
            }
          }, 2000);
        }, 8000); // 8秒后开始loading（总共约10秒）
        
        return () => clearTimeout(timer);
      }
    }
  }, [displayedMessages, currentMsgIndex, filteredDemoMessages, isViewingDemo, showLoading, shouldAutoProgress, getNextAgentMessages]);
  
  // 处理演示模式下的用户输入
  const handleDemoInput = useCallback(() => {
    if (!input.trim() || showLoading) return;
    
    const userMessage = input.trim();
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    
    // 创建用户消息
    const userMsg = {
      id: `user_input_${Date.now()}`,
      role: 'user' as const,
      type: 'text' as const,
      content: userMessage,
      timestamp: Date.now(),
      phase: 0,
    };
    
    // 添加用户消息
    setDisplayedMessages(prev => [...prev, userMsg as unknown as ConversationMessage]);
    
    // 触发下一批消息
    triggerNextMessages();
  }, [input, showLoading, triggerNextMessages]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [input]);

  const handleNewChat = () => {
    setCurrentSessionId(null);
    setMessages([]);
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handleSelectSession = (sessionId: string) => {
    // 保存当前会话消息
    if (currentSessionId && messages.length > 0) {
      setChatSessions((prev) =>
        prev.map((session) =>
          session.id === currentSessionId ? { ...session, messages } : session
        )
      );
    }
    
    // 加载选中的会话
    const session = chatSessions.find((s) => s.id === sessionId);
    if (session) {
      setCurrentSessionId(sessionId);
      setMessages(session.messages);
    }
    
    // 如果选择的是演示对话，直接显示全部消息
    if (sessionId === DEMO_SESSION_ID) {
      setIsInteractiveMode(false);
      setDisplayedMessages(filteredDemoMessages);
      setCurrentMsgIndex(filteredDemoMessages.length);
      setShowLoading(false);
    }
    
    // 如果当前不在对话页面（如在素材库或规则管理页面），导航回对话页面
    if (location.pathname !== '/app') {
      navigate('/app');
    }
    
    if (window.innerWidth < 768) {
      setSidebarOpen(false);
    }
  };

  const handleDeleteSession = (sessionId: string) => {
    setChatSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (currentSessionId === sessionId) {
      setCurrentSessionId(null);
      setMessages([]);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: Role.USER,
      content: input.trim(),
      timestamp: Date.now(),
    };

    const messageContent = input.trim();
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    // 创建新 session 如果不存在
    let sessionId = currentSessionId;
    if (!sessionId) {
      sessionId = Date.now().toString();
      const newSession: ChatSession = {
        id: sessionId,
        title: messageContent.slice(0, 30) + (messageContent.length > 30 ? "..." : ""),
        messages: [userMessage],
        createdAt: Date.now(),
      };
      
      setChatSessions((prev) => [newSession, ...prev]);
      setCurrentSessionId(sessionId);
      setMessages([userMessage]);
    } else {
      setMessages((prev) => [...prev, userMessage]);
    }

    setIsLoading(true);

    const aiMessageId = (Date.now() + 1).toString();
    const aiMessage: Message = {
      id: aiMessageId,
      role: Role.MODEL,
      content: "",
      timestamp: Date.now(),
      isStreaming: true,
    };

    setMessages((prev) => [...prev, aiMessage]);

    // 模拟 AI 响应
    const responses = [
      "您好！我是 Lilly AI，很高兴为您服务。Health Above All！",
      "这是一个很好的问题。让我为您详细解答...",
      "感谢您的咨询。我会尽力帮助您解决这个问题。",
      "我理解您的需求。让我来帮您分析一下...",
    ];
    const response = responses[Math.floor(Math.random() * responses.length)];
    
    // 模拟打字效果
    let currentText = "";
    for (let i = 0; i < response.length; i++) {
      await new Promise((r) => setTimeout(r, 30));
      currentText += response[i];
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === aiMessageId ? { ...msg, content: currentText } : msg
        )
      );
    }

    setIsLoading(false);
    setMessages((prev) =>
      prev.map((msg) => (msg.id === aiMessageId ? { ...msg, isStreaming: false } : msg))
    );

    // 同步到 session
    setChatSessions((prev) =>
      prev.map((session) =>
        session.id === sessionId
          ? { ...session, messages: [...session.messages.filter(m => m.id !== aiMessageId), { ...aiMessage, content: response, isStreaming: false }] }
          : session
      )
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-screen overflow-hidden font-sans relative bg-gradient-to-br from-lilly-100 via-lilly-50 to-lilly-200">
      {/* ===== 动态背景 - 纯流动效果 ===== */}
      <div
        className="fixed inset-0 z-0 overflow-hidden transition-all duration-300"
        style={{ filter: `brightness(${brightness}%)` }}
      >
        {/* 基础白色/浅粉背景 */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, hsl(0 0% 100%) 0%, hsl(5 40% 96%) 50%, hsl(0 0% 98%) 100%)',
          }}
        />

        {/* 呼吸光晕层 1 - 左上区域 */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 50% 45% at 0% 0%, hsl(5 75% 55% / 0.2) 0%, transparent 70%)',
            animation: 'breathe1 8s ease-in-out infinite',
          }}
        />
        {/* 呼吸光晕层 2 - 右下区域 */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 45% 50% at 100% 90%, hsl(5 65% 58% / 0.18) 0%, transparent 70%)',
            animation: 'breathe2 10s ease-in-out infinite',
          }}
        />
        {/* 呼吸光晕层 3 - 左下区域 */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 40% 40% at 10% 85%, hsl(5 70% 52% / 0.12) 0%, transparent 65%)',
            animation: 'breathe3 12s ease-in-out infinite',
          }}
        />
        {/* 呼吸光晕层 4 - 右上区域 */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 35% 35% at 90% 15%, hsl(5 68% 56% / 0.1) 0%, transparent 65%)',
            animation: 'breathe2 9s ease-in-out infinite',
          }}
        />

        {/* 中心区域微妙红晕 */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 60% 50% at 50% 50%, hsl(5 60% 60% / 0.06) 0%, transparent 60%)',
            animation: 'breathe1 14s ease-in-out infinite',
          }}
        />

        {/* 流动渐变层 - 水平流动 */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(90deg, transparent 10%, hsl(5 75% 55% / 0.08) 40%, hsl(5 70% 58% / 0.06) 60%, transparent 90%)',
            animation: 'flowGradient 15s ease-in-out infinite',
          }}
        />

        {/* 流动渐变层 - 斜向 */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, transparent 20%, hsl(5 65% 55% / 0.05) 45%, transparent 55%, hsl(5 70% 58% / 0.06) 80%, transparent 95%)',
            animation: 'flowDiagonal 20s ease-in-out infinite',
          }}
        />

        {/* 粒子流动效果 */}
        <div 
          className="absolute inset-0 opacity-[0.3]"
          style={{
            backgroundImage: `
              radial-gradient(hsl(5 75% 55% / 0.2) 1px, transparent 1px),
              radial-gradient(hsl(5 70% 60% / 0.12) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px, 90px 90px',
            backgroundPosition: '0 0, 25px 25px',
            animation: 'particleFlow 35s linear infinite',
          }}
        />
      </div>

      {/* 移动端侧边栏遮罩 */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-foreground/20 z-30 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ===== 亮度控制面板 ===== */}
      <div className="fixed top-4 right-4 z-50 flex items-start gap-2">
        <div
          className={`
          overflow-hidden transition-all duration-300 ease-out
          ${showBrightnessPanel ? "w-64 opacity-100" : "w-0 opacity-0"}
        `}
        >
          <div className="glass-strong rounded-2xl shadow-lg shadow-primary/20 p-4 min-w-[250px]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-foreground">亮度调节</span>
              <span className="text-xs font-bold text-lilly-600 bg-primary/20 px-2 py-1 rounded-full">
                {brightness}%
              </span>
            </div>
            <div className="flex items-center gap-3">
              <MoonIcon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <input
                type="range"
                min="50"
                max="130"
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="flex-1 h-2 bg-gradient-to-r from-muted to-primary rounded-full appearance-none cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-5
                  [&::-webkit-slider-thumb]:h-5
                  [&::-webkit-slider-thumb]:bg-card
                  [&::-webkit-slider-thumb]:border-2
                  [&::-webkit-slider-thumb]:border-primary
                  [&::-webkit-slider-thumb]:rounded-full
                  [&::-webkit-slider-thumb]:shadow-md
                  [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-webkit-slider-thumb]:transition-transform
                  [&::-webkit-slider-thumb]:hover:scale-110
                "
              />
              <SunIcon className="w-4 h-4 text-primary flex-shrink-0" />
            </div>
            <div className="flex justify-between mt-3 gap-2">
              <button
                onClick={() => setBrightness(80)}
                className="flex-1 text-xs py-1.5 px-2 bg-muted hover:bg-muted/80 rounded-lg text-muted-foreground transition-colors"
              >
                暗
              </button>
              <button
                onClick={() => setBrightness(100)}
                className="flex-1 text-xs py-1.5 px-2 bg-primary/20 hover:bg-primary/30 rounded-lg text-lilly-600 font-semibold transition-colors"
              >
                标准
              </button>
              <button
                onClick={() => setBrightness(120)}
                className="flex-1 text-xs py-1.5 px-2 bg-muted hover:bg-muted/80 rounded-lg text-muted-foreground transition-colors"
              >
                亮
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={() => setShowBrightnessPanel(!showBrightnessPanel)}
          className={`
            p-3 rounded-xl transition-all duration-300 shadow-lg
            ${
              showBrightnessPanel
                ? "bg-primary text-primary-foreground shadow-primary/40"
                : "glass text-lilly-600 hover:bg-card/80"
            }
          `}
          aria-label="Toggle Brightness"
        >
          <SunIcon className="w-5 h-5" />
        </button>
      </div>

      {/* ===== 浮动布局 ===== */}
      <div className="flex w-full h-full p-3 md:p-4 gap-3 md:gap-4 relative z-10">
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={toggleSidebar}
          onNewChat={handleNewChat}
          chatSessions={chatSessions}
          currentSessionId={currentSessionId}
          onSelectSession={handleSelectSession}
          onDeleteSession={handleDeleteSession}
        />

        {/* ===== 主内容区域 - Apple Style Glass ===== */}
        <main
          className={`
          flex-1 flex flex-col relative overflow-hidden
          rounded-3xl
          transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
        `}
          style={{
            background: "hsla(0, 0%, 100%, 0.25)",
            backdropFilter: "blur(40px) saturate(150%)",
            WebkitBackdropFilter: "blur(40px) saturate(150%)",
            border: "1px solid hsla(0, 0%, 100%, 0.2)",
            boxShadow: `
              0 8px 32px hsla(0, 0%, 0%, 0.06),
              inset 0 1px 0 hsla(0, 0%, 100%, 0.25)
            `,
          }}
        >
          {/* 玻璃高光 - Apple style top shine */}
          <div 
            className="absolute inset-0 rounded-3xl pointer-events-none"
            style={{
              background: "linear-gradient(180deg, hsla(0, 0%, 100%, 0.15) 0%, transparent 10%)",
            }}
          ></div>

          {/* 条件渲染：子组件或聊天界面 */}
          {children ? (
            /* ===== 子组件内容（如素材库） ===== */
            <div className="flex-1 flex flex-col overflow-hidden relative z-10">
              {/* Header with sidebar toggle for child pages */}
              <header className="h-14 flex items-center px-4 relative z-20 border-b border-border/40 flex-shrink-0">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className={`p-2 -ml-2 text-muted-foreground hover:text-lilly-600 hover:bg-card/50 rounded-xl transition-all ${
                    sidebarOpen ? "md:opacity-0 md:pointer-events-none" : "opacity-100"
                  }`}
                  aria-label="Toggle Menu"
                >
                  <PanelLeftIcon className="w-5 h-5" />
                </button>
              </header>
              {/* 子组件内容区域 */}
              <div className="flex-1 overflow-hidden">
                {children}
              </div>
            </div>
          ) : (
            /* ===== 聊天界面 ===== */
            <>
              {/* Header */}
              <header className="h-16 flex items-center justify-between px-4 md:px-8 relative z-20 border-b border-border/40">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className={`p-2 -ml-2 text-muted-foreground hover:text-lilly-600 hover:bg-card/50 rounded-xl transition-all ${
                      sidebarOpen ? "md:opacity-0 md:pointer-events-none" : "opacity-100"
                    }`}
                    aria-label="Toggle Menu"
                  >
                    <PanelLeftIcon className="w-5 h-5" />
                  </button>

                  {/* Model Badge */}
                  <div
                    className={`hidden md:flex items-center gap-2.5 px-4 py-2 glass rounded-full transition-all duration-500 ${
                      !sidebarOpen ? "translate-x-0" : "-translate-x-2"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse-slow shadow-[0_0_8px_hsl(var(--primary)/0.8)]"></span>
                    <span className="text-xs font-bold text-lilly-600 tracking-wider uppercase">LILLY</span>
                  </div>
                </div>
              </header>

              {/* Messages List */}
              <div className="flex-1 overflow-y-auto px-4 md:px-8 custom-scrollbar pt-8 pb-4 scroll-smooth">
                <div className="max-w-3xl mx-auto min-h-full flex flex-col">
                  {isViewingDemo ? (
                    /* ===== 交互式演示对话：使用 ConversationMessageRenderer + InteractionProvider ===== */
                    <div className="py-4">
                      {/* 对话消息 - 使用 InteractionProvider 包装 */}
                      <InteractionProvider
                        isInteractive={isInteractiveMode}
                        onUserAction={handleUserAction}
                        triggerNextMessage={triggerNextMessages}
                      >
                        {displayedMessages.map((msg) => (
                          <ConversationMessageRenderer key={msg.id} message={msg} />
                        ))}
                      </InteractionProvider>
                      
                      {/* Loading 动画 */}
                      {showLoading && (
                        <div className="flex justify-start mb-6 animate-fade-in">
                          <div className="flex max-w-[85%] gap-3">
                            <div
                              className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center mt-1"
                              style={{
                                background: 'hsla(0, 0%, 100%, 0.55)',
                                backdropFilter: 'blur(12px)',
                                border: '1px solid hsla(0, 0%, 100%, 0.35)',
                                color: 'hsl(5, 75%, 48%)',
                              }}
                            >
                              <SparklesIcon className="w-4 h-4" />
                            </div>
                            <div
                              className="px-5 py-4 rounded-2xl"
                              style={{
                                background: 'hsla(0, 0%, 100%, 0.65)',
                                backdropFilter: 'blur(24px)',
                                border: '1px solid hsla(0, 0%, 100%, 0.4)',
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <div className="flex gap-1">
                                  <span className="w-2 h-2 bg-lilly-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                  <span className="w-2 h-2 bg-lilly-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                  <span className="w-2 h-2 bg-lilly-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                                </div>
                                <span className="text-sm text-gray-500 ml-2">AI 正在思考...</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* 空状态提示 */}
                      {displayedMessages.length === 0 && !showLoading && (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                          <div className="text-6xl mb-4">🎬</div>
                          <p className="text-gray-500 mb-4">点击上方「开始演示」按钮<br/>开始交互式对话演示</p>
                        </div>
                      )}
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-center animate-fade-in px-4">
                      {/* Hero Icon */}
                      <div className="relative mb-10">
                        <div className="absolute inset-0 bg-primary rounded-3xl blur-xl opacity-50 scale-110 animate-pulse-slow"></div>
                        <div className="relative w-24 h-24 bg-primary/80 backdrop-blur-md rounded-3xl flex items-center justify-center rotate-3 transition-transform hover:rotate-6 duration-700 group shadow-lg shadow-primary/30 border border-card/40">
                          <SparklesIcon className="w-10 h-10 text-primary-foreground group-hover:scale-110 transition-transform duration-300 drop-shadow-md" />
                        </div>
                      </div>

                      <h2 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight text-foreground">Hello.</h2>
                      <p className="text-muted-foreground text-lg max-w-md mb-2">
                        I'm your AI assistant. Ask me anything in the input box below.
                      </p>
                      <p className="text-muted-foreground/70 text-sm tracking-widest" style={{ letterSpacing: "0.15em" }}>
                        Health Above All
                      </p>
                    </div>
                  ) : (
                    <div className="py-4">
                      {messages.map((msg) => (
                        <ChatMessage key={msg.id} message={msg} />
                      ))}
                    </div>
                  )}
                  <div ref={messagesEndRef} className="h-4" />
                </div>
              </div>

              {/* ===== 输入区域 - Apple Style ===== */}
              <div className="p-4 md:p-6 relative z-20">
                <div className="max-w-3xl mx-auto">
                  {isViewingDemo ? (
                    /* 演示模式下的输入框 */
                    <div className="space-y-3">
                      <div 
                        className="relative flex items-end gap-3 rounded-2xl p-2 transition-all duration-300"
                        style={{
                          background: "hsla(0, 0%, 100%, 0.55)",
                          backdropFilter: "blur(24px) saturate(180%)",
                          WebkitBackdropFilter: "blur(24px) saturate(180%)",
                          border: "1px solid hsla(0, 0%, 100%, 0.4)",
                          boxShadow: `
                            0 4px 16px hsla(0, 0%, 0%, 0.08),
                            inset 0 1px 0 hsla(0, 0%, 100%, 0.4)
                          `,
                        }}
                      >
                        {/* 玻璃高光 */}
                        <div 
                          className="absolute inset-0 rounded-2xl pointer-events-none"
                          style={{
                            background: "linear-gradient(180deg, hsla(0, 0%, 100%, 0.2) 0%, transparent 25%)",
                          }}
                        ></div>

                        <textarea
                          ref={textareaRef}
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleDemoInput();
                            }
                          }}
                          placeholder="输入任意内容继续对话..."
                          className="w-full bg-transparent border-none focus:ring-0 focus:outline-none resize-none max-h-48 text-foreground placeholder:text-muted-foreground px-4 py-3 leading-relaxed custom-scrollbar text-[15px] relative z-10"
                          rows={1}
                        />
                        <button
                          onClick={handleDemoInput}
                          disabled={!input.trim() || showLoading}
                          className={`
                            p-3 rounded-xl flex-shrink-0 mb-0.5 mr-0.5 transition-all duration-300 ease-out relative z-10
                            ${
                              input.trim() && !showLoading
                                ? "bg-primary text-primary-foreground hover:scale-105 active:scale-95 shadow-lg shadow-primary/40 font-semibold hover:bg-lilly-600"
                                : "bg-card/50 text-muted-foreground cursor-not-allowed backdrop-blur-sm"
                            }
                          `}
                        >
                          <SendIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                  <div 
                    className="relative flex items-end gap-3 rounded-2xl p-2 transition-all duration-300"
                    style={{
                      background: "hsla(0, 0%, 100%, 0.55)",
                      backdropFilter: "blur(24px) saturate(180%)",
                      WebkitBackdropFilter: "blur(24px) saturate(180%)",
                      border: "1px solid hsla(0, 0%, 100%, 0.4)",
                      boxShadow: `
                        0 4px 16px hsla(0, 0%, 0%, 0.08),
                        inset 0 1px 0 hsla(0, 0%, 100%, 0.4)
                      `,
                    }}
                  >
                    {/* 玻璃高光 - Apple style */}
                    <div 
                      className="absolute inset-0 rounded-2xl pointer-events-none"
                      style={{
                        background: "linear-gradient(180deg, hsla(0, 0%, 100%, 0.2) 0%, transparent 25%)",
                      }}
                    ></div>

                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Type a message..."
                      className="w-full bg-transparent border-none focus:ring-0 focus:outline-none resize-none max-h-48 text-foreground placeholder:text-muted-foreground px-4 py-3 leading-relaxed custom-scrollbar text-[15px] relative z-10"
                      rows={1}
                    />
                    <button
                      onClick={sendMessage}
                      disabled={!input.trim() || isLoading}
                      className={`
                        p-3 rounded-xl flex-shrink-0 mb-0.5 mr-0.5 transition-all duration-300 ease-out relative z-10
                        ${
                          input.trim() && !isLoading
                            ? "bg-primary text-primary-foreground hover:scale-105 active:scale-95 shadow-lg shadow-primary/40 font-semibold hover:bg-lilly-600"
                            : "bg-card/50 text-muted-foreground cursor-not-allowed backdrop-blur-sm"
                        }
                      `}
                    >
                      <SendIcon className="w-5 h-5" />
                    </button>
                  </div>
                  <p className="text-center text-muted-foreground text-xs mt-3">
                    LILLY can make mistakes. Consider checking important information.
                  </p>
                    </>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};
