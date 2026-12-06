import type { AppSettings, Artifact, Conversation, Project } from '@/types';
import {
  DEFAULT_SETTINGS,
  INITIAL_ARTIFACTS,
  INITIAL_CONVERSATIONS,
  INITIAL_PROJECTS,
} from './catalogService';
import { storageAdapter } from './platform';

const STORAGE_KEYS = {
  CONVERSATIONS: 'ciel_conversations_v1',
  ARTIFACTS: 'ciel_artifacts_v1',
  PROJECTS: 'ciel_projects_v1',
  SETTINGS: 'ciel_settings_v1',
  SIDEBAR_COLLAPSED: 'ciel_sidebar_collapsed_v1',
} as const;

export const storageService = {
  loadConversations(): Conversation[] {
    const saved = storageAdapter.getItem<Conversation[] | null>(
      STORAGE_KEYS.CONVERSATIONS,
      null
    );
    if (Array.isArray(saved) && saved.length > 0) {
      return saved.map((conv) => ({
        ...conv,
        messages: conv.messages.map((m) => ({ ...m, isStreaming: false })),
      }));
    }
    return INITIAL_CONVERSATIONS;
  },

  saveConversations(conversations: Conversation[]): void {
    storageAdapter.setItem(STORAGE_KEYS.CONVERSATIONS, conversations);
  },

  loadArtifacts(): Artifact[] {
    const saved = storageAdapter.getItem<Artifact[] | null>(STORAGE_KEYS.ARTIFACTS, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_ARTIFACTS;
  },

  saveArtifacts(artifacts: Artifact[]): void {
    storageAdapter.setItem(STORAGE_KEYS.ARTIFACTS, artifacts);
  },

  loadProjects(): Project[] {
    const saved = storageAdapter.getItem<Project[] | null>(STORAGE_KEYS.PROJECTS, null);
    return Array.isArray(saved) && saved.length > 0 ? saved : INITIAL_PROJECTS;
  },

  saveProjects(projects: Project[]): void {
    storageAdapter.setItem(STORAGE_KEYS.PROJECTS, projects);
  },

  loadSettings(): AppSettings {
    const saved = storageAdapter.getItem<Partial<AppSettings> | null>(
      STORAGE_KEYS.SETTINGS,
      null
    );
    if (!saved) return DEFAULT_SETTINGS;
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      user: {
        ...DEFAULT_SETTINGS.user,
        ...(saved.user ?? {}),
      },
    };
  },

  saveSettings(settings: AppSettings): void {
    storageAdapter.setItem(STORAGE_KEYS.SETTINGS, settings);
  },

  loadSidebarCollapsed(): boolean {
    return storageAdapter.getItem<boolean>(STORAGE_KEYS.SIDEBAR_COLLAPSED, false);
  },

  saveSidebarCollapsed(collapsed: boolean): void {
    storageAdapter.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, collapsed);
  },

  resetDemoData(): void {
    storageAdapter.clearAll(Object.values(STORAGE_KEYS));
  },
};
