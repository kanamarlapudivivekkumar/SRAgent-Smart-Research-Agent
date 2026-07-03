import type {
  ChatMessage,
  ChatSession,
  PostMessageResponse,
  ProvidersResponse,
  ResearchJob,
} from "./types";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
const V1 = `${API}/api/v1`;

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json();
}

// --------------- Providers ---------------

export function fetchProviders(): Promise<ProvidersResponse> {
  return json(`${V1}/providers`);
}

// --------------- Sessions ---------------

export function fetchSessions(): Promise<ChatSession[]> {
  return json(`${V1}/chat/sessions`);
}

export function fetchSession(id: string): Promise<ChatSession> {
  return json(`${V1}/chat/sessions/${encodeURIComponent(id)}`);
}

export function createSession(title?: string, mode?: string): Promise<ChatSession> {
  return json(`${V1}/chat/sessions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: title || "New chat", mode: mode || "chat" }),
  });
}

export function updateSession(
  id: string,
  data: { title?: string; mode?: string },
): Promise<ChatSession> {
  return json(`${V1}/chat/sessions/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function deleteSession(id: string): Promise<{ status: string }> {
  return json(`${V1}/chat/sessions/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// --------------- Messages ---------------

export function fetchMessages(sessionId: string): Promise<ChatMessage[]> {
  return json(`${V1}/chat/sessions/${encodeURIComponent(sessionId)}/messages`);
}

export function postMessage(
  sessionId: string,
  message: string,
  provider?: string,
  model?: string,
): Promise<PostMessageResponse> {
  return json(`${V1}/chat/sessions/${encodeURIComponent(sessionId)}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, provider, model }),
  });
}

// --------------- Streaming ---------------

export function streamUrl(sessionId: string): string {
  return `${V1}/chat/sessions/${encodeURIComponent(sessionId)}/stream`;
}

// --------------- Research ---------------

export function createResearchJob(
  question: string,
  provider?: string,
  model?: string,
  maxSources?: number,
): Promise<ResearchJob> {
  return json(`${V1}/research/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      provider,
      model,
      max_sources: maxSources ?? 5,
    }),
  });
}

export function fetchJobs(): Promise<ResearchJob[]> {
  return json(`${V1}/research/jobs`);
}

export function fetchJobResult(jobId: string): Promise<{
  status: string;
  result: unknown;
  error?: string;
}> {
  return json(`${V1}/research/jobs/${encodeURIComponent(jobId)}/result`);
}

// --------------- Legacy endpoints (backward compat) ---------------

export function legacyHealth() {
  return json(`${API}/health`);
}

export function legacyProviders() {
  return json(`${API}/providers`);
}
