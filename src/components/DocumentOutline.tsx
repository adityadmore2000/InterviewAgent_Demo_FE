import React from 'react';
import { 
  Target, 
  UserCheck, 
  Sparkles, 
  ListOrdered, 
  Award, 
  ShieldCheck, 
  Plus, 
  Clock, 
  CheckCircle2, 
  Layers,
  ChevronRight
} from 'lucide-react';
import { InterviewerSkillDocument } from '../types';

interface DocumentOutlineProps {
  document: InterviewerSkillDocument;
  activeSectionId: string | null;
  onSelectSection: (sectionId: string) => void;
  onAddStage: () => void;
}

export const DocumentOutline: React.FC<DocumentOutlineProps> = ({
  document,
  activeSectionId,
  onSelectSection,
  onAddStage,
}) => {
  const sections = [
    {
      id: 'section-objective',
      label: 'Interview Objective',
      icon: Target,
      badge: `${document.objective.coreCompetencies.length} competencies`,
    },
    {
      id: 'section-profile',
      label: 'Candidate Profile',
      icon: UserCheck,
      badge: document.seniority.split(' ')[0],
    },
    {
      id: 'section-persona',
      label: 'Interviewer Persona',
      icon: Sparkles,
      badge: document.persona.toneBadge,
    },
    {
      id: 'section-stages',
      label: 'Interview Structure',
      icon: ListOrdered,
      badge: `${document.stages.length} stages • ${document.stages.reduce((acc, s) => acc + s.durationMinutes, 0)}m`,
      children: document.stages.map((stage) => ({
        id: `stage-${stage.id}`,
        label: `${stage.order}. ${stage.title}`,
        duration: `${stage.durationMinutes}m`,
      })),
    },
    {
      id: 'section-rubric',
      label: 'Evaluation Rubric',
      icon: Award,
      badge: `${document.rubric.length} dimensions`,
    },
    {
      id: 'section-guardrails',
      label: 'Guardrails & Safety',
      icon: ShieldCheck,
      badge: 'Anti-bias enforced',
    },
  ];

  return (
    <nav 
      aria-label="Document Outline"
      className="hidden xl:flex flex-col w-64 bg-zinc-950/60 border-l border-zinc-850/80 p-4 shrink-0 overflow-y-auto select-none backdrop-blur-sm"
    >
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <Layers className="h-3.5 w-3.5 text-zinc-400" />
          <span className="text-xs font-semibold text-zinc-200 uppercase tracking-wider font-mono">
            Document Outline
          </span>
        </div>
        <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">
          {document.stages.reduce((acc, s) => acc + s.durationMinutes, 0)} min total
        </span>
      </div>

      <div className="space-y-1 text-xs">
        {sections.map((section) => {
          const Icon = section.icon;
          const isActive = activeSectionId === section.id || 
            (section.children && section.children.some(c => c.id === activeSectionId));

          return (
            <div key={section.id} className="space-y-1">
              <button
                type="button"
                onClick={() => onSelectSection(section.id)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left transition-all group ${
                  isActive
                    ? 'bg-zinc-850 text-zinc-100 font-medium shadow-sm border border-zinc-750/70'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/80 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? 'text-zinc-200' : 'text-zinc-500 group-hover:text-zinc-400'}`} />
                  <span className="truncate">{section.label}</span>
                </div>
                {section.badge && (
                  <span className="text-[10px] font-mono text-zinc-500 bg-zinc-900/90 px-1.5 py-0.5 rounded shrink-0 max-w-[75px] truncate border border-zinc-800/50">
                    {section.badge}
                  </span>
                )}
              </button>

              {/* Sub-stages list */}
              {section.children && (
                <div className="pl-5 pr-1 py-1 space-y-1 border-l border-zinc-850/90 ml-3">
                  {section.children.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => onSelectSection(child.id)}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-left text-[11px] transition-colors ${
                        activeSectionId === child.id
                          ? 'bg-zinc-800 text-zinc-100 font-medium'
                          : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                      }`}
                    >
                      <span className="truncate pr-1">{child.label}</span>
                      <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                        {child.duration}
                      </span>
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={onAddStage}
                    className="w-full flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/90 font-mono transition-colors mt-1"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add Stage</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer summary stats */}
      <div className="mt-auto pt-4 border-t border-zinc-850/80 space-y-2 text-[11px] font-mono text-zinc-500">
        <div className="flex items-center justify-between">
          <span>Target Senority:</span>
          <span className="text-zinc-300 truncate max-w-[120px]">{document.seniority}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Rubric Dimensions:</span>
          <span className="text-zinc-300">{document.rubric.length} (100% total)</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Status:</span>
          <span className="text-emerald-400 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Active Plan
          </span>
        </div>
      </div>
    </nav>
  );
};
