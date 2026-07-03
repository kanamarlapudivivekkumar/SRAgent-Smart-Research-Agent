// --------------- API Types ---------------

export interface ChatSession {
  id: string;
  title: string;
  mode: string;
  provider: string | null;
  model: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface ChatMessage {
  id: number;
  session_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  provider: string | null;
  model: string | null;
  created_at: string | null;
}

export interface ProviderInfo {
  provider: string;
  label: string;
  available: boolean;
  default_model: string;
  models: string[];
}

export interface ProvidersResponse {
  default_provider: string;
  providers: ProviderInfo[];
}

export interface ResearchJob {
  id: string;
  question: string;
  status: "pending" | "running" | "completed" | "failed";
  provider: string | null;
  model: string | null;
  max_sources: number;
  created_at: string | null;
  completed_at: string | null;
}

export interface ResearchReport {
  title?: string;
  abstract?: string;
  introduction?: string;
  methodology?: string;
  comparative_analysis?: string;
  conclusion?: string;
  key_findings?: string[];
  references?: string[];
}

export interface ResearchResult {
  report: ResearchReport;
  meta: {
    provider: string;
    model: string;
    topics: string[];
    source_count: number;
    fallback_used: boolean;
    fallback_stages: string[];
  };
}

export interface StreamEvent {
  type: "message_start" | "token" | "message_end" | "error";
  content?: string;
  session?: ChatSession;
  meta?: { provider: string; model: string };
  fallback_used?: boolean;
  error?: string;
}

export interface PostMessageResponse {
  session: ChatSession;
  message: ChatMessage;
  meta: {
    provider: string;
    model: string;
    fallback_used: boolean;
    fallback_stages: string[];
  };
}
