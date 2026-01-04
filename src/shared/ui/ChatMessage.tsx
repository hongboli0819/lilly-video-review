import React from "react";
import { Message, Role } from "@/core/types/io";
import { SparklesIcon, UserIcon } from "./Icon";

interface ChatMessageProps {
  message: Message;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === Role.USER;

  return (
    <div
      className={`flex w-full ${isUser ? "justify-end" : "justify-start"} mb-6 animate-slide-up group`}
    >
      <div className={`flex max-w-[90%] md:max-w-[85%] gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}>
        {/* Avatar - Glass style */}
        <div
          className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center mt-1"
          style={isUser ? {
            background: "hsla(5, 75%, 50%, 0.85)",
            backdropFilter: "blur(12px)",
            border: "1px solid hsla(0, 0%, 100%, 0.15)",
            boxShadow: "0 2px 8px hsla(5, 75%, 48%, 0.3)",
            color: "white",
          } : {
            background: "hsla(0, 0%, 100%, 0.55)",
            backdropFilter: "blur(12px)",
            border: "1px solid hsla(0, 0%, 100%, 0.35)",
            boxShadow: "0 2px 8px hsla(0, 0%, 0%, 0.06)",
            color: "hsl(5, 75%, 48%)",
          }}
        >
          {isUser ? <UserIcon className="w-4 h-4" /> : <SparklesIcon className="w-4 h-4" />}
        </div>

        {/* Message Content - Apple Style Glassmorphism */}
        <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
          <div
            className={`
            px-5 py-4 rounded-2xl text-[15px] leading-relaxed relative overflow-hidden transition-all duration-300
            ${isUser ? "rounded-tr-sm" : "rounded-tl-sm"}
          `}
            style={isUser ? {
              background: "hsla(5, 75%, 50%, 0.85)",
              backdropFilter: "blur(20px) saturate(180%)",
              WebkitBackdropFilter: "blur(20px) saturate(180%)",
              color: "white",
              border: "1px solid hsla(0, 0%, 100%, 0.15)",
              boxShadow: "0 4px 12px hsla(5, 75%, 48%, 0.25), inset 0 1px 0 hsla(0, 0%, 100%, 0.2)",
            } : {
              background: "hsla(0, 0%, 100%, 0.55)",
              backdropFilter: "blur(24px) saturate(180%)",
              WebkitBackdropFilter: "blur(24px) saturate(180%)",
              border: "1px solid hsla(0, 0%, 100%, 0.35)",
              boxShadow: "0 4px 12px hsla(0, 0%, 0%, 0.06), inset 0 1px 0 hsla(0, 0%, 100%, 0.35)",
            }}
          >
            {/* Glass highlight overlay - Apple style */}
            <div 
              className="absolute inset-0 pointer-events-none rounded-2xl"
              style={{
                background: isUser 
                  ? "linear-gradient(180deg, hsla(0, 0%, 100%, 0.15) 0%, transparent 30%)"
                  : "linear-gradient(180deg, hsla(0, 0%, 100%, 0.2) 0%, transparent 20%)",
              }}
            ></div>

            <div className="relative font-medium tracking-wide">
              <span className="whitespace-pre-wrap">{message.content}</span>
              {message.isStreaming && (
                <span className="inline-block ml-1.5">
                  <span className="inline-flex gap-1 h-4 items-center">
                    <span className="w-1.5 h-1.5 bg-lilly-600 rounded-full typing-dot"></span>
                    <span className="w-1.5 h-1.5 bg-lilly-600 rounded-full typing-dot"></span>
                    <span className="w-1.5 h-1.5 bg-lilly-600 rounded-full typing-dot"></span>
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

