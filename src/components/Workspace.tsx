import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { InterviewerSkillDocument, ChatMessage, InterviewStage } from '../types';
import { DesignAgentDrawer } from './DesignAgentDrawer';
import { DocumentToolbar } from './DocumentToolbar';
import { DocumentEditor } from './DocumentEditor';
import { DocumentOutline } from './DocumentOutline';
import { SkillSpecModal } from './SkillSpecModal';
import { SimulatorModal } from './SimulatorModal';
import { postAuthoringMessage, syncAuthoringFeDocument, proceedAuthoringSession } from '../api/authoringApi';

interface WorkspaceProps {
  sessionId?: string | null;
  initialDesignMd?: string;
  initialMessages?: ChatMessage[];
  initialPrompt: string;
  skillDocument: InterviewerSkillDocument;
  onReset: () => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({
  sessionId,
  initialDesignMd = '',
  initialMessages = [],
  initialPrompt,
  skillDocument: initialDoc,
  onReset,
}) => {
  const [document, setDocument] = useState<InterviewerSkillDocument>(initialDoc);
  const [designMd, setDesignMd] = useState<string>(initialDesignMd);
  const [isDrawerCollapsed, setIsDrawerCollapsed] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isProceeding, setIsProceeding] = useState(false);
  const [proceedStatus, setProceedStatus] = useState<string | null>(null);
  const [highlightedSectionId, setHighlightedSectionId] = useState<string | null>(null);
  const [activeOutlineSectionId, setActiveOutlineSectionId] = useState<string | null>('section-objective');
  const [isSpecModalOpen, setIsSpecModalOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  // Initialize conversation history from backend or initial prompt
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    if (initialMessages && initialMessages.length > 0) {
      return initialMessages;
    }
    return [
      {
        id: 'msg-initial-user',
        sender: 'user',
        content: initialPrompt,
        timestamp: 'Just now',
        isInitialPrompt: true,
      },
    ];
  });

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

    const el = window.document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    setTimeout(() => {
      setHighlightedSectionId(null);
    }, 2400);
  };

  const handleSendMessage = async (userText: string) => {
    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      content: userText,
      timestamp: 'Just now',
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsThinking(true);

    if (sessionId) {
      try {
        const reply = await postAuthoringMessage(sessionId, userText);

        if (reply.fe_document) {
          setDocument(reply.fe_document);
        }
        if (reply.design_md) {
          setDesignMd(reply.design_md);
        }

        const agentMsg: ChatMessage = {
          id: 'agent-' + Date.now(),
          sender: 'agent',
          content: reply.agent_message,
          timestamp: 'Just now',
          suggestedActions: reply.suggested_actions || [],
        };

        setMessages((prev) => [...prev, agentMsg]);
        setIsThinking(false);
        return;
      } catch (err) {
        console.error('Design agent API call failed:', err);
        setMessages((prev) => [
          ...prev,
          {
            id: 'agent-err-' + Date.now(),
            sender: 'agent',
            content: `⚠️ Failed to reach the ADK Design Agent (${err instanceof Error ? err.message : String(err)}). Please ensure the backend server is running on http://localhost:7860.`,
            timestamp: 'Just now',
          },
        ]);
        setIsThinking(false);
        return;
      }
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: 'agent-err-' + Date.now(),
          sender: 'agent',
          content: '⚠️ No active backend session ID. Please start a session with the backend server running.',
          timestamp: 'Just now',
        },
      ]);
      setIsThinking(false);
    }
  };

  const handleUpdateDocument = async (updated: InterviewerSkillDocument) => {
    setDocument(updated);

    if (sessionId) {
      try {
        const syncRes = await syncAuthoringFeDocument(sessionId, updated);
        if (syncRes.design_md) {
          setDesignMd(syncRes.design_md);
        }
      } catch (err) {
        console.warn('Failed to sync document changes to backend:', err);
      }
    }
  };

  const handleProceed = async () => {
    if (!sessionId) {
      setProceedStatus('ERROR');
      return;
    }

    setIsProceeding(true);
    try {
      const res = await proceedAuthoringSession(sessionId);
      setProceedStatus(res.status);
      if (res.fe_document) {
        setDocument(res.fe_document);
      }

      let agentSummary = '';
      if (res.status === 'PUBLISHED') {
        agentSummary = `Skill package published successfully! Skill ID: \`${res.skill_id}\` (Version: \`${res.skill_version}\`). All policies and coverage checks passed cleanly.`;
      } else if (res.status === 'VALIDATED') {
        agentSummary = `Design validated successfully! All rubric coverage, timing, and safety policies are satisfied.`;
      } else if (res.status === 'ESCALATED') {
        const findingsList = res.findings.map((f) => `• [${f.code}] ${f.message}`).join('\n');
        agentSummary = `Validation requires user review:\n${findingsList}`;
      } else {
        agentSummary = `Validation encountered diagnostic errors. Please review the design document syntax.`;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: 'proceed-' + Date.now(),
          sender: 'agent',
          content: agentSummary,
          timestamp: 'Just now',
          suggestedActions: [
            'Test in live simulator',
            'Export SKILL package',
            'Review scoring rubric',
          ],
        },
      ]);
    } catch (err) {
      console.error('Proceed call failed:', err);
      setProceedStatus('ERROR');
    } finally {
      setIsProceeding(false);
    }
  };

  const handleExportMarkdown = () => {
    const content = designMd && designMd.trim().length > 0 ? designMd : (
      `# ${document.title}\n` +
      `Target Role: ${document.targetRole} (${document.seniority})\n` +
      `Domain: ${document.domain} | Total Duration: ${document.totalDurationMinutes}m\n\n` +
      `## 1. Objective\n${document.objective.summary}\n\n` +
      `## 2. Candidate Profile\n${document.candidateProfile.experienceLevel}\n\n` +
      `## 3. Interviewer Persona\n${document.persona.styleDescription}\n\n` +
      `## 4. Stages\n` +
      document.stages.map((s) => `### Stage ${s.order}: ${s.title} (${s.durationMinutes}m)\n${s.purpose}`).join('\n\n') +
      `\n\n## 5. Rubric\n` +
      document.rubric.map((r) => `- **${r.dimension}** (${r.weight}%): ${r.description}`).join('\n')
    );

    const blob = new Blob([content], { type: 'text/markdown' });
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
          onProceed={handleProceed}
          isProceeding={isProceeding}
          proceedStatus={proceedStatus}
        />

        {/* Workspace Body: Document Editor (Left) + Document Outline (Right) */}
        <div className="flex-1 flex overflow-hidden">
          <DocumentEditor
            document={document}
            onUpdateDocument={handleUpdateDocument}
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
            designMd={designMd}
            onClose={() => setIsSpecModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Live Skill Simulator & Voice Interview Modal */}
      <AnimatePresence>
        {isSimulatorOpen && (
          <SimulatorModal
            document={document}
            sessionId={sessionId}
            designMd={designMd}
            onClose={() => setIsSimulatorOpen(false)}
            onFixWithAgent={(issue) => {
              setIsSimulatorOpen(false);
              setIsDrawerCollapsed(false);
              handleSendMessage(`Please fix this schema validation finding: ${issue}`);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
