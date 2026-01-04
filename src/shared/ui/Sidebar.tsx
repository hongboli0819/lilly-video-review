import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  SparklesIcon,
  SidebarCloseIcon,
  ChatBubbleIcon,
  PlusIcon,
  TrashIcon,
  FolderVideoIcon,
  ClipboardDocumentListIcon,
} from "./Icon";
import { ChatSession } from "@/core/types/io";

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  onNewChat: () => void;
  chatSessions: ChatSession[];
  currentSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onDeleteSession: (sessionId: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  toggleSidebar,
  onNewChat,
  chatSessions,
  currentSessionId,
  onSelectSession,
  onDeleteSession,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const isMediaLibrary = location.pathname.startsWith("/media");
  const isRulesManagement = location.pathname.startsWith("/rules");

  const handleMediaLibraryClick = () => {
    navigate("/media");
  };

  const handleRulesManagementClick = () => {
    navigate("/rules");
  };

  return (
    <div
      className={`
        ${isOpen ? "w-[280px] opacity-100" : "w-0 opacity-0 overflow-hidden"}
        md:relative fixed inset-y-0 left-0 z-40 
        flex flex-col 
        rounded-3xl
        transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
        ${isOpen ? "md:m-0" : "md:w-0 md:p-0 md:border-0"}
      `}
      style={{
        background: "hsla(5, 70%, 50%, 0.4)",
        backdropFilter: "blur(30px) saturate(150%)",
        WebkitBackdropFilter: "blur(30px) saturate(150%)",
        border: "1px solid hsla(0, 0%, 100%, 0.15)",
        boxShadow: `
          0 8px 32px hsla(0, 0%, 0%, 0.1),
          inset 0 1px 0 hsla(0, 0%, 100%, 0.15)
        `,
      }}
    >
      {/* Glossy overlay - Apple style glass effect */}
      <div 
        className="absolute inset-0 rounded-3xl pointer-events-none"
        style={{
          background: "linear-gradient(180deg, hsla(0, 0%, 100%, 0.12) 0%, transparent 30%)",
        }}
      />

      {/* Header */}
      <div className="p-5 flex items-center justify-between relative z-10 mt-1">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div 
              className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg"
              style={{
                background: "hsla(0, 0%, 100%, 0.25)",
                backdropFilter: "blur(12px)",
                border: "1px solid hsla(0, 0%, 100%, 0.2)",
              }}
            >
              <SparklesIcon className="w-5 h-5 text-white" style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.4))" }} />
            </div>
          </div>
          <h1 
            className="text-lg font-bold text-white tracking-wide font-sans"
            style={{ textShadow: "0 1px 2px rgba(0,0,0,0.6), 0 2px 6px rgba(0,0,0,0.4), 0 4px 12px rgba(0,0,0,0.2)" }}
          >LILLY AI</h1>
        </div>
        <button
          onClick={toggleSidebar}
          className="p-2 text-white hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200"
          style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.4))" }}
          aria-label="Collapse Sidebar"
        >
          <SidebarCloseIcon className="w-5 h-5" />
        </button>
      </div>

      {/* New Chat Button - Glass style */}
      <div className="px-4 mb-3 relative z-10">
        <button
          onClick={onNewChat}
          className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group font-semibold relative overflow-hidden hover:scale-[1.02] tracking-wide"
          style={{
            background: "hsla(0, 0%, 100%, 0.22)",
            backdropFilter: "blur(12px)",
            border: "1px solid hsla(0, 0%, 100%, 0.2)",
            color: "white",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />

          <PlusIcon className="w-5 h-5 transition-transform duration-500 group-hover:rotate-90 relative z-10" style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }} />
          <span className="relative z-10 font-bold" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5), 0 2px 6px rgba(0,0,0,0.3)" }}>新建对话</span>
        </button>
      </div>

      {/* Media Library Button - 素材库 */}
      <div className="px-4 mb-2 relative z-10">
        <button
          onClick={handleMediaLibraryClick}
          className={`
            w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group font-semibold relative overflow-hidden hover:scale-[1.02] tracking-wide
            ${isMediaLibrary ? "ring-2 ring-white/40" : ""}
          `}
          style={{
            background: isMediaLibrary 
              ? "hsla(0, 0%, 100%, 0.35)" 
              : "hsla(0, 0%, 100%, 0.15)",
            backdropFilter: "blur(12px)",
            border: "1px solid hsla(0, 0%, 100%, 0.2)",
            color: "white",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />

          <FolderVideoIcon 
            className="w-5 h-5 relative z-10" 
            style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }} 
          />
          <span className="relative z-10 font-bold" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5), 0 2px 6px rgba(0,0,0,0.3)" }}>素材库</span>
        </button>
      </div>

      {/* Rules Management Button - 规则管理 */}
      <div className="px-4 mb-4 relative z-10">
        <button
          onClick={handleRulesManagementClick}
          className={`
            w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group font-semibold relative overflow-hidden hover:scale-[1.02] tracking-wide
            ${isRulesManagement ? "ring-2 ring-white/40" : ""}
          `}
          style={{
            background: isRulesManagement 
              ? "hsla(0, 0%, 100%, 0.35)" 
              : "hsla(0, 0%, 100%, 0.15)",
            backdropFilter: "blur(12px)",
            border: "1px solid hsla(0, 0%, 100%, 0.2)",
            color: "white",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />

          <ClipboardDocumentListIcon 
            className="w-5 h-5 relative z-10" 
            style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }} 
          />
          <span className="relative z-10 font-bold" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5), 0 2px 6px rgba(0,0,0,0.3)" }}>规则管理</span>
        </button>
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-white/15 relative z-10"></div>

      {/* Chat History */}
      <div className="flex-1 overflow-y-auto px-3 pt-3 custom-scrollbar relative z-10">
        {chatSessions.length > 0 ? (
          <>
            <div 
              className="text-[10px] font-bold text-white px-4 py-2 uppercase tracking-[0.15em]"
              style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.3)" }}
            >
              对话历史
            </div>
            <div className="space-y-1">
              {chatSessions.map((session) => (
                <div
                  key={session.id}
                  className={`
                    group flex items-center gap-2 px-3 py-2.5 rounded-xl transition-all duration-200 cursor-pointer
                    ${
                      currentSessionId === session.id
                        ? "bg-white/20 text-white"
                        : "hover:bg-white/10 text-white/80 hover:text-white"
                    }
                  `}
                >
                  <button
                    onClick={() => onSelectSession(session.id)}
                    className="flex-1 flex items-center gap-3 text-left min-w-0"
                  >
                    <ChatBubbleIcon
                      className={`w-4 h-4 flex-shrink-0 ${currentSessionId === session.id ? "text-white" : "text-white/80"}`}
                      style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.4))" }}
                    />
                    <span 
                      className="truncate text-sm font-semibold tracking-wide"
                      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5), 0 2px 6px rgba(0,0,0,0.3)" }}
                    >{session.title}</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-white/20 rounded-lg transition-all text-white/80 hover:text-white"
            style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.4))" }}
                    aria-label="Delete chat"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ChatBubbleIcon className="w-10 h-10 text-white/50 mb-3" style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.3))" }} />
            <p className="text-sm text-white font-semibold" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5), 0 2px 6px rgba(0,0,0,0.3)" }}>暂无对话历史</p>
            <p className="text-xs text-white/90 mt-1 font-medium" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.4)" }}>点击上方按钮开始新对话</p>
          </div>
        )}
      </div>

      {/* User Profile Footer */}
      <div className="p-4 border-t border-white/15 relative z-10">
        <button className="flex items-center gap-3 px-3 py-3 w-full hover:bg-white/10 rounded-xl transition-all duration-300 group">
          <div 
            className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shadow-md group-hover:shadow-lg transition-all"
            style={{
              background: "hsla(0, 0%, 100%, 0.25)",
              border: "1px solid hsla(0, 0%, 100%, 0.2)",
              color: "white",
            }}
          >
            L
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-bold text-white truncate tracking-wide" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.6), 0 2px 6px rgba(0,0,0,0.3)" }}>LILLY</p>
            <p className="text-xs text-white font-medium truncate tracking-wide" style={{ textShadow: "0 1px 2px rgba(0,0,0,0.5), 0 2px 4px rgba(0,0,0,0.25)" }}>Health Above All</p>
          </div>
        </button>
      </div>
    </div>
  );
};
