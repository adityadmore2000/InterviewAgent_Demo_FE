/**
 * REST API client for Skill Authoring Subsystem.
 * Connects frontend UI to FastAPI backend endpoints (/api/authoring/*).
 */

import { InterviewerSkillDocument } from '../types';

const CANDIDATE_URLS: string[] = Array.from(
  new Set(
    [
      import.meta.env.VITE_API_BASE_URL,
      '/api/authoring',
      'http://localhost:7860/api/authoring',
      'http://127.0.0.1:7860/api/authoring',
    ].filter(Boolean) as string[]
  )
);

async function apiFetch(path: string, options?: RequestInit): Promise<Response> {
  let lastError: any = null;
  for (const base of CANDIDATE_URLS) {
    try {
      const url = `${base}${path}`;
      const res = await fetch(url, options);
      if (res.ok || res.status < 500) {
        return res;
      }
      const errText = await res.text().catch(() => '');
      lastError = new Error(`HTTP ${res.status}: ${errText}`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Failed to connect to authoring backend');
}

export interface CreateSessionParams {
  initialPrompt?: string;
  initialDesignMd?: string;
  targetRole?: string;
}

export interface SessionResponseDTO {
  session_id: string;
  phase: string;
  design_md: string;
  conversation_history: {
    sender: 'user' | 'agent';
    content: string;
    timestamp: string;
    is_initial_prompt?: boolean;
    suggested_actions?: string[];
  }[];
  revision_history: {
    revision_number: number;
    author: string;
    summary: string;
    timestamp: string;
    design_md: string;
  }[];
  fe_document: InterviewerSkillDocument | null;
  created_at: string;
  updated_at: string;
}

export interface PostMessageResponseDTO {
  session_id: string;
  agent_message: string;
  design_md: string;
  phase: string;
  suggested_actions: string[];
  fe_document: InterviewerSkillDocument | null;
  diagnostics?: Array<{
    code: string;
    message: string;
    severity: string;
    line?: number;
  }>;
}

export interface SyncFeDocumentResponseDTO {
  status: string;
  session_id: string;
  design_md: string;
  revision: number;
  fe_document: InterviewerSkillDocument | null;
  parse_diagnostics: Array<{
    code: string;
    message: string;
    severity: string;
    line?: number;
  }>;
}

export interface ProceedResponseDTO {
  status: 'VALIDATED' | 'PUBLISHED' | 'ESCALATED' | 'PARSE_ERROR' | 'VALIDATION_ERROR';
  session_id: string;
  phase: string;
  skill_id?: string;
  skill_version?: string;
  diagnostics: Array<{
    code: string;
    message: string;
    severity: string;
    line?: number;
  }>;
  findings: Array<{
    code: string;
    message: string;
    severity: string;
    category: string;
    entity_id?: string;
  }>;
  attempts_made: number;
  revisions_count: number;
  message?: string;
  fe_document?: InterviewerSkillDocument | null;
}

export interface ProjectDesignResponseDTO {
  status: string;
  fe_document: InterviewerSkillDocument | null;
  parse_diagnostics: Array<{
    code: string;
    message: string;
    severity: string;
    line?: number;
  }>;
}

/**
 * Creates a new skill authoring session.
 */
export async function createAuthoringSession(
  params?: CreateSessionParams
): Promise<SessionResponseDTO> {
  const res = await apiFetch('/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      initial_prompt: params?.initialPrompt,
      initial_design_md: params?.initialDesignMd,
      target_role: params?.targetRole,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Failed to create session (${res.status}): ${errBody}`);
  }

  return res.json();
}

/**
 * Retrieves full session state by session_id.
 */
export async function getAuthoringSession(
  sessionId: string
): Promise<SessionResponseDTO> {
  const res = await apiFetch(`/sessions/${sessionId}`);

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Failed to fetch session ${sessionId} (${res.status}): ${errBody}`);
  }

  return res.json();
}

/**
 * Sends a message to the collaborative Design Agent.
 */
export async function postAuthoringMessage(
  sessionId: string,
  message: string
): Promise<PostMessageResponseDTO> {
  const res = await apiFetch(`/sessions/${sessionId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Failed to post message (${res.status}): ${errBody}`);
  }

  return res.json();
}

/**
 * Synchronizes frontend visual edits back to canonical design.md in the backend session.
 */
export async function syncAuthoringFeDocument(
  sessionId: string,
  feDocument: InterviewerSkillDocument,
  summary?: string
): Promise<SyncFeDocumentResponseDTO> {
  const res = await apiFetch(`/sessions/${sessionId}/sync_fe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fe_document: feDocument,
      author: 'visual_editor',
      summary: summary || 'Updated from visual editor',
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Failed to sync document (${res.status}): ${errBody}`);
  }

  return res.json();
}

/**
 * Directly updates raw design.md markdown in backend session.
 */
export async function updateAuthoringDesign(
  sessionId: string,
  designMd: string,
  summary?: string
): Promise<SyncFeDocumentResponseDTO> {
  const res = await apiFetch(`/sessions/${sessionId}/design`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      design_md: designMd,
      author: 'markdown_editor',
      summary: summary || 'Direct markdown edit',
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Failed to update design markdown (${res.status}): ${errBody}`);
  }

  return res.json();
}

/**
 * Triggers validation and skill packaging pipeline (Proceed).
 */
export async function proceedAuthoringSession(
  sessionId: string
): Promise<ProceedResponseDTO> {
  const res = await apiFetch(`/sessions/${sessionId}/proceed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Failed to run proceed pipeline (${res.status}): ${errBody}`);
  }

  return res.json();
}

/**
 * Projects a markdown string or session into frontend InterviewerSkillDocument.
 */
export async function projectAuthoringDesign(params: {
  designMd?: string;
  sessionId?: string;
}): Promise<ProjectDesignResponseDTO> {
  const res = await apiFetch('/project', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      design_md: params.designMd,
      session_id: params.sessionId,
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Failed to project design (${res.status}): ${errBody}`);
  }

  return res.json();
}
