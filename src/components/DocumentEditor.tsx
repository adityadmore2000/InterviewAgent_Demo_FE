import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Target, 
  UserCheck, 
  Sparkles, 
  ListOrdered, 
  Award, 
  ShieldCheck, 
  Clock, 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  HelpCircle, 
  CheckCircle2, 
  AlertTriangle, 
  MessageSquare, 
  ChevronDown, 
  ChevronUp, 
  Zap, 
  Edit3, 
  Check,
  FileText,
  CornerDownRight
} from 'lucide-react';
import { 
  InterviewerSkillDocument, 
  InterviewStage, 
  AdaptiveProbe, 
  RubricCriterion, 
  RubricSignal 
} from '../types';

interface DocumentEditorProps {
  document: InterviewerSkillDocument;
  onUpdateDocument: (updated: InterviewerSkillDocument) => void;
  highlightedSectionId: string | null;
  onAskAgentAboutSection: (prompt: string) => void;
}

export const DocumentEditor: React.FC<DocumentEditorProps> = ({
  document,
  onUpdateDocument,
  highlightedSectionId,
  onAskAgentAboutSection,
}) => {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(document.title);
  const [newCompetency, setNewCompetency] = useState('');
  const [newQuestionStageId, setNewQuestionStageId] = useState<string | null>(null);
  const [newQuestionText, setNewQuestionText] = useState('');
  const [activeTab, setActiveTab] = useState<string | null>(null);

  // Sync title input with document changes
  useEffect(() => {
    setTitleInput(document.title);
  }, [document.title]);

  // Handle stage updates
  const handleUpdateStage = (stageId: string, updates: Partial<InterviewStage>) => {
    const updatedStages = document.stages.map((st) =>
      st.id === stageId ? { ...st, ...updates } : st
    );
    onUpdateDocument({
      ...document,
      stages: updatedStages,
      lastUpdated: 'Just now',
    });
  };

  const handleAddStage = () => {
    const newOrder = document.stages.length + 1;
    const newStage: InterviewStage = {
      id: 'stage-' + Date.now(),
      order: newOrder,
      title: `Phase ${newOrder}: Core Assessment`,
      durationMinutes: 15,
      purpose: 'Assess technical problem solving, domain competency, and architecture depth.',
      keyQuestions: [
        'How would you approach designing the primary workflow for this system?',
      ],
      adaptiveProbes: [
        {
          id: 'probe-' + Date.now(),
          trigger: 'If candidate introduces unvalidated third-party services',
          followUp: 'How do you evaluate vendor reliability, latency SLAs, and data privacy risks?',
        },
      ],
      evaluationFocus: 'Technical trade-offs and structural decoupling.',
    };

    onUpdateDocument({
      ...document,
      stages: [...document.stages, newStage],
      lastUpdated: 'Just now',
    });
  };

  const handleDeleteStage = (stageId: string) => {
    const filtered = document.stages
      .filter((s) => s.id !== stageId)
      .map((s, idx) => ({ ...s, order: idx + 1 }));
    onUpdateDocument({
      ...document,
      stages: filtered,
      lastUpdated: 'Just now',
    });
  };

  const handleMoveStage = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= document.stages.length) return;

    const newStages = [...document.stages];
    const [moved] = newStages.splice(index, 1);
    newStages.splice(targetIdx, 0, moved);

    const reordered = newStages.map((s, idx) => ({ ...s, order: idx + 1 }));
    onUpdateDocument({
      ...document,
      stages: reordered,
      lastUpdated: 'Just now',
    });
  };

  const handleAddKeyQuestion = (stageId: string) => {
    if (!newQuestionText.trim()) return;
    const updatedStages = document.stages.map((st) => {
      if (st.id === stageId) {
        return {
          ...st,
          keyQuestions: [...st.keyQuestions, newQuestionText.trim()],
        };
      }
      return st;
    });

    onUpdateDocument({
      ...document,
      stages: updatedStages,
      lastUpdated: 'Just now',
    });
    setNewQuestionText('');
    setNewQuestionStageId(null);
  };

  const handleRemoveKeyQuestion = (stageId: string, qIdx: number) => {
    const updatedStages = document.stages.map((st) => {
      if (st.id === stageId) {
        return {
          ...st,
          keyQuestions: st.keyQuestions.filter((_, i) => i !== qIdx),
        };
      }
      return st;
    });

    onUpdateDocument({
      ...document,
      stages: updatedStages,
      lastUpdated: 'Just now',
    });
  };

  const handleAddCompetency = () => {
    if (!newCompetency.trim()) return;
    onUpdateDocument({
      ...document,
      objective: {
        ...document.objective,
        coreCompetencies: [...document.objective.coreCompetencies, newCompetency.trim()],
      },
      lastUpdated: 'Just now',
    });
    setNewCompetency('');
  };

  const handleRemoveCompetency = (idx: number) => {
    onUpdateDocument({
      ...document,
      objective: {
        ...document.objective,
        coreCompetencies: document.objective.coreCompetencies.filter((_, i) => i !== idx),
      },
      lastUpdated: 'Just now',
    });
  };

  const totalMinutes = document.stages.reduce((acc, s) => acc + s.durationMinutes, 0);

  return (
    <article 
      aria-label="Interviewer Skill Document"
      className="flex-1 h-full overflow-y-auto bg-zinc-950 px-4 sm:px-8 lg:px-16 py-10 selection:bg-zinc-800 text-zinc-100"
    >
      <div className="max-w-4xl mx-auto space-y-12 pb-24">
        
        {/* ========================================================================= */}
        {/* DOCUMENT HEADER & METADATA                                                */}
        {/* ========================================================================= */}
        <header id="section-header" className="space-y-4 border-b border-zinc-800/80 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-zinc-400">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 font-semibold">
                INTERVIEW PLAN SPEC
              </span>
              <span>•</span>
              <span>Updated {document.lastUpdated}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Duration:</span>
              <span className="text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                {totalMinutes} Minutes
              </span>
            </div>
          </div>

          {/* Editable Document Title */}
          <div className="group relative">
            {editingTitle ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  onBlur={() => {
                    setEditingTitle(false);
                    onUpdateDocument({ ...document, title: titleInput });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setEditingTitle(false);
                      onUpdateDocument({ ...document, title: titleInput });
                    }
                  }}
                  autoFocus
                  className="w-full text-2xl sm:text-4xl font-bold text-zinc-100 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setEditingTitle(false);
                    onUpdateDocument({ ...document, title: titleInput });
                  }}
                  className="p-2 rounded-lg bg-zinc-800 text-zinc-200"
                >
                  <Check className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <h1 
                onClick={() => setEditingTitle(true)}
                className="text-2xl sm:text-4xl font-bold tracking-tight text-zinc-100 cursor-pointer hover:text-white flex items-center gap-3 transition-colors"
              >
                <span>{document.title}</span>
                <Edit3 className="h-4 w-4 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity" />
              </h1>
            )}
          </div>

          {/* Key Target Metadata Pills */}
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
              <span className="text-zinc-500 font-mono">Target Role:</span>
              <span className="font-medium text-zinc-200">{document.targetRole}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
              <span className="text-zinc-500 font-mono">Seniority:</span>
              <span className="font-medium text-zinc-200">{document.seniority}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
              <span className="text-zinc-500 font-mono">Domain:</span>
              <span className="font-medium text-zinc-300">{document.domain}</span>
            </div>
          </div>
        </header>


        {/* ========================================================================= */}
        {/* SECTION 1: INTERVIEW OBJECTIVE & CORE COMPETENCIES                        */}
        {/* ========================================================================= */}
        <section 
          id="section-objective"
          className={`space-y-4 rounded-2xl p-6 transition-all duration-300 ${
            highlightedSectionId === 'section-objective'
              ? 'bg-zinc-900/90 ring-1 ring-emerald-500/50'
              : 'bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
                <Target className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-semibold text-zinc-100 tracking-tight">
                1. Interview Objective & Scope
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onAskAgentAboutSection('Refine the core interview objectives and target competencies')}
              className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1 font-mono transition-colors"
            >
              <Zap className="h-3 w-3 text-amber-400" />
              <span>Ask Agent to Refine</span>
            </button>
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed font-sans">
            {document.objective.summary}
          </p>

          {/* Competency tags list */}
          <div className="space-y-2 pt-2">
            <span className="text-xs font-mono text-zinc-400 uppercase tracking-wider">
              Core Evaluated Competencies:
            </span>
            <div className="flex flex-wrap gap-2">
              {document.objective.coreCompetencies.map((comp, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 group"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>{comp}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCompetency(idx)}
                    className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 transition-opacity ml-1"
                  >
                    ×
                  </button>
                </div>
              ))}

              {/* Add Competency Input */}
              <div className="flex items-center gap-1">
                <input
                  type="text"
                  placeholder="+ Add competency..."
                  value={newCompetency}
                  onChange={(e) => setNewCompetency(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCompetency();
                    }
                  }}
                  className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-600 w-36"
                />
              </div>
            </div>
          </div>

          {/* Success Criteria Callout */}
          <div className="mt-4 p-4 rounded-xl bg-zinc-950/80 border border-zinc-800/80 flex items-start gap-3">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <span className="font-semibold text-zinc-200 font-mono">Calibrated Success Criteria:</span>
              <p className="text-zinc-400 leading-relaxed">{document.objective.successCriteria}</p>
            </div>
          </div>
        </section>


        {/* ========================================================================= */}
        {/* SECTION 2: CANDIDATE PROFILE & TARGET SENIORITY                           */}
        {/* ========================================================================= */}
        <section 
          id="section-profile"
          className={`space-y-4 rounded-2xl p-6 transition-all duration-300 ${
            highlightedSectionId === 'section-profile'
              ? 'bg-zinc-900/90 ring-1 ring-emerald-500/50'
              : 'bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
                <UserCheck className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-semibold text-zinc-100 tracking-tight">
                2. Target Candidate Profile
              </h2>
            </div>
            <span className="text-xs font-mono text-zinc-400 bg-zinc-950 px-2.5 py-1 rounded-md border border-zinc-800">
              {document.seniority}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-850 space-y-2">
              <span className="font-mono uppercase text-zinc-400 font-semibold">Experience & Background:</span>
              <p className="text-zinc-300 leading-relaxed">{document.candidateProfile.experienceLevel}</p>
            </div>

            <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-850 space-y-2">
              <span className="font-mono uppercase text-zinc-400 font-semibold">Target Competency Tags:</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {document.candidateProfile.targetSkills.map((sk, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 font-mono text-[11px]"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs pt-1">
            <span className="font-mono uppercase text-zinc-400 font-semibold">Required Baseline Prerequisites:</span>
            <ul className="space-y-1.5 pl-1">
              {document.candidateProfile.prerequisites.map((req, idx) => (
                <li key={idx} className="flex items-start gap-2 text-zinc-300">
                  <span className="text-zinc-500 mt-1">•</span>
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>


        {/* ========================================================================= */}
        {/* SECTION 3: INTERVIEWER PERSONA & TONE DIRECTIVES                          */}
        {/* ========================================================================= */}
        <section 
          id="section-persona"
          className={`space-y-4 rounded-2xl p-6 transition-all duration-300 ${
            highlightedSectionId === 'section-persona'
              ? 'bg-zinc-900/90 ring-1 ring-emerald-500/50'
              : 'bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
                <Sparkles className="h-4 w-4" />
              </div>
              <h2 className="text-lg font-semibold text-zinc-100 tracking-tight">
                3. Interviewer Persona & Tone Directives
              </h2>
            </div>
            <span className="text-xs font-mono text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/20">
              {document.persona.toneBadge}
            </span>
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed font-sans">
            {document.persona.styleDescription}
          </p>

          <div className="space-y-2 pt-1 text-xs">
            <span className="font-mono uppercase text-zinc-400 font-semibold">Behavioral Directives:</span>
            <div className="space-y-1.5">
              {document.persona.behavioralRules.map((rule, idx) => (
                <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-zinc-950/70 border border-zinc-850 text-zinc-300">
                  <span className="text-zinc-500 font-mono text-[11px] mt-0.5">#{idx + 1}</span>
                  <span className="leading-relaxed">{rule}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Socratic Guideline Callout */}
          {document.persona.socraticDirective && (
            <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-900/40 flex items-start gap-3">
              <Sparkles className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <span className="font-semibold text-indigo-300 font-mono">Socratic Follow-Up Directive:</span>
                <p className="text-zinc-300 leading-relaxed">{document.persona.socraticDirective}</p>
              </div>
            </div>
          )}
        </section>


        {/* ========================================================================= */}
        {/* SECTION 4: INTERVIEW STRUCTURE & ORDERED STAGES                           */}
        {/* ========================================================================= */}
        <section 
          id="section-stages"
          className="space-y-6 pt-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-zinc-800">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
                <ListOrdered className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-zinc-100 tracking-tight">
                  4. Interview Structure & Timeline
                </h2>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Ordered chronological progression ({document.stages.length} stages • {totalMinutes}m total)
                </p>
              </div>
            </div>

            <button
              type="button"
              id="add-stage-btn"
              onClick={handleAddStage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition-all shadow-sm active:scale-95 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Stage</span>
            </button>
          </div>

          {/* Stage Cards List */}
          <div className="space-y-5">
            {document.stages.map((stage, idx) => {
              const isHighlighted = highlightedSectionId === `stage-${stage.id}`;

              return (
                <div
                  key={stage.id}
                  id={`stage-${stage.id}`}
                  className={`rounded-2xl p-6 transition-all duration-300 space-y-4 ${
                    isHighlighted
                      ? 'bg-zinc-900/90 ring-2 ring-emerald-500/60 shadow-xl'
                      : 'bg-zinc-900/50 border border-zinc-850 hover:border-zinc-750'
                  }`}
                >
                  {/* Stage Top Header */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="h-7 w-7 rounded-lg bg-zinc-800 border border-zinc-700 font-mono font-bold text-xs flex items-center justify-center text-zinc-200">
                        {stage.order}
                      </span>
                      <h3 className="font-semibold text-base text-zinc-100 tracking-tight">
                        {stage.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Duration Badge & Editor */}
                      <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs font-mono text-zinc-300">
                        <Clock className="h-3 w-3 text-zinc-400" />
                        <input
                          type="number"
                          min={1}
                          max={120}
                          value={stage.durationMinutes}
                          onChange={(e) =>
                            handleUpdateStage(stage.id, {
                              durationMinutes: parseInt(e.target.value) || 5,
                            })
                          }
                          className="w-10 bg-transparent text-right font-medium text-emerald-400 focus:outline-none"
                        />
                        <span>min</span>
                      </div>

                      {/* Reorder Buttons */}
                      <button
                        type="button"
                        onClick={() => handleMoveStage(idx, 'up')}
                        disabled={idx === 0}
                        title="Move Up"
                        className="p-1 rounded-lg text-zinc-500 hover:text-zinc-200 disabled:opacity-30 transition-colors"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveStage(idx, 'down')}
                        disabled={idx === document.stages.length - 1}
                        title="Move Down"
                        className="p-1 rounded-lg text-zinc-500 hover:text-zinc-200 disabled:opacity-30 transition-colors"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>

                      {/* Delete Button */}
                      {document.stages.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteStage(stage.id)}
                          title="Delete Stage"
                          className="p-1 rounded-lg text-zinc-500 hover:text-rose-400 transition-colors ml-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Stage Purpose */}
                  <p className="text-xs text-zinc-300 leading-relaxed pl-10 font-sans">
                    {stage.purpose}
                  </p>

                  {/* Key Questions List */}
                  <div className="pl-10 space-y-2 text-xs">
                    <div className="flex items-center justify-between text-zinc-400 font-mono">
                      <span>Key Assessment Prompts ({stage.keyQuestions.length}):</span>
                    </div>

                    <div className="space-y-1.5">
                      {stage.keyQuestions.map((q, qIdx) => (
                        <div
                          key={qIdx}
                          className="flex items-start justify-between gap-2 p-3 rounded-xl bg-zinc-950 border border-zinc-850 text-zinc-200 group"
                        >
                          <div className="flex items-start gap-2.5">
                            <span className="font-mono text-zinc-500 text-[11px] mt-0.5">
                              Q{qIdx + 1}
                            </span>
                            <span className="leading-relaxed">{q}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveKeyQuestion(stage.id, qIdx)}
                            className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 transition-opacity shrink-0 p-0.5"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Add Key Question Box */}
                    {newQuestionStageId === stage.id ? (
                      <div className="flex gap-2 pt-1">
                        <input
                          type="text"
                          placeholder="Type new interviewer question..."
                          value={newQuestionText}
                          onChange={(e) => setNewQuestionText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddKeyQuestion(stage.id);
                            }
                          }}
                          autoFocus
                          className="flex-1 bg-zinc-950 border border-zinc-750 rounded-xl px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleAddKeyQuestion(stage.id)}
                          className="px-3 py-1.5 rounded-xl bg-zinc-100 text-zinc-950 font-semibold text-xs"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNewQuestionStageId(null);
                            setNewQuestionText('');
                          }}
                          className="px-2 py-1.5 rounded-xl bg-zinc-800 text-zinc-400 text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setNewQuestionStageId(stage.id);
                          setNewQuestionText('');
                        }}
                        className="text-[11px] text-zinc-400 hover:text-zinc-200 font-mono flex items-center gap-1 pt-1 transition-colors"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Add Question</span>
                      </button>
                    )}
                  </div>

                  {/* Adaptive Probes Callout */}
                  {stage.adaptiveProbes.length > 0 && (
                    <div className="pl-10 pt-2 space-y-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400/90 flex items-center gap-1.5">
                        <Zap className="h-3 w-3" />
                        <span>Adaptive Probing Branches:</span>
                      </span>

                      <div className="space-y-2">
                        {stage.adaptiveProbes.map((probe) => (
                          <div
                            key={probe.id}
                            className="p-3 rounded-xl bg-amber-950/20 border border-amber-900/30 text-xs space-y-1.5"
                          >
                            <div className="flex items-center gap-1.5 font-mono text-[11px] text-amber-300">
                              <CornerDownRight className="h-3 w-3" />
                              <span>Trigger: {probe.trigger}</span>
                            </div>
                            <p className="text-zinc-200 pl-4 leading-relaxed font-sans">
                              "{probe.followUp}"
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Evaluation focus badge */}
                  <div className="pl-10 pt-1 flex items-center gap-2 text-[11px] font-mono text-zinc-500">
                    <span className="text-zinc-400">Target Signal:</span>
                    <span className="text-zinc-300">{stage.evaluationFocus}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>


        {/* ========================================================================= */}
        {/* SECTION 5: EVALUATION RUBRIC & SCORING CRITERIA                           */}
        {/* ========================================================================= */}
        <section 
          id="section-rubric"
          className={`space-y-6 rounded-2xl p-6 transition-all duration-300 ${
            highlightedSectionId === 'section-rubric'
              ? 'bg-zinc-900/90 ring-1 ring-emerald-500/50'
              : 'bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
                <Award className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-zinc-100 tracking-tight">
                  5. Evaluation Criteria & Scoring Rubric
                </h2>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Calibrated scoring signals weighted across {document.rubric.length} dimensions
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-950 border border-zinc-800 text-xs font-mono text-emerald-400">
              <span>Total Weight: 100%</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {document.rubric.map((crit) => (
              <div
                key={crit.id}
                className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-850 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h4 className="font-semibold text-xs sm:text-sm text-zinc-100">
                      {crit.dimension}
                    </h4>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-900 text-emerald-400 border border-zinc-800">
                      {crit.weight}%
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {crit.description}
                  </p>
                </div>

                {/* Signals */}
                <div className="space-y-1.5 pt-2 border-t border-zinc-850/80 text-[11px]">
                  <span className="font-mono uppercase text-zinc-500 font-semibold text-[10px]">
                    Scoring Indicators:
                  </span>
                  <div className="space-y-1">
                    {crit.signals.map((sig) => (
                      <div
                        key={sig.id}
                        className={`flex items-start gap-1.5 p-1.5 rounded-lg ${
                          sig.type === 'positive'
                            ? 'bg-emerald-950/20 text-emerald-300 border border-emerald-900/30'
                            : 'bg-rose-950/20 text-rose-300 border border-rose-900/30'
                        }`}
                      >
                        <span className="font-bold text-xs shrink-0">
                          {sig.type === 'positive' ? '+' : '−'}
                        </span>
                        <span className="leading-tight">{sig.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>


        {/* ========================================================================= */}
        {/* SECTION 6: GUARDRAILS & SAFETY POLICIES                                   */}
        {/* ========================================================================= */}
        <section 
          id="section-guardrails"
          className={`space-y-4 rounded-2xl p-6 transition-all duration-300 ${
            highlightedSectionId === 'section-guardrails'
              ? 'bg-zinc-900/90 ring-1 ring-emerald-500/50'
              : 'bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-zinc-100 tracking-tight">
                  6. Guardrails & Safety Policies
                </h2>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Anti-bias compliance, timeout protocols, and hint escalation
                </p>
              </div>
            </div>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
              Enforced Active
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Anti Bias */}
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-850 space-y-2">
              <span className="font-mono uppercase text-zinc-300 font-semibold flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                Anti-Bias Evaluation Protections:
              </span>
              <ul className="space-y-1.5 pl-2 text-zinc-400">
                {document.guardrails.biasProtections.map((p, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-500">•</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Hint Escalation Policy */}
            <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-850 space-y-1.5">
              <span className="font-mono uppercase text-zinc-300 font-semibold flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-amber-400" />
                Standardized Hint Escalation Policy:
              </span>
              <p className="text-zinc-400 leading-relaxed">
                {document.guardrails.hintEscalationPolicy}
              </p>
            </div>

            {/* Prohibited Topics */}
            <div className="p-4 rounded-xl bg-rose-950/15 border border-rose-900/30 space-y-1.5">
              <span className="font-mono uppercase text-rose-300 font-semibold flex items-center gap-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                Strictly Prohibited Query Categories:
              </span>
              <ul className="space-y-1 pl-2 text-zinc-300">
                {document.guardrails.prohibitedTopics.map((top, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-rose-200/90">
                    <span>✕</span>
                    <span>{top}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

      </div>
    </article>
  );
};
