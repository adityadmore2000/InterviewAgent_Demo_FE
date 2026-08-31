import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Copy, Check, Download, FileText, Code } from 'lucide-react';
import { InterviewerSkillDocument } from '../types';

interface SkillSpecModalProps {
  document: InterviewerSkillDocument | null;
  designMd?: string;
  onClose: () => void;
}

export const SkillSpecModal: React.FC<SkillSpecModalProps> = ({
  document,
  designMd,
  onClose,
}) => {
  if (!document) return null;

  const [activeTab, setActiveTab] = useState<'json' | 'prompt'>('prompt');
  const [copied, setCopied] = useState(false);

  const jsonContent = JSON.stringify(document, null, 2);

  const totalMinutes = document.stages.reduce((acc, s) => acc + s.durationMinutes, 0);

  const fallbackMarkdown = `# INTERVIEWER SKILL SPECIFICATION
## Title: ${document.title}
## Target Role: ${document.targetRole} (${document.seniority})
## Domain: ${document.domain}
## Total Session Time: ${totalMinutes} minutes
## Version: ${document.version} | Last Updated: ${document.lastUpdated}

---

### 1. INTERVIEW OBJECTIVE & SCOPE
${document.objective.summary}

**Core Competencies Evaluated:**
${document.objective.coreCompetencies.map((c) => `- ${c}`).join('\n')}

**Calibrated Success Criteria:**
${document.objective.successCriteria}

---

### 2. CANDIDATE PROFILE & TARGET SENIORITY
- **Target Experience Level:** ${document.candidateProfile.experienceLevel}
- **Target Skills:** ${document.candidateProfile.targetSkills.join(', ')}
- **Required Prerequisites:**
${document.candidateProfile.prerequisites.map((p) => `  * ${p}`).join('\n')}

---

### 3. INTERVIEWER PERSONA & TONE DIRECTIVES
- **Tone Profile:** ${document.persona.toneBadge}
- **Style Description:** ${document.persona.styleDescription}
- **Behavioral Directives:**
${document.persona.behavioralRules.map((r, i) => `  ${i + 1}. ${r}`).join('\n')}
${document.persona.socraticDirective ? `\n**Socratic Follow-Up Directive:**\n${document.persona.socraticDirective}` : ''}

---

### 4. ORDERED INTERVIEW TIMELINE & STRUCTURE
${document.stages
  .map(
    (stage) => `#### Stage ${stage.order}: ${stage.title} (${stage.durationMinutes} minutes)
**Purpose:** ${stage.purpose}
**Target Signal:** ${stage.evaluationFocus}

**Key Assessment Prompts:**
${stage.keyQuestions.map((q, i) => `  ${i + 1}. ${q}`).join('\n')}

${
  stage.adaptiveProbes.length > 0
    ? `**Adaptive Probing Branches:**\n${stage.adaptiveProbes
        .map((pr) => `  * Trigger: "${pr.trigger}" -> Probe: "${pr.followUp}"`)
        .join('\n')}`
    : ''
}`
  )
  .join('\n\n')}

---

### 5. EVALUATION RUBRIC & SCORING WEIGHTS
${document.rubric
  .map(
    (crit) => `#### Dimension: ${crit.dimension} (Weight: ${crit.weight}%)
${crit.description}

**Scoring Indicators:**
${crit.signals
  .map((s) => `  [${s.type === 'positive' ? 'POSITIVE (+)' : 'NEGATIVE (-)'}] ${s.text}`)
  .join('\n')}`
  )
  .join('\n\n')}

---

### 6. GUARDRAILS & SAFETY POLICIES
- **Anti-Bias Protections:**
${document.guardrails.biasProtections.map((b) => `  * ${b}`).join('\n')}

- **Hint Escalation Protocol:**
  ${document.guardrails.hintEscalationPolicy}

- **Prohibited Categories:**
${document.guardrails.prohibitedTopics.map((t) => `  * [BLOCKED] ${t}`).join('\n')}

- **Candidate Timeout & Pacing:**
  ${document.guardrails.timeoutProtocol}
`;

  const markdownContent = designMd && designMd.trim().length > 0 ? designMd : fallbackMarkdown;
  const currentContent = activeTab === 'json' ? jsonContent : markdownContent;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([currentContent], {
      type: activeTab === 'json' ? 'application/json' : 'text/markdown',
    });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${document.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${activeTab === 'json' ? 'json' : 'md'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/70">
          <div className="flex items-center gap-3">
            <h3 className="font-semibold text-sm text-zinc-100">
              Interviewer Skill Specification
            </h3>
            <div className="flex items-center bg-zinc-850 p-0.5 rounded-lg border border-zinc-750 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('prompt')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
                  activeTab === 'prompt'
                    ? 'bg-zinc-700 text-white font-medium shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                <span>design.md (Markdown)</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('json')}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition-colors ${
                  activeTab === 'json'
                    ? 'bg-zinc-700 text-white font-medium shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Code className="h-3.5 w-3.5" />
                <span>fe_document (JSON)</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 text-xs text-zinc-200 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400 font-medium">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="p-1.5 rounded-xl bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 text-zinc-200 transition-colors"
              title="Download File"
            >
              <Download className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors ml-1"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Code View */}
        <div className="p-5 overflow-auto flex-1 bg-zinc-950 font-mono text-xs text-zinc-300 leading-relaxed">
          <pre className="select-text whitespace-pre-wrap">{currentContent}</pre>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-500 font-mono bg-zinc-950/80">
          <span>Format: {activeTab === 'prompt' ? 'design.md (AST Markdown)' : 'InterviewerSkillDocument (JSON)'}</span>
          <span>Interviewer Skill Document • Version {document.version}</span>
        </div>
      </motion.div>
    </motion.div>
  );
};
