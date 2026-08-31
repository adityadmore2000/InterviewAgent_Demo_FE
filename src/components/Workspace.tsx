import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { InterviewerSkillDocument, ChatMessage, InterviewStage } from '../types';
import { DesignAgentDrawer } from './DesignAgentDrawer';
import { DocumentToolbar } from './DocumentToolbar';
import { DocumentEditor } from './DocumentEditor';
import { DocumentOutline } from './DocumentOutline';
import { SkillSpecModal } from './SkillSpecModal';
import { SimulatorModal } from './SimulatorModal';

interface WorkspaceProps {
  initialPrompt: string;
  skillDocument: InterviewerSkillDocument;
  onReset: () => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({
  initialPrompt,
  skillDocument: initialDoc,
  onReset,
}) => {
  const [document, setDocument] = useState<InterviewerSkillDocument>(initialDoc);
  const [isDrawerCollapsed, setIsDrawerCollapsed] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [highlightedSectionId, setHighlightedSectionId] = useState<string | null>(null);
  const [activeOutlineSectionId, setActiveOutlineSectionId] = useState<string | null>('section-objective');
  const [isSpecModalOpen, setIsSpecModalOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  // Initialize conversation with the initial prompt and immediate agent response
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-initial-user',
      sender: 'user',
      content: initialPrompt,
      timestamp: 'Just now',
      isInitialPrompt: true,
    },
    {
      id: 'msg-initial-agent',
      sender: 'agent',
      content: `I've synthesized the structured interviewer document for ${initialDoc.title} (${initialDoc.seniority}).\n\nThe plan is organized into 6 core sections:\n1. Interview Objective & Competencies (${initialDoc.objective.coreCompetencies.length} items)\n2. Candidate Profile & Target Level\n3. Interviewer Persona & Directives (${initialDoc.persona.toneBadge})\n4. Ordered Interview Timeline (${initialDoc.stages.length} stages • ${initialDoc.stages.reduce((acc, s) => acc + s.durationMinutes, 0)}m)\n5. Scoring Rubric (${initialDoc.rubric.length} dimensions)\n6. Guardrails & Anti-Bias Policies\n\nWhat would you like to refine or test next?`,
      timestamp: 'Just now',
      suggestedActions: [
        'Add a deep-dive architecture scaling stage',
        'Tune persona to be more Socratic and challenging',
        'Tighten timeline to 45-minute format',
        'Add live coding fallback guardrail',
      ],
      attachedDocumentUpdates: [
        {
          sectionId: 'section-objective',
          sectionTitle: '1. Objective',
          description: `Configured ${initialDoc.objective.coreCompetencies.length} core competencies`,
        },
        {
          sectionId: 'section-stages',
          sectionTitle: '4. Structure',
          description: `Generated ${initialDoc.stages.length} ordered interview phases`,
        },
        {
          sectionId: 'section-rubric',
          sectionTitle: '5. Rubric',
          description: `Weighted 4-dimension scoring matrix`,
        },
      ],
    },
  ]);

  // Handle keyboard shortcuts (⌘B to toggle drawer)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'b' || e.key === 'B')) {
        e.preventDefault();
        setIsDrawerCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Jump smoothly to a section in the document
  const handleScrollToSection = (sectionId: string) => {
    setActiveOutlineSectionId(sectionId);
    setHighlightedSectionId(sectionId);

    const el = document.getElementById ? window.document.getElementById(sectionId) : null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    setTimeout(() => {
      setHighlightedSectionId(null);
    }, 2400);
  };

  const handleSendMessage = (userText: string) => {
    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      content: userText,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsThinking(true);

    // Mock intelligent agent design response & document refinement
    setTimeout(() => {
      let agentReply = '';
      let updates: { sectionId: string; sectionTitle: string; description: string }[] = [];
      let newSuggested: string[] = [];

      const lower = userText.toLowerCase();

      if (lower.includes('guardrail') || lower.includes('hint') || lower.includes('safety') || lower.includes('bias') || lower.includes('policy')) {
        agentReply = `I've updated the Guardrails & Safety Policies section. Added standardized 3-tier progressive hint escalation thresholds and explicit anti-bias evaluation requirements.`;
        updates = [
          {
            sectionId: 'section-guardrails',
            sectionTitle: '6. Guardrails',
            description: 'Configured 3-tier hint escalation & anti-bias logging',
          },
        ];
        newSuggested = [
          'Add non-disclosure policy checks',
          'Calibrate candidate timeout to 3 minutes',
          'Test in live simulator',
        ];

        setDocument((prev) => ({
          ...prev,
          guardrails: {
            ...prev.guardrails,
            hintEscalationPolicy:
              'Tier 1 (Nudge): Clarify problem domain constraint. Tier 2 (Directional): Suggest exploring decoupled message broker or caching. Tier 3 (Structural): Provide concrete failure scenario prompt.',
            biasProtections: [
              ...prev.guardrails.biasProtections,
              'Log rubric signals with anonymized candidate identifiers',
            ],
          },
          lastUpdated: 'Just now',
        }));
        handleScrollToSection('section-guardrails');

      } else if (lower.includes('persona') || lower.includes('tone') || lower.includes('socratic') || lower.includes('challeng')) {
        agentReply = `Adjusted Section 3 (Interviewer Persona). The interviewer will adopt a rigorous Socratic inquiry style, actively challenging architectural assumptions and probing secondary failure cascades without giving away answers.`;
        updates = [
          {
            sectionId: 'section-persona',
            sectionTitle: '3. Persona',
            description: 'Tuned tone to Socratic & Rigorous with edge-case follow-up directives',
          },
        ];
        newSuggested = [
          'Add candidate empathy guardrails',
          'Test interviewer tone in live simulator',
          'Review updated rubric weights',
        ];

        setDocument((prev) => ({
          ...prev,
          persona: {
            ...prev.persona,
            toneBadge: 'Socratic & Rigorous',
            styleDescription:
              'Deep Socratic interviewer actively pressure-testing architectural assumptions, edge-case failure cascades, and SLA trade-offs with composure and professional empathy.',
            socraticDirective:
              'When the candidate makes an architectural claim (e.g., "we will just use Redis"), ask them to justify throughput limits, evictions, and cache-stampede mitigation before accepting the answer.',
          },
          lastUpdated: 'Just now',
        }));
        handleScrollToSection('section-persona');

      } else if (lower.includes('timeline') || lower.includes('45') || lower.includes('time') || lower.includes('condens')) {
        agentReply = `I've recalibrated the interview timeline into a 45-minute format by rebalancing stage durations:\n• Stage 1 (0-5m): Problem Scoping\n• Stage 2 (5-20m): High-Level Architecture\n• Stage 3 (20-35m): Scaling & Resilience\n• Stage 4 (35-45m): Trade-offs & Candidate Q&A.`;
        updates = [
          {
            sectionId: 'section-stages',
            sectionTitle: '4. Structure',
            description: 'Rebalanced 4 stages to 45 min total',
          },
        ];
        newSuggested = [
          'Adjust question depth for 45m timebox',
          'Review rubric dimension weights',
          'Run live test in simulator',
        ];

        setDocument((prev) => ({
          ...prev,
          stages: prev.stages.map((st, i) => {
            if (i === 0) return { ...st, durationMinutes: 5 };
            if (i === 1) return { ...st, durationMinutes: 15 };
            if (i === 2) return { ...st, durationMinutes: 15 };
            return { ...st, durationMinutes: 10 };
          }),
          totalDurationMinutes: 45,
          lastUpdated: 'Just now',
        }));
        handleScrollToSection('section-stages');

      } else if (lower.includes('stage') || lower.includes('scaling') || lower.includes('add phase') || lower.includes('deep dive')) {
        const newOrder = document.stages.length + 1;
        const newStage: InterviewStage = {
          id: 'stage-' + Date.now(),
          order: newOrder,
          title: `Phase ${newOrder}: Deep Scaling & Fault Domain Resilience`,
          durationMinutes: 15,
          purpose: 'Assess distributed system resilience under extreme multi-region traffic spikes and vendor outages.',
          keyQuestions: [
            'How do you isolate blast radius when a primary database partition becomes unresponsive?',
            'What circuit breaker patterns and fallback caches are deployed?',
          ],
          adaptiveProbes: [
            {
              id: 'probe-' + Date.now(),
              trigger: 'If candidate relies solely on automatic cloud auto-scaling',
              followUp: 'Auto-scaling takes 2-4 minutes to boot new replicas. How do you protect downstream services during those first 180 seconds?',
            },
          ],
          evaluationFocus: 'Graceful degradation and fault domain decoupling.',
        };

        agentReply = `I've added a new interview stage: "Stage ${newOrder}: Deep Scaling & Fault Domain Resilience" with calibrated questions and adaptive probes.`;
        updates = [
          {
            sectionId: 'section-stages',
            sectionTitle: `4. Stage ${newOrder}`,
            description: 'Added Deep Scaling & Resilience assessment stage',
          },
        ];
        newSuggested = [
          'Test new scaling stage in simulator',
          'Adjust rubric scoring signals',
          'Export document spec',
        ];

        setDocument((prev) => ({
          ...prev,
          stages: [...prev.stages, newStage],
          lastUpdated: 'Just now',
        }));
        handleScrollToSection('section-stages');

      } else {
        agentReply = `I've incorporated your feedback into the interviewer skill document. The active sections have been updated and calibrated to reflect these requirements.`;
        updates = [
          {
            sectionId: 'section-objective',
            sectionTitle: 'Document Refined',
            description: 'Applied user guidance across interview structure',
          },
        ];
        newSuggested = [
          'Test in live interview simulator',
          'Export document as Markdown / JSON spec',
          'Refine evaluation rubric scoring weights',
        ];
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'agent-' + Date.now(),
          sender: 'agent',
          content: agentReply,
          timestamp: 'Just now',
          attachedDocumentUpdates: updates,
          suggestedActions: newSuggested,
        },
      ]);
      setIsThinking(false);
    }, 850);
  };

  const handleExportMarkdown = () => {
    const totalMinutes = document.stages.reduce((acc, s) => acc + s.durationMinutes, 0);
    const md = `# ${document.title}
Target Role: ${document.targetRole} (${document.seniority})
Domain: ${document.domain} | Total Duration: ${totalMinutes}m

## 1. Objective
${document.objective.summary}

## 2. Candidate Profile
${document.candidateProfile.experienceLevel}

## 3. Interviewer Persona
${document.persona.styleDescription}

## 4. Stages
${document.stages.map((s) => `### Stage ${s.order}: ${s.title} (${s.durationMinutes}m)\n${s.purpose}`).join('\n\n')}

## 5. Rubric
${document.rubric.map((r) => `- **${r.dimension}** (${r.weight}%): ${r.description}`).join('\n')}
`;

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${document.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 font-sans">
      {/* Left Design Agent Drawer */}
      <AnimatePresence mode="wait">
        {!isDrawerCollapsed && (
          <DesignAgentDrawer
            messages={messages}
            isThinking={isThinking}
            onSendMessage={handleSendMessage}
            onCollapse={() => setIsDrawerCollapsed(true)}
            onReset={onReset}
            isCollapsed={isDrawerCollapsed}
            activeSkillTitle={document.title}
            onJumpToSection={handleScrollToSection}
          />
        )}
      </AnimatePresence>

      {/* Main Workspace Area: Document Toolbar + Document Editor + Outline */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-zinc-950">
        {/* Document Top Action Toolbar */}
        <DocumentToolbar
          document={document}
          isDrawerCollapsed={isDrawerCollapsed}
          onOpenDrawer={() => setIsDrawerCollapsed(false)}
          onOpenSimulator={() => setIsSimulatorOpen(true)}
          onOpenSpecModal={() => setIsSpecModalOpen(true)}
          onExportMarkdown={handleExportMarkdown}
        />

        {/* Workspace Body: Document Editor (Left) + Document Outline (Right) */}
        <div className="flex-1 flex overflow-hidden">
          <DocumentEditor
            document={document}
            onUpdateDocument={(updated) => setDocument(updated)}
            highlightedSectionId={highlightedSectionId}
            onAskAgentAboutSection={(prompt) => handleSendMessage(prompt)}
          />

          <DocumentOutline
            document={document}
            activeSectionId={activeOutlineSectionId}
            onSelectSection={handleScrollToSection}
            onAddStage={() => {
              handleSendMessage('Add a new structured interview stage for system resilience');
            }}
          />
        </div>
      </main>

      {/* Spec Schema Modal */}
      <AnimatePresence>
        {isSpecModalOpen && (
          <SkillSpecModal
            document={document}
            onClose={() => setIsSpecModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Live Skill Simulator Modal */}
      <AnimatePresence>
        {isSimulatorOpen && (
          <SimulatorModal
            document={document}
            onClose={() => setIsSimulatorOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
