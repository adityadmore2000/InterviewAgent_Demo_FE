import React from 'react';
import { 
  Play, 
  Download, 
  Code, 
  PanelLeftOpen, 
  Sparkles,
  FileText,
  Clock,
  Layers,
  CheckCircle2,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { InterviewerSkillDocument } from '../types';

interface DocumentToolbarProps {
  document: InterviewerSkillDocument;
  isDrawerCollapsed: boolean;
  onOpenDrawer: () => void;
  onOpenSimulator: () => void;
  onOpenSpecModal: () => void;
  onExportMarkdown: () => void;
  onProceed?: () => void;
  isProceeding?: boolean;
  proceedStatus?: string | null;
}

export const DocumentToolbar: React.FC<DocumentToolbarProps> = ({
  document,
  isDrawerCollapsed,
  onOpenDrawer,
  onOpenSimulator,
  onOpenSpecModal,
  onExportMarkdown,
  onProceed,
  isProceeding = false,
  proceedStatus = null,
}) => {
  const totalMinutes = document.stages.reduce((acc, s) => acc + s.durationMinutes, 0);

  return (
    <header className="h-14 px-4 sm:px-6 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md flex items-center justify-between z-10 shrink-0 select-none">
      {/* Left side: Reopen drawer button & Document status */}
      <div className="flex items-center gap-3">
        {isDrawerCollapsed && (
          <button
            id="reopen-drawer-btn"
            type="button"
            onClick={onOpenDrawer}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-750 text-xs text-zinc-200 shadow-sm transition-all active:scale-95 group font-medium"
            title="Open Design Agent Drawer (⌘B)"
          >
            <PanelLeftOpen className="h-3.5 w-3.5 text-zinc-400 group-hover:text-zinc-200" />
            <span className="hidden sm:inline">Design Agent</span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </button>
        )}

        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-zinc-200 truncate max-w-[200px] sm:max-w-[320px]">
            {document.title}
          </span>
          <span className="hidden md:inline-flex text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-zinc-900 text-zinc-400 border border-zinc-800">
            {document.version}
          </span>
          {proceedStatus && (
            <span className={`hidden lg:inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded border ${
              proceedStatus === 'PUBLISHED' || proceedStatus === 'VALIDATED'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : proceedStatus === 'ESCALATED'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
            }`}>
              <CheckCircle2 className="h-3 w-3" />
              <span>{proceedStatus}</span>
            </span>
          )}
        </div>
      </div>

      {/* Right side: Summary tags & Action buttons */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Stage & Duration Pill */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/90 border border-zinc-800 text-[11px] font-mono text-zinc-400">
          <Clock className="h-3 w-3 text-zinc-400" />
          <span>{totalMinutes} min session</span>
          <span>•</span>
          <span>{document.stages.length} stages</span>
        </div>

        {/* Proceed / Validate Button */}
        {onProceed && (
          <button
            id="proceed-validate-btn"
            type="button"
            onClick={onProceed}
            disabled={isProceeding}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/70 border border-indigo-700/60 text-xs text-indigo-200 transition-colors shadow-sm disabled:opacity-50"
            title="Validate policies and generate runtime SkillPackage"
          >
            {isProceeding ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                <span>Validating...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
                <span>Proceed & Validate</span>
              </>
            )}
          </button>
        )}

        {/* Spec Schema Button */}
        <button
          id="view-spec-schema-btn"
          type="button"
          onClick={onOpenSpecModal}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 transition-colors"
          title="View JSON / Markdown Specification"
        >
          <Code className="h-3.5 w-3.5 text-zinc-400" />
          <span className="hidden sm:inline">Export Spec</span>
        </button>

        {/* Download Markdown Document */}
        <button
          id="download-doc-markdown-btn"
          type="button"
          onClick={onExportMarkdown}
          className="p-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition-colors"
          title="Download Markdown Interview Plan"
        >
          <Download className="h-4 w-4 text-zinc-400" />
        </button>

        {/* Test Simulator Button */}
        <button
          id="simulate-interview-btn"
          type="button"
          onClick={onOpenSimulator}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold shadow-md transition-all active:scale-95 cursor-pointer ml-1"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Test Interview</span>
        </button>
      </div>
    </header>
  );
};
