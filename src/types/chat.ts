export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type ReadingDensity = 'comfortable' | 'compact';
export type StreamingSpeed = 'fast' | 'natural' | 'instant';

export type AIModelId =
  | 'ciel-core-4'
  | 'ciel-pro-reasoning'
  | 'ciel-flash-2'
  | 'ciel-code-studio';

export interface AIModel {
  id: AIModelId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  badge: string;
  contextWindow: string;
  speedLabel: 'Ultra rápido' | 'Equilibrado' | 'Profundo';
  capabilities: ('code' | 'reasoning' | 'vision' | 'research')[];
}

export type ToolId =
  | 'web-search'
  | 'code-interpreter'
  | 'deep-reasoning'
  | 'artifact-studio'
  | 'multimodal-vision';

export interface AITool {
  id: ToolId;
  name: string;
  description: string;
  iconName: 'Globe' | 'Terminal' | 'BrainCircuit' | 'Layers' | 'ScanEye';
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  kind: 'image' | 'document' | 'code' | 'data';
  previewUrl?: string;
  snippet?: string;
}

export type ArtifactType = 'code' | 'html' | 'markdown' | 'json';

export interface Artifact {
  id: string;
  title: string;
  type: ArtifactType;
  language?: string;
  content: string;
  summary?: string;
  createdAt: number;
  conversationId: string;
  messageId: string;
}

export interface MultimodalBlock {
  id: string;
  kind: 'metric-grid' | 'callout' | 'steps' | 'visual-card';
  title: string;
  subtitle?: string;
  items?: Array<{
    label: string;
    value: string;
    detail?: string;
  }>;
  body?: string;
  accent?: 'celeste' | 'neutral';
}

export type MessageFeedback = 'up' | 'down' | null;

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  modelId?: AIModelId;
  assistantId?: string;
  toolsUsed?: ToolId[];
  attachments?: Attachment[];
  artifactId?: string;
  multimodalBlocks?: MultimodalBlock[];
  feedback?: MessageFeedback;
  isStreaming?: boolean;
  isStopped?: boolean;
  thinkingSteps?: string[];
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  modelId: AIModelId;
  assistantId?: string;
  projectId?: string;
  pinned?: boolean;
  messages: Message[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  accent: string;
  createdAt: number;
  instructions?: string;
}

export interface AssistantPersona {
  id: string;
  name: string;
  role: string;
  description: string;
  category: 'Desarrollo' | 'Investigación' | 'Análisis' | 'Aprendizaje' | 'Diseño';
  defaultModel: AIModelId;
  recommendedTools: ToolId[];
  starterPrompt: string;
  iconName: 'Code2' | 'Compass' | 'FileSearch' | 'GraduationCap' | 'Sparkles' | 'Database';
}

export interface UserProfile {
  name: string;
  role: string;
  email: string;
  initials: string;
}

export interface AppSettings {
  theme: ThemeMode;
  defaultModel: AIModelId;
  density: ReadingDensity;
  streamingSpeed: StreamingSpeed;
  autoOpenArtifacts: boolean;
  soundEffects: boolean;
  user: UserProfile;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: 'info' | 'success' | 'warning' | 'error';
  durationMs?: number;
}
