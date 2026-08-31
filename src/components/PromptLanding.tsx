import React from 'react';
import { motion } from 'motion/react';
import { Bot, Sparkles, Terminal, Compass, Layers, ShieldCheck, ChevronRight } from 'lucide-react';
import { PromptComposer } from './PromptComposer';
import { INITIAL_SUGGESTIONS } from '../data/mockSkillData';

interface PromptLandingProps {
  onSubmit: (prompt: string) => void;
  isSubmitting: boolean;
}

export const PromptLanding: React.FC<PromptLandingProps> = ({
  onSubmit,
  isSubmitting,
}) => {
  const [selectedExample, setSelectedExample] = React.useState<string>('');

  const handleSuggestionClick = (suggestion: string) => {
    setSelectedExample(suggestion);
    const textarea = document.getElementById('prompt-input-composer') as HTMLTextAreaElement;
    if (textarea) {
      textarea.value = suggestion;
      // Trigger input event to update state and height
      const event = new Event('input', { bubbles: true });
      textarea.dispatchEvent(event);
      textarea.focus();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="relative min-h-screen w-full flex flex-col justify-between items-center bg-zinc-950 text-zinc-100 px-4 sm:px-6 py-8 overflow-y-auto"
    >
      {/* Background radial gradient decoration */}
      <div className="pointer-events-none absolute inset-0 bg-canvas-dots opacity-40" />
      <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-zinc-800/15 rounded-full blur-3xl" />

      {/* Top Header */}
      <header className="relative z-10 w-full max-w-6xl flex items-center justify-between py-2">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-zinc-900 border border-zinc-700/80 flex items-center justify-center text-zinc-100 shadow-sm">
            <Bot className="h-4 w-4 text-zinc-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm tracking-tight text-zinc-100">
                Interviewer Skill Studio
              </span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-zinc-800/80 text-zinc-400 border border-zinc-700/50">
                v1.0-preview
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-zinc-400 font-mono">
          <span className="hidden sm:inline-flex items-center gap-1.5 bg-zinc-900/80 px-2.5 py-1 rounded-full border border-zinc-800">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            AI Design Engine Ready
          </span>
        </div>
      </header>

      {/* Center Main Hero & Composer */}
      <main className="relative z-10 w-full max-w-3xl flex flex-col items-center justify-center my-auto py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-center mb-8 sm:mb-10 max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs text-zinc-400 font-mono mb-4 shadow-sm">
            <Sparkles className="h-3 w-3 text-zinc-300" />
            <span>Interactive Interviewer Skill Architect</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-zinc-100 leading-tight">
            Design your custom <br className="hidden sm:inline" />
            <span className="text-zinc-400 font-normal">Interviewer AI Skill</span>
          </h1>

          <p className="mt-4 text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl mx-auto">
            Describe target roles, technical depth, evaluation rubrics, and guardrails in natural language. We'll generate a modular visual design workspace.
          </p>
        </motion.div>

        {/* Central Composer Box */}
        <div className="w-full">
          <PromptComposer
            onSubmit={onSubmit}
            isSubmitting={isSubmitting}
            initialValue={selectedExample}
            layoutId="shared-prompt-composer-container"
          />
        </div>

        {/* Example suggestions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="w-full mt-6 flex flex-col items-start gap-2"
        >
          <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono ml-1">
            <Compass className="h-3 w-3 text-zinc-400" />
            <span>Suggested initial specifications</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full">
            {INITIAL_SUGGESTIONS.map((item, idx) => (
              <button
                key={idx}
                id={`suggestion-btn-${idx}`}
                type="button"
                onClick={() => handleSuggestionClick(item)}
                className="text-left text-xs p-3 rounded-xl bg-zinc-900/60 hover:bg-zinc-800/80 border border-zinc-800/70 hover:border-zinc-700 transition-all text-zinc-300 hover:text-zinc-100 group flex items-start justify-between gap-2"
              >
                <span className="line-clamp-2 leading-relaxed">{item}</span>
                <ChevronRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-zinc-300 shrink-0 mt-0.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        </motion.div>
      </main>

      {/* Footer Feature Highlights */}
      <footer className="relative z-10 w-full max-w-4xl border-t border-zinc-800/50 pt-4 pb-2 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-500 font-mono">
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-1.5">
            <Layers className="h-3 w-3 text-zinc-400" />
            Modular Skill Architecture
          </span>
          <span className="flex items-center gap-1.5">
            <Terminal className="h-3 w-3 text-zinc-400" />
            Dynamic Socratic Probes
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3 w-3 text-zinc-400" />
            Bias-Free Guardrails
          </span>
        </div>
        <div className="text-zinc-600 text-[11px]">
          Press ⌘+Enter to initialize workspace
        </div>
      </footer>
    </motion.div>
  );
};
