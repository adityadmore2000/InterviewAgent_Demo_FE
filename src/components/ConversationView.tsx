import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, User, Sparkles, CheckCircle2, ChevronRight, FileText } from 'lucide-react';
import { ChatMessage } from '../types';

interface ConversationViewProps {
  messages: ChatMessage[];
  isThinking: boolean;
  onSelectAction?: (action: string) => void;
  onJumpToSection?: (sectionId: string) => void;
}

export const ConversationView: React.FC<ConversationViewProps> = ({
  messages,
  isThinking,
  onSelectAction,
  onJumpToSection,
}) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-sm">
      <AnimatePresence initial={false}>
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`flex flex-col ${
              msg.sender === 'user' ? 'items-end' : 'items-start'
            }`}
          >
            {/* Sender Badge */}
            <div className="flex items-center gap-1.5 mb-1.5 px-1 text-[11px] font-mono text-zinc-400">
              {msg.sender === 'user' ? (
                <>
                  <span>You</span>
                  <User className="h-3 w-3 text-zinc-400" />
                </>
              ) : (
                <>
                  <Bot className="h-3.5 w-3.5 text-zinc-300" />
                  <span className="font-semibold text-zinc-200">Design Agent</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 border border-zinc-700/50">
                    Copilot
                  </span>
                </>
              )}
            </div>

            {/* Message Bubble */}
            <div
              className={`max-w-[92%] rounded-2xl p-3.5 leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-zinc-800/90 text-zinc-100 border border-zinc-700/60 rounded-tr-sm shadow-sm'
                  : 'bg-zinc-900/90 text-zinc-200 border border-zinc-800 rounded-tl-sm shadow-sm'
              }`}
            >
              {msg.isInitialPrompt && (
                <div className="inline-flex items-center gap-1 text-[10px] uppercase font-mono tracking-wider text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded mb-2 border border-zinc-700/40">
                  <Sparkles className="h-2.5 w-2.5 text-zinc-300" />
                  <span>Initial Skill Blueprint</span>
                </div>
              )}

              <p className="whitespace-pre-wrap text-[13px]">{msg.content}</p>

              {/* Attached Document Updates indicators */}
              {msg.attachedDocumentUpdates && msg.attachedDocumentUpdates.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-zinc-800/80 space-y-1.5">
                  <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                    <span>Document Sections Updated:</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {msg.attachedDocumentUpdates.map((update, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onJumpToSection?.(update.sectionId)}
                        className="text-left text-[11px] px-2.5 py-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-750 border border-zinc-700/60 text-zinc-200 hover:text-white flex items-center justify-between group transition-colors"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <FileText className="h-3 w-3 text-emerald-400 shrink-0" />
                          <span className="font-semibold truncate">{update.sectionTitle}:</span>
                          <span className="text-zinc-400 truncate">{update.description}</span>
                        </div>
                        <ChevronRight className="h-3 w-3 text-zinc-500 group-hover:text-zinc-300 shrink-0 ml-1" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Chips */}
              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex flex-col gap-1.5">
                  <span className="text-[11px] text-zinc-400 font-mono">Suggested Refinements:</span>
                  <div className="flex flex-col gap-1">
                    {msg.suggestedActions.map((action, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSelectAction?.(action)}
                        className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-zinc-800/60 hover:bg-zinc-750 border border-zinc-750 hover:border-zinc-600 text-zinc-300 hover:text-zinc-100 transition-all flex items-center justify-between group"
                      >
                        <span>{action}</span>
                        <ChevronRight className="h-3 w-3 text-zinc-500 group-hover:text-zinc-300 group-hover:translate-x-0.5 transition-transform shrink-0 ml-1" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <span className="text-[10px] text-zinc-500 font-mono mt-1 px-1">
              {msg.timestamp}
            </span>
          </motion.div>
        ))}

        {isThinking && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-start"
          >
            <div className="flex items-center gap-1.5 mb-1.5 px-1 text-[11px] font-mono text-zinc-400">
              <Bot className="h-3.5 w-3.5 text-zinc-300" />
              <span className="font-semibold text-zinc-300">Design Agent</span>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl rounded-tl-sm p-3.5 flex items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="h-2 w-2 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="h-2 w-2 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-xs text-zinc-400 font-mono">Synthesizing interviewer document changes...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

