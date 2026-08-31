import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppState, InterviewerSkillDocument } from './types';
import { PromptLanding } from './components/PromptLanding';
import { Workspace } from './components/Workspace';
import { generateSkillSpecFromPrompt } from './data/mockSkillData';

export default function App() {
  const [appState, setAppState] = useState<AppState>('landing');
  const [submittedPrompt, setSubmittedPrompt] = useState<string>('');
  const [skillDocument, setSkillDocument] = useState<InterviewerSkillDocument | null>(null);

  const handleSubmitPrompt = (prompt: string) => {
    setSubmittedPrompt(prompt);
    setAppState('submitting');

    // Generate structured interviewer skill document
    const doc = generateSkillSpecFromPrompt(prompt);
    setSkillDocument(doc);

    // Smooth transition
    setTimeout(() => {
      setAppState('workspace');
    }, 650);
  };

  const handleResetToLanding = () => {
    setAppState('landing');
    setSubmittedPrompt('');
    setSkillDocument(null);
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

