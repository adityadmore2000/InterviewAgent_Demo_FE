import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Bot, 
  PanelLeftClose, 
  ArrowUp, 
  RotateCcw, 
  Sparkles, 
  Zap, 
  CornerDownLeft, 
  Loader2,
  ChevronDown
} from 'lucide-react';
import { ChatMessage } from '../types';
import { ConversationView } from './ConversationView';
import { FOLLOW_UP_SUGGESTIONS } from '../data/mockSkillData';

interface DesignAgentDrawerProps {
  messages: ChatMessage[];
  isThinking: boolean;
  onSendMessage: (text: string) => void;
  onCollapse: () => void;
  onReset: () => void;
  isCollapsed: boolean;
  activeSkillTitle?: string;
  onJumpToSection?: (sectionId: string) => void;
}

export const DesignAgentDrawer: React.FC<DesignAgentDrawerProps> = ({
  messages,
  isThinking,
  onSendMessage,
  onCollapse,
  onReset,
  isCollapsed,
  activeSkillTitle,
  onJumpToSection,
}) => {
  const [inputText, setInputText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 140)}px`;
    }
  }, [inputText]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isThinking) return;
    onSendMessage(trimmed);
    setInputText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSelectQuickSuggestion = (suggestion: string) => {
    onSendMessage(suggestion);
  };

  return (
    <motion.aside
      id="design-agent-drawer"
      aria-label="Design Agent Drawer"
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -380, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 30 }}
      className="h-full w-full sm:w-[380px] lg:w-[410px] bg-zinc-900/95 border-r border-zinc-800/80 flex flex-col z-20 backdrop-blur-xl shrink-0 select-text"
    >
      {/* Header */}
      <div className="h-14 px-4 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950/40">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-zinc-100 shadow-inner">
            <Bot className="h-4 w-4 text-zinc-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-xs text-zinc-100 tracking-tight">
                Design Agent
              </span>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-mono px-1.5 py-0.5 rounded-full border ${
                  isThinking
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isThinking ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'
                  }`}
                />
                {isThinking ? 'Thinking...' : 'Ready'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            id="reset-workspace-btn"
            type="button"
            onClick={onReset}
            title="Start New Skill Design"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 transition-colors"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            id="collapse-drawer-btn"
            type="button"
            onClick={onCollapse}
            title="Collapse Design Agent (⌘B)"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80 transition-colors"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Active Context Banner */}
      {activeSkillTitle && (
        <div className="px-4 py-2 bg-zinc-950/70 border-b border-zinc-800/50 flex items-center justify-between text-[11px] font-mono text-zinc-400">
          <span className="truncate max-w-[240px]">Focus: {activeSkillTitle}</span>
          <span className="text-zinc-500 text-[10px]">Active Session</span>
        </div>
      )}

      {/* Conversation Area */}
      <ConversationView
        messages={messages}
        isThinking={isThinking}
        onSelectAction={handleSelectQuickSuggestion}
        onJumpToSection={onJumpToSection}
      />

      {/* Quick suggestions pills */}
      {(() => {
        const latestAgentMsg = [...messages].reverse().find((m) => m.sender === 'agent');
        const quickSuggestions =
          latestAgentMsg?.suggestedActions && latestAgentMsg.suggestedActions.length > 0
            ? latestAgentMsg.suggestedActions.slice(0, 4)
            : FOLLOW_UP_SUGGESTIONS.slice(0, 3);

        return (
          <div className="px-3 pt-2 pb-1 bg-zinc-950/40 border-t border-zinc-800/40 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[10px] text-zinc-500 font-mono shrink-0 flex items-center gap-1">
              <Zap className="h-2.5 w-2.5 text-zinc-400" />
              Quick:
            </span>
            {quickSuggestions.map((sug, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleSelectQuickSuggestion(sug)}
                className="shrink-0 text-[11px] px-2 py-1 rounded bg-zinc-800/60 hover:bg-zinc-800 border border-zinc-750 text-zinc-300 hover:text-zinc-100 transition-colors whitespace-nowrap"
              >
                {sug}
              </button>
            ))}
          </div>
        );
      })()}

      {/* Bottom Composer */}
      <div className="p-3 bg-zinc-950/90 border-t border-zinc-800/80">
        <form
          onSubmit={handleSend}
          className="relative flex flex-col rounded-xl bg-zinc-900 border border-zinc-750 focus-within:border-zinc-500/80 transition-all p-2.5 shadow-inner"
        >
          <textarea
            id="chat-composer-input"
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isThinking}
            placeholder="Continue designing or refine this skill..."
            className="w-full resize-none bg-transparent text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none leading-relaxed max-h-[140px]"
          />

          <div className="flex items-center justify-between pt-2 mt-1 border-t border-zinc-800/50">
            <span className="text-[10px] text-zinc-500 font-mono flex items-center gap-1">
              <span>⌘+↵ to send</span>
            </span>

            <button
              id="send-chat-message-btn"
              type="submit"
              disabled={!inputText.trim() || isThinking}
              className={`h-7 px-2.5 rounded-lg flex items-center justify-center text-xs font-medium transition-all gap-1 ${
                inputText.trim() && !isThinking
                  ? 'bg-zinc-100 text-zinc-950 hover:bg-white active:scale-95 cursor-pointer font-semibold'
                  : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
              }`}
            >
              {isThinking ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-400" />
              ) : (
                <>
                  <span>Send</span>
                  <ArrowUp className="h-3 w-3" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </motion.aside>
  );
};
