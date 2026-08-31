export type AppState = 'landing' | 'submitting' | 'workspace';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'agent';
  content: string;
  timestamp: string;
  isInitialPrompt?: boolean;
  suggestedActions?: string[];
  attachedDocumentUpdates?: {
    sectionId: string;
    sectionTitle: string;
    description: string;
  }[];
}

export interface AdaptiveProbe {
  id: string;
  trigger: string;
  followUp: string;
}

export interface InterviewStage {
  id: string;
  order: number;
  title: string;
  durationMinutes: number;
  purpose: string;
  keyQuestions: string[];
  adaptiveProbes: AdaptiveProbe[];
  evaluationFocus: string;
}

export interface RubricSignal {
  id: string;
  text: string;
  type: 'positive' | 'negative';
}

export interface RubricCriterion {
  id: string;
  dimension: string;
  weight: number; // percentage (e.g. 35)
  description: string;
  signals: RubricSignal[];
}

export interface InterviewerObjective {
  summary: string;
  coreCompetencies: string[];
  successCriteria: string;
}

export interface CandidateProfile {
  experienceLevel: string;
  prerequisites: string[];
  targetSkills: string[];
}

export interface InterviewerPersona {
  toneBadge: string;
  styleDescription: string;
  behavioralRules: string[];
  socraticDirective: string;
}

export interface GuardrailsPolicy {
  biasProtections: string[];
  hintEscalationPolicy: string;
  prohibitedTopics: string[];
  timeoutProtocol: string;
}

export interface InterviewerSkillDocument {
  id: string;
  title: string;
  version: string;
  lastUpdated: string;
  targetRole: string;
  seniority: string;
  domain: string;
  totalDurationMinutes: number;
  objective: InterviewerObjective;
  candidateProfile: CandidateProfile;
  persona: InterviewerPersona;
  stages: InterviewStage[];
  rubric: RubricCriterion[];
  guardrails: GuardrailsPolicy;
}

// Backwards compatibility alias if needed
export type InterviewerSkillSpec倍 = InterviewerSkillDocument;
export type InterviewerSkillSpec = InterviewerSkillDocument;

