import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  X, 
  Play, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  RotateCcw, 
  Award, 
  ShieldCheck, 
  CheckCircle2,
  Clock,
  Loader2,
  Zap,
  Target
} from 'lucide-react';
import { InterviewerSkillDocument } from '../types';

interface SimulatorModalProps {
  document: InterviewerSkillDocument | null;
  onClose: () => void;
}

interface SimMessage {
  id: string;
  sender: 'ai' | 'candidate';
  text: string;
  rubricSignal?: string;
  stageName?: string;
}

export const SimulatorModal: React.FC<SimulatorModalProps> = ({ document, onClose }) => {
  if (!document) return null;

  const firstStage = document.stages[0];
  const firstQuestion = firstStage?.keyQuestions[0] || 
    `Welcome! Let's begin our session for the ${document.targetRole} role. Can you describe your approach to scoping technical architecture?`;

  const [messages, setMessages] = useState<SimMessage[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: `Hello! Welcome to our ${document.targetRole} technical session. Today we will focus on ${document.domain}. Let's begin with Stage 1: ${firstStage ? firstStage.title : 'Scoping'}.\n\n${firstQuestion}`,
      rubricSignal: `Initial Stage 1 Assessment Prompt • Focus: ${firstStage?.evaluationFocus || 'Scoping'}`,
      stageName: firstStage?.title,
    },
  ]);

  const [inputText, setInputText] = useState('');
  const [isAiResponding, setIsAiResponding] = useState(false);
  const [currentStageIdx, setCurrentStageIdx] = useState<number>(0);
  const [evaluatedScore, setEvaluatedScore] = useState<number>(85);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isAiResponding]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isAiResponding) return;

    const userMsg: SimMessage = {
      id: 'm-' + Date.now(),
      sender: 'candidate',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsAiResponding(true);

    // Simulate calibrated Socratic interviewer response based on active document persona & adaptive probes
    setTimeout(() => {
      let aiReply = '';
      let signal = '';
      const currentStage = document.stages[currentStageIdx] || document.stages[0];

      const lower = trimmed.toLowerCase();

      // Check if any adaptive probe trigger matches
      const matchingProbe = currentStage.adaptiveProbes.find((probe) => {
        const triggerWords = probe.trigger.toLowerCase().split(' ');
        return triggerWords.some((w) => w.length > 4 && lower.includes(w));
      });

      if (matchingProbe) {
        aiReply = `${document.persona.toneBadge === 'Socratic & Rigorous' ? 'I see your reasoning. ' : 'Understood. '}${matchingProbe.followUp}`;
        signal = `Adaptive Probe Triggered: "${matchingProbe.trigger}"`;
      } else if (lower.includes('queue') || lower.includes('kafka') || lower.includes('async') || lower.includes('worker')) {
        aiReply = `Good choice on asynchronous event streaming. To push this further: during sudden traffic bursts, what backpressure mechanism and consumer group lag monitoring would you implement?`;
        signal = 'Signal: Evaluated Async Queue & Message Idempotency';
      } else if (lower.includes('cache') || lower.includes('redis') || lower.includes('memory')) {
        aiReply = `Caching will help with read throughput. How do you handle cache invalidation on write events and mitigate thundering herd risks?`;
        signal = 'Signal: Evaluated Cache Invalidation Strategy';
      } else if (lower.includes('sql') || lower.includes('database') || lower.includes('postgres') || lower.includes('dynamo')) {
        aiReply = `How would you partition this data model across multiple shards, and what consistency guarantees (e.g. read-your-writes) are acceptable?`;
        signal = 'Signal: Evaluated Data Partitioning & Storage Architecture';
      } else {
        // Advance question or stage
        const nextStageIdx = (currentStageIdx + 1) % document.stages.length;
        const nextStage = document.stages[nextStageIdx];
        if (nextStageIdx !== currentStageIdx && nextStageIdx > currentStageIdx) {
          setCurrentStageIdx(nextStageIdx);
          aiReply = `Great explanation. Let's transition to Stage ${nextStage.order}: ${nextStage.title}.\n\n${nextStage.keyQuestions[0] || 'How would you approach this problem?'}`;
          signal = `Stage ${nextStage.order} Transition • Target: ${nextStage.evaluationFocus}`;
        } else {
          aiReply = `That provides good architectural clarity. What trade-offs did you consider between operational complexity and developer velocity in this decision?`;
          signal = 'Signal: Evaluated Trade-off Articulation & Engineering Rigor';
        }
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-' + Date.now(),
          sender: 'ai',
          text: aiReply,
          rubricSignal: signal,
          stageName: document.stages[currentStageIdx]?.title,
        },
      ]);
      setEvaluatedScore((prev) => Math.min(prev + 3, 98));
      setIsAiResponding(false);
    }, 1100);
  };

  const handleReset = () => {
    setCurrentStageIdx(0);
    setMessages([
      {
        id: 'm1',
        sender: 'ai',
        text: `Hello! Welcome to our ${document.targetRole} technical session. Today we will focus on ${document.domain}. Let's begin with Stage 1: ${firstStage ? firstStage.title : 'Scoping'}.\n\n${firstQuestion}`,
        rubricSignal: `Initial Stage 1 Assessment Prompt • Focus: ${firstStage?.evaluationFocus || 'Scoping'}`,
        stageName: firstStage?.title,
      },
    ]);
    setEvaluatedScore(85);
  };

  const activeStage = document.stages[currentStageIdx] || document.stages[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[86vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/75">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-100">
              <Play className="h-4 w-4 fill-current text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm text-zinc-100">
                  Live Skill Simulator: {document.title}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Live Test-Drive
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                Target: {document.targetRole} ({document.seniority}) • Persona: "{document.persona.toneBadge}"
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
              title="Restart Test Session"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Phase Indicator Bar */}
        <div className="px-5 py-2.5 bg-zinc-950/90 border-b border-zinc-800/80 flex items-center justify-between text-xs font-mono text-zinc-400">
          <div className="flex items-center gap-2">
            <Clock className="h-3.5 w-3.5 text-zinc-400" />
            <span className="text-zinc-200 font-medium">
              Stage {activeStage.order}: {activeStage.title} ({activeStage.durationMinutes}m)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Anti-Bias: Active</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Award className="h-3.5 w-3.5 text-amber-400" />
              <span>Rubric Score: {evaluatedScore}%</span>
            </div>
          </div>
        </div>

        {/* Messages Stream */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-4 bg-zinc-950/40">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${
                m.sender === 'candidate' ? 'items-end' : 'items-start'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] font-mono text-zinc-500">
                {m.sender === 'candidate' ? (
                  <>
                    <span>Candidate (You)</span>
                    <User className="h-3 w-3" />
                  </>
                ) : (
                  <>
                    <Bot className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="text-zinc-300 font-medium">AI Interviewer</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400">
                      Active Skill
                    </span>
                  </>
                )}
              </div>

              <div
                className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                  m.sender === 'candidate'
                    ? 'bg-zinc-800 text-zinc-100 border border-zinc-700/80 rounded-tr-sm shadow-md'
                    : 'bg-zinc-900 text-zinc-200 border border-zinc-850 rounded-tl-sm shadow-md'
                }`}
              >
                <p className="whitespace-pre-wrap">{m.text}</p>
                {m.rubricSignal && (
                  <div className="mt-2.5 pt-2 border-t border-zinc-800 text-[11px] font-mono text-emerald-400/90 flex items-center gap-1.5">
                    <CheckCircle2 className="h-3 w-3 shrink-0" />
                    <span>{m.rubricSignal}</span>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isAiResponding && (
            <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 p-2">
              <Loader2 className="h-4 w-4 animate-spin text-emerald-400" />
              <span>Interviewer is evaluating technical response and formulating probe...</span>
            </div>
          )}
        </div>

        {/* Candidate input */}
        <div className="p-4 bg-zinc-950 border-t border-zinc-800">
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isAiResponding}
              placeholder="Answer as the candidate (e.g. 'I would use Apache Kafka for ingestion and Redis for caching...')"
              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isAiResponding}
              className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-white disabled:opacity-40 text-zinc-950 font-semibold text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>Submit Answer</span>
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
};
