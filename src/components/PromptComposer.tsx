import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowUp, Sparkles, CornerDownLeft, Loader2 } from 'lucide-react';

interface PromptComposerProps {
  initialValue?: string;
  isSubmitting?: boolean;
  onSubmit: (prompt: string) => void;
  layoutId?: string;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
}

export const PromptComposer: React.FC<PromptComposerProps> = ({
  initialValue = '',
  isSubmitting = false,
  onSubmit,
  layoutId = 'prompt-composer-card',
  placeholder = 'Describe the interviewer you want to design...',
  className = '',
  autoFocus = true,
}) => {
  const [prompt, setPrompt] = useState(initialValue);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 260)}px`;
    }
  }, [prompt]);

  useEffect(() => {
    if (autoFocus && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [autoFocus]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || isSubmitting) return;
    onSubmit(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  const hasValue = prompt.trim().length > 0;

  return (
    <motion.div
      layoutId={layoutId}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 28,
        mass: 0.8,
      }}
      className={`relative w-full rounded-2xl bg-zinc-900/90 border border-zinc-800/80 shadow-2xl shadow-black/60 backdrop-blur-xl transition-all duration-200 focus-within:border-zinc-600/90 focus-within:ring-1 focus-within:ring-zinc-600/50 ${className}`}
    >
      <form onSubmit={handleSubmit} className="p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-zinc-800/80 text-zinc-400 border border-zinc-700/50">
            <Sparkles className="h-3.5 w-3.5 text-zinc-300" />
          </div>
          <textarea
            id="prompt-input-composer"
            ref={textareaRef}
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSubmitting}
            placeholder={placeholder}
            className="w-full resize-none bg-transparent text-sm sm:text-base text-zinc-100 placeholder-zinc-500 focus:outline-none leading-relaxed min-h-[72px]"
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60 mt-1">
          <div className="flex items-center gap-2 text-xs text-zinc-500 font-mono">
            <span className="hidden sm:inline-flex items-center gap-1 bg-zinc-800/60 px-2 py-0.5 rounded border border-zinc-700/40 text-[11px]">
              <span>⌘</span>
              <span>Enter</span>
              <CornerDownLeft className="h-2.5 w-2.5 ml-0.5 opacity-60" />
            </span>
            <span className="hidden sm:inline text-zinc-500">to submit</span>
          </div>

          <div className="flex items-center gap-2">
            {isSubmitting && (
              <span className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono animate-pulse mr-1">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-300" />
                <span>Initializing canvas...</span>
              </span>
            )}
            <button
              id="prompt-submit-btn"
              type="submit"
              disabled={!hasValue || isSubmitting}
              className={`flex items-center justify-center h-9 px-3.5 rounded-xl font-medium text-xs transition-all duration-200 gap-1.5 ${
                hasValue && !isSubmitting
                  ? 'bg-zinc-100 text-zinc-950 hover:bg-white active:scale-95 shadow-md shadow-zinc-100/10 cursor-pointer font-semibold'
                  : 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-800'
              }`}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin text-zinc-400" />
              ) : (
                <>
                  <span>Architect Skill</span>
                  <ArrowUp className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </motion.div>
  );
};
