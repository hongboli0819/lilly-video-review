/**
 * 交互式演示上下文
 * 
 * 管理演示对话的交互状态
 */

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { ConversationMessage } from '@/core/data/conversation/types';

// 按钮状态类型
export type ButtonState = 'idle' | 'clicked' | 'disabled';

// 交互式消息数据
export interface InteractiveMessage {
  message: ConversationMessage;
  isVisible: boolean;
  buttonStates: Record<string, ButtonState>;
}

// 表单数据
export interface FormData {
  durationTargets: Array<{ duration: number; quantity: number }>;
  selectedAudiences: string[];
  extras: string[];
}

// Context 类型
interface DemoContextType {
  // 消息列表
  messages: InteractiveMessage[];
  setMessages: React.Dispatch<React.SetStateAction<InteractiveMessage[]>>;
  
  // 当前显示的消息索引
  currentIndex: number;
  setCurrentIndex: React.Dispatch<React.SetStateAction<number>>;
  
  // 按钮点击处理
  handleButtonClick: (messageId: string, buttonId: string, autoReply?: string) => void;
  
  // 获取按钮状态
  getButtonState: (messageId: string, buttonId: string) => ButtonState;
  
  // 表单数据
  formData: FormData;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  
  // 表单是否已提交
  formSubmitted: boolean;
  setFormSubmitted: React.Dispatch<React.SetStateAction<boolean>>;
  
  // 添加用户消息
  addUserMessage: (content: string) => void;
  
  // 显示下一条消息
  showNextMessage: () => void;
  
  // 显示loading
  isLoading: boolean;
  setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
  
  // 重置演示
  resetDemo: () => void;
  
  // 初始化消息
  initMessages: (msgs: ConversationMessage[]) => void;
}

const DemoContext = createContext<DemoContextType | null>(null);

export const useDemoContext = () => {
  const context = useContext(DemoContext);
  if (!context) {
    throw new Error('useDemoContext must be used within a DemoProvider');
  }
  return context;
};

// 可选的 hook，不抛出错误
export const useDemoContextOptional = () => {
  return useContext(DemoContext);
};

interface DemoProviderProps {
  children: ReactNode;
}

export const DemoProvider: React.FC<DemoProviderProps> = ({ children }) => {
  const [messages, setMessages] = useState<InteractiveMessage[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    durationTargets: [],
    selectedAudiences: [],
    extras: [],
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 初始化消息
  const initMessages = useCallback((msgs: ConversationMessage[]) => {
    const interactiveMessages: InteractiveMessage[] = msgs.map((msg, idx) => ({
      message: msg,
      isVisible: idx === 0, // 只显示第一条
      buttonStates: {},
    }));
    setMessages(interactiveMessages);
    setCurrentIndex(0);
    setFormSubmitted(false);
    setFormData({
      durationTargets: [],
      selectedAudiences: [],
      extras: [],
    });
  }, []);

  // 获取按钮状态
  const getButtonState = useCallback((messageId: string, buttonId: string): ButtonState => {
    const msg = messages.find(m => m.message.id === messageId);
    if (!msg) return 'idle';
    return msg.buttonStates[buttonId] || 'idle';
  }, [messages]);

  // 添加用户消息
  const addUserMessage = useCallback((content: string) => {
    const userMsg: ConversationMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      timestamp: Date.now(),
      type: 'text',
      content,
    } as ConversationMessage;

    const interactiveMsg: InteractiveMessage = {
      message: userMsg,
      isVisible: true,
      buttonStates: {},
    };

    setMessages(prev => {
      // 找到当前显示的最后一条消息的位置
      const visibleMessages = prev.filter(m => m.isVisible);
      const lastVisibleIndex = prev.findIndex(m => m === visibleMessages[visibleMessages.length - 1]);
      
      // 在最后一条可见消息后插入用户消息
      const newMessages = [...prev];
      newMessages.splice(lastVisibleIndex + 1, 0, interactiveMsg);
      return newMessages;
    });
  }, []);

  // 显示下一条消息
  const showNextMessage = useCallback(() => {
    setMessages(prev => {
      const nextHiddenIndex = prev.findIndex(m => !m.isVisible);
      if (nextHiddenIndex === -1) return prev;
      
      return prev.map((msg, idx) => 
        idx === nextHiddenIndex ? { ...msg, isVisible: true } : msg
      );
    });
    setCurrentIndex(prev => prev + 1);
  }, []);

  // 按钮点击处理
  const handleButtonClick = useCallback((messageId: string, buttonId: string, autoReply?: string) => {
    // 更新按钮状态
    setMessages(prev => prev.map(msg => {
      if (msg.message.id === messageId) {
        // 将当前消息的所有按钮设为 disabled，被点击的设为 clicked
        const newButtonStates: Record<string, ButtonState> = {};
        
        // 获取消息中的所有按钮
        const msgData = msg.message as any;
        const actions = msgData.actions || [];
        const options = msgData.options || [];
        
        [...actions, ...options].forEach((item: any) => {
          newButtonStates[item.id] = item.id === buttonId ? 'clicked' : 'disabled';
        });
        
        return { ...msg, buttonStates: newButtonStates };
      }
      return msg;
    }));

    // 如果有自动回复，添加用户消息
    if (autoReply) {
      setTimeout(() => {
        addUserMessage(autoReply);
        
        // 显示 loading，然后显示下一条消息
        setIsLoading(true);
        setTimeout(() => {
          setIsLoading(false);
          showNextMessage();
        }, 2000);
      }, 300);
    }
  }, [addUserMessage, showNextMessage]);

  // 重置演示
  const resetDemo = useCallback(() => {
    setMessages([]);
    setCurrentIndex(0);
    setFormSubmitted(false);
    setFormData({
      durationTargets: [],
      selectedAudiences: [],
      extras: [],
    });
    setIsLoading(false);
  }, []);

  const value: DemoContextType = {
    messages,
    setMessages,
    currentIndex,
    setCurrentIndex,
    handleButtonClick,
    getButtonState,
    formData,
    setFormData,
    formSubmitted,
    setFormSubmitted,
    addUserMessage,
    showNextMessage,
    isLoading,
    setIsLoading,
    resetDemo,
    initMessages,
  };

  return (
    <DemoContext.Provider value={value}>
      {children}
    </DemoContext.Provider>
  );
};

