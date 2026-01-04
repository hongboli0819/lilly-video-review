/**
 * 规则管理页面
 * 
 * 管理内容创作规则，支持：
 * - 多个主规则维度
 * - 每个规则可包含多个子规则
 * - 所有子规则内容纵向排列，点击标签自动滚动
 * - 动态新建/编辑规则
 */

import React, { useState, useCallback, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useNavigate } from "react-router-dom";
import { 
  ArrowLeftIcon, 
  PlusIcon, 
  TrashIcon,
  EditIcon,
  SaveIcon,
  CancelIcon,
  EyeIcon,
  ClipboardDocumentListIcon,
} from "@/shared/ui/Icon";
import { getInitialRules, MainRule, SubRule } from "@/core/data/rulesData";

// 图标选项
const iconOptions = ["📋", "📝", "📌", "🎯", "⚡", "💡", "🔔", "⭐", "🏷️", "📊", "🎨", "🚫", "✅", "❌", "⚠️", "💎", "🔒", "🌟", "💊", "🏥", "⚖️", "🎤", "👥", "🔐", "📄", "🤖", "📜", "🔍", "🔬", "📈", "🛡️", "🏷️", "🎯", "📦", "📢", "✏️"];

// Markdown 渲染组件
const MarkdownContent: React.FC<{ content: string }> = ({ content }) => {
  if (!content.trim()) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">暂无内容</p>
        <p className="text-sm mt-1">点击「编辑」按钮添加规则内容</p>
      </div>
    );
  }

  return (
    <div className="prose prose-sm max-w-none
      prose-headings:text-gray-800 prose-headings:font-semibold
      prose-h1:text-xl prose-h1:border-b prose-h1:border-gray-200 prose-h1:pb-3 prose-h1:mb-4
      prose-h2:text-lg prose-h2:mt-6 prose-h2:mb-3
      prose-h3:text-base prose-h3:mt-4 prose-h3:mb-2
      prose-p:text-gray-600 prose-p:leading-relaxed
      prose-li:text-gray-600 prose-li:my-0.5
      prose-strong:text-gray-800 prose-strong:font-semibold
      prose-hr:border-gray-200 prose-hr:my-4
      prose-table:text-sm
      prose-th:bg-gray-50 prose-th:px-3 prose-th:py-2 prose-th:text-left prose-th:font-medium
      prose-td:px-3 prose-td:py-2 prose-td:border-t prose-td:border-gray-100
      prose-blockquote:border-l-lilly-500 prose-blockquote:bg-lilly-50/50 prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:rounded-r-lg prose-blockquote:not-italic
      prose-code:bg-gray-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-gray-800 prose-code:before:content-none prose-code:after:content-none
      [&_ul]:list-disc [&_ul]:pl-5
      [&_ol]:list-decimal [&_ol]:pl-5
    ">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
};

// 新建规则弹窗
interface CreateRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (name: string, icon: string) => void;
  title: string;
}

const CreateRuleModal: React.FC<CreateRuleModalProps> = ({ isOpen, onClose, onConfirm, title }) => {
  const [name, setName] = useState("");
  const [selectedIcon, setSelectedIcon] = useState(iconOptions[0]);

  const handleConfirm = () => {
    if (name.trim()) {
      onConfirm(name.trim(), selectedIcon);
      setName("");
      setSelectedIcon(iconOptions[0]);
      onClose();
    }
  };

  // ESC 关闭
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 背景遮罩 */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      {/* 弹窗内容 */}
      <div 
        className="relative w-full max-w-md rounded-2xl p-6 shadow-2xl"
        style={{
          background: "hsla(0, 0%, 100%, 0.95)",
          backdropFilter: "blur(20px)",
          border: "1px solid hsla(0, 0%, 100%, 0.5)",
        }}
      >
        <h3 className="text-lg font-bold text-gray-800 mb-4">{title}</h3>
        
        {/* 规则名称输入 */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-600 mb-2">规则名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="请输入规则名称"
            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-lilly-500/50 focus:border-lilly-500"
            autoFocus
          />
        </div>
        
        {/* 图标选择 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-600 mb-2">选择图标</label>
          <div className="flex flex-wrap gap-2">
            {iconOptions.map((icon, index) => (
              <button
                key={`${icon}-${index}`}
                onClick={() => setSelectedIcon(icon)}
                className={`w-10 h-10 flex items-center justify-center rounded-lg text-xl transition-all ${
                  selectedIcon === icon
                    ? "bg-lilly-500/20 ring-2 ring-lilly-500"
                    : "bg-gray-100 hover:bg-gray-200"
                }`}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>
        
        {/* 按钮 */}
        <div className="flex gap-3 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-500 hover:text-gray-700 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={!name.trim()}
            className="px-4 py-2 text-white rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: "linear-gradient(135deg, hsl(5, 75%, 50%), hsl(5, 75%, 40%))",
              boxShadow: name.trim() ? "0 4px 12px hsla(5, 75%, 48%, 0.35)" : "none",
            }}
          >
            确认创建
          </button>
        </div>
      </div>
    </div>
  );
};

// 编辑子规则弹窗
interface EditSubRuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (content: string) => void;
  subRule: SubRule | null;
}

const EditSubRuleModal: React.FC<EditSubRuleModalProps> = ({ isOpen, onClose, onSave, subRule }) => {
  const [editContent, setEditContent] = useState("");

  useEffect(() => {
    if (subRule) {
      setEditContent(subRule.content);
    }
  }, [subRule]);

  const handleSave = () => {
    onSave(editContent);
    onClose();
  };

  // ESC 关闭
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !subRule) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* 背景遮罩 */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      {/* 弹窗内容 */}
      <div 
        className="relative w-full max-w-4xl max-h-[90vh] rounded-2xl p-6 shadow-2xl flex flex-col"
        style={{
          background: "hsla(0, 0%, 100%, 0.98)",
          backdropFilter: "blur(20px)",
          border: "1px solid hsla(0, 0%, 100%, 0.5)",
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <span>{subRule.icon}</span>
            <span>编辑 - {subRule.label}</span>
          </h3>
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 text-white rounded-lg text-sm font-medium transition-all"
              style={{
                background: "linear-gradient(135deg, hsl(5, 75%, 50%), hsl(5, 75%, 40%))",
                boxShadow: "0 2px 8px hsla(5, 75%, 48%, 0.3)",
              }}
            >
              <SaveIcon className="w-4 h-4" />
              <span>保存</span>
            </button>
            <button
              onClick={onClose}
              className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
            >
              <CancelIcon className="w-4 h-4" />
              <span>取消</span>
            </button>
          </div>
        </div>
        
        <div className="flex-1 flex gap-4 min-h-0">
          {/* 编辑区 */}
          <div className="flex-1 flex flex-col">
            <div className="mb-2 text-sm text-gray-500">Markdown 编辑</div>
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="flex-1 p-4 bg-white border border-gray-200 rounded-xl text-sm text-gray-800 font-mono resize-none focus:outline-none focus:ring-2 focus:ring-lilly-500/50 custom-scrollbar"
              placeholder="在此编辑 Markdown 内容..."
            />
          </div>
          
          {/* 预览区 */}
          <div className="flex-1 flex flex-col">
            <div className="mb-2 text-sm text-gray-500 flex items-center gap-2">
              <EyeIcon className="w-4 h-4" />
              实时预览
            </div>
            <div className="flex-1 p-4 bg-gray-50 rounded-xl border border-gray-100 overflow-auto custom-scrollbar">
              <MarkdownContent content={editContent} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RulesManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const contentContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  
  // 规则数据
  const [rules, setRules] = useState<MainRule[]>(getInitialRules);
  
  // 选中状态
  const [selectedMainRuleId, setSelectedMainRuleId] = useState<string>(rules[0]?.id || "");
  const [highlightedSubRuleId, setHighlightedSubRuleId] = useState<string>("");
  
  // 编辑弹窗
  const [editingSubRule, setEditingSubRule] = useState<SubRule | null>(null);
  
  // 新建弹窗
  const [showCreateMainRule, setShowCreateMainRule] = useState(false);
  const [showCreateSubRule, setShowCreateSubRule] = useState(false);
  
  // 获取当前选中的主规则
  const selectedMainRule = rules.find(r => r.id === selectedMainRuleId);
  
  // 点击子规则标签，滚动到对应内容
  const handleSubRuleClick = useCallback((subRuleId: string) => {
    setHighlightedSubRuleId(subRuleId);
    const element = sectionRefs.current.get(subRuleId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    // 3秒后取消高亮
    setTimeout(() => setHighlightedSubRuleId(""), 3000);
  }, []);
  
  // 注册 section ref
  const registerSectionRef = useCallback((id: string, element: HTMLDivElement | null) => {
    if (element) {
      sectionRefs.current.set(id, element);
    } else {
      sectionRefs.current.delete(id);
    }
  }, []);
  
  // 保存子规则编辑
  const handleSaveSubRule = useCallback((content: string) => {
    if (!editingSubRule) return;
    
    setRules(prev => prev.map(rule => {
      if (rule.id !== selectedMainRuleId) return rule;
      return {
        ...rule,
        subRules: rule.subRules.map(sub => 
          sub.id === editingSubRule.id ? { ...sub, content } : sub
        ),
      };
    }));
  }, [selectedMainRuleId, editingSubRule]);
  
  // 新建主规则
  const handleCreateMainRule = useCallback((name: string, icon: string) => {
    const newId = `rule_${Date.now()}`;
    const newRule: MainRule = {
      id: newId,
      label: name,
      icon,
      subRules: [],
      content: "",
    };
    setRules(prev => [...prev, newRule]);
    setSelectedMainRuleId(newId);
  }, []);
  
  // 新建子规则
  const handleCreateSubRule = useCallback((name: string, icon: string) => {
    const newId = `subrule_${Date.now()}`;
    const newSubRule: SubRule = {
      id: newId,
      label: name,
      icon,
      content: "",
    };
    setRules(prev => prev.map(rule => {
      if (rule.id !== selectedMainRuleId) return rule;
      return {
        ...rule,
        subRules: [...rule.subRules, newSubRule],
      };
    }));
    // 滚动到新创建的子规则
    setTimeout(() => handleSubRuleClick(newId), 100);
  }, [selectedMainRuleId, handleSubRuleClick]);
  
  // 删除主规则
  const handleDeleteMainRule = useCallback((ruleId: string) => {
    if (rules.length <= 1) return;
    setRules(prev => prev.filter(r => r.id !== ruleId));
    if (selectedMainRuleId === ruleId) {
      const remaining = rules.filter(r => r.id !== ruleId);
      setSelectedMainRuleId(remaining[0]?.id || "");
    }
  }, [rules, selectedMainRuleId]);
  
  // 删除子规则
  const handleDeleteSubRule = useCallback((subRuleId: string) => {
    setRules(prev => prev.map(rule => {
      if (rule.id !== selectedMainRuleId) return rule;
      return { ...rule, subRules: rule.subRules.filter(s => s.id !== subRuleId) };
    }));
  }, [selectedMainRuleId]);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="px-6 py-4 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/app")}
              className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
            </button>
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{
                  background: "hsla(5, 75%, 50%, 0.15)",
                }}
              >
                <ClipboardDocumentListIcon className="w-5 h-5 text-lilly-600" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-800">规则管理</h1>
                <p className="text-xs text-gray-500">管理内容创作规则与规范</p>
              </div>
            </div>
          </div>
          
          {/* 新建主规则按钮 */}
          <button
            onClick={() => setShowCreateMainRule(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-white rounded-xl text-sm font-medium transition-all hover:scale-105 active:scale-95"
            style={{
              background: "linear-gradient(135deg, hsl(5, 75%, 50%), hsl(5, 75%, 40%))",
              boxShadow: "0 4px 12px hsla(5, 75%, 48%, 0.35)",
            }}
          >
            <PlusIcon className="w-4 h-4" />
            <span>新建规则</span>
          </button>
        </div>
      </header>

      {/* 主规则 Tab 栏 */}
      <div className="px-6 py-3 border-b border-white/10 flex-shrink-0">
        <div className="flex gap-2 items-center overflow-x-auto pb-1 custom-scrollbar">
          {rules.map((rule) => (
            <div key={rule.id} className="flex items-center group">
              <button
                onClick={() => setSelectedMainRuleId(rule.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  selectedMainRuleId === rule.id
                    ? "text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-800"
                }`}
                style={selectedMainRuleId === rule.id ? {
                  background: "linear-gradient(135deg, hsl(5, 75%, 50%), hsl(5, 75%, 40%))",
                  boxShadow: "0 4px 12px hsla(5, 75%, 48%, 0.35)",
                } : {}}
              >
                <span>{rule.icon}</span>
                <span>{rule.label}</span>
              </button>
              {/* 删除按钮 */}
              {rules.length > 1 && (
                <button
                  onClick={() => handleDeleteMainRule(rule.id)}
                  className="ml-1 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  title="删除规则"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 子规则导航栏 - 添加按钮前置 */}
      {selectedMainRule && selectedMainRule.subRules.length > 0 && (
        <div className="px-6 py-2 border-b border-white/10 flex-shrink-0 overflow-x-auto">
          <div className="flex gap-1.5 items-center min-w-max pb-1">
            {/* 添加子规则按钮 - 前置 */}
            <button
              onClick={() => setShowCreateSubRule(true)}
              className="flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-medium text-white transition-all hover:scale-105"
              style={{
                background: "linear-gradient(135deg, hsl(5, 75%, 50%), hsl(5, 75%, 40%))",
                boxShadow: "0 2px 8px hsla(5, 75%, 48%, 0.3)",
              }}
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span>添加</span>
            </button>
            
            <div className="w-px h-5 bg-gray-200 mx-1" />
            
            {/* 子规则标签 */}
            {selectedMainRule.subRules.map((sub) => (
              <div key={sub.id} className="flex items-center group">
                <button
                  onClick={() => handleSubRuleClick(sub.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    highlightedSubRuleId === sub.id
                      ? "bg-lilly-500/20 text-lilly-700 ring-2 ring-lilly-500"
                      : "text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                  }`}
                >
                  <span>{sub.icon}</span>
                  <span>{sub.label}</span>
                </button>
                {/* 删除子规则按钮 */}
                <button
                  onClick={() => handleDeleteSubRule(sub.id)}
                  className="ml-0.5 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                  title="删除子规则"
                >
                  <TrashIcon className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 内容区域 - 所有子规则纵向排列 */}
      <div 
        ref={contentContainerRef}
        className="flex-1 overflow-auto p-6 custom-scrollbar"
      >
        <div className="max-w-4xl mx-auto space-y-6">
          {selectedMainRule && selectedMainRule.subRules.length > 0 ? (
            // 有子规则时，显示所有子规则内容
            selectedMainRule.subRules.map((sub, index) => (
              <div
                key={sub.id}
                ref={(el) => registerSectionRef(sub.id, el)}
                className={`rounded-2xl p-6 md:p-8 transition-all duration-500 ${
                  highlightedSubRuleId === sub.id 
                    ? "ring-2 ring-lilly-500 shadow-lg" 
                    : ""
                }`}
                style={{
                  background: "hsla(0, 0%, 100%, 0.7)",
                  backdropFilter: "blur(12px)",
                  border: "1px solid hsla(0, 0%, 100%, 0.5)",
                }}
              >
                {/* 子规则标题栏 */}
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <span 
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                      style={{ background: "hsla(5, 75%, 50%, 0.1)" }}
                    >
                      {sub.icon}
                    </span>
                    <div>
                      <h3 className="font-bold text-gray-800">{sub.label}</h3>
                      <p className="text-xs text-gray-400">维度 {index + 1} / {selectedMainRule.subRules.length}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setEditingSubRule(sub)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                  >
                    <EditIcon className="w-4 h-4" />
                    <span>编辑</span>
                  </button>
                </div>
                
                {/* 子规则内容 */}
                <MarkdownContent content={sub.content} />
              </div>
            ))
          ) : selectedMainRule && selectedMainRule.subRules.length === 0 ? (
            // 没有子规则时的空状态
            <div 
              className="rounded-2xl p-12 text-center"
              style={{
                background: "hsla(0, 0%, 100%, 0.7)",
                backdropFilter: "blur(12px)",
                border: "1px solid hsla(0, 0%, 100%, 0.5)",
              }}
            >
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: "hsla(0, 0%, 0%, 0.04)" }}
              >
                <ClipboardDocumentListIcon className="w-8 h-8 text-gray-300" />
              </div>
              <p className="text-lg font-semibold text-gray-600 mb-2">暂无子规则</p>
              <p className="text-sm text-gray-400 mb-6">点击下方按钮添加第一个子规则维度</p>
              <button
                onClick={() => setShowCreateSubRule(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-white rounded-xl text-sm font-medium transition-all hover:scale-105"
                style={{
                  background: "linear-gradient(135deg, hsl(5, 75%, 50%), hsl(5, 75%, 40%))",
                  boxShadow: "0 4px 12px hsla(5, 75%, 48%, 0.35)",
                }}
              >
                <PlusIcon className="w-4 h-4" />
                <span>添加子规则</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>
      
      {/* 新建主规则弹窗 */}
      <CreateRuleModal
        isOpen={showCreateMainRule}
        onClose={() => setShowCreateMainRule(false)}
        onConfirm={handleCreateMainRule}
        title="新建规则"
      />
      
      {/* 新建子规则弹窗 */}
      <CreateRuleModal
        isOpen={showCreateSubRule}
        onClose={() => setShowCreateSubRule(false)}
        onConfirm={handleCreateSubRule}
        title="新建子规则"
      />
      
      {/* 编辑子规则弹窗 */}
      <EditSubRuleModal
        isOpen={!!editingSubRule}
        onClose={() => setEditingSubRule(null)}
        onSave={handleSaveSubRule}
        subRule={editingSubRule}
      />
    </div>
  );
};

export default RulesManagementPage;
