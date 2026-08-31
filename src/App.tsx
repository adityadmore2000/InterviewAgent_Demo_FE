import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppState, InterviewerSkillDocument, ChatMessage } from './types';
import { PromptLanding } from './components/PromptLanding';
import { Workspace } from './components/Workspace';
import { generateSkillSpecFromPrompt } from './data/mockSkillData';
import { createAuthoringSession } from './api/authoringApi';

export default function App() {
  const [appState, setAppState] = useState<AppState>('landing');
  const [submittedPrompt, setSubmittedPrompt] = useState<string>('');
  const [skillDocument, setSkillDocument] = useState<InterviewerSkillDocument | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [designMd, setDesignMd] = useState<string>('');
  const [initialMessages, setInitialMessages] = useState<ChatMessage[]>([]);

  const handleSubmitPrompt = async (prompt: string) => {
    setSubmittedPrompt(prompt);
    setAppState('submitting');

    try {
      // Create session via backend API
      const session = await createAuthoringSession({ initialPrompt: prompt });
      setSessionId(session.session_id);
      setDesignMd(session.design_md);

      if (session.fe_document) {
        setSkillDocument(session.fe_document);
      } else {
        setSkillDocument(generateSkillSpecFromPrompt(prompt));
      }

      if (session.conversation_history && session.conversation_history.length > 0) {
        const mappedMsgs: ChatMessage[] = session.conversation_history.map((m, idx) => ({
          id: `msg-${idx}-${Date.now()}`,
          sender: m.sender,
          content: m.content,
          timestamp: 'Just now',
          isInitialPrompt: m.is_initial_prompt,
          suggestedActions: m.suggested_actions,
        }));
        setInitialMessages(mappedMsgs);
      } else {
        setInitialMessages([]);
      }
    } catch (err) {
      console.warn('Backend API unavailable, falling back to local client generation:', err);
      const fallbackDoc = generateSkillSpecFromPrompt(prompt);
      setSkillDocument(fallbackDoc);
      setSessionId(null);
      setDesignMd('');
      setInitialMessages([]);
    }

    setTimeout(() => {
      setAppState('workspace');
    }, 500);
  };

  const handleResetToLanding = () => {
    setAppState('landing');
    setSubmittedPrompt('');
    setSkillDocument(null);
    setSessionId(null);
    setDesignMd('');
    setInitialMessages([]);
  };

  return (
    <div className="relative min-h-screen w-screen bg-zinc-950 text-zinc-100 overflow-hidden select-none font-sans">
      <AnimatePresence mode="wait">
        {appState === 'landing' || appState === 'submitting' ? (
          <motion.div
            key="landing-view"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full h-full"
          >
            <PromptLanding
              onSubmit={handleSubmitPrompt}
              isSubmitting={appState === 'submitting'}
            />
          </motion.div>
        ) : (
          <motion.div
            key="workspace-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            {skillDocument && (
              <Workspace
                sessionId={sessionId}
                initialDesignMd={designMd}
                initialMessages={initialMessages}
                initialPrompt={submittedPrompt}
                skillDocument={skillDocument}
                onReset={handleResetToLanding}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
