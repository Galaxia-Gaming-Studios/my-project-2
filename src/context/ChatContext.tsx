import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type {
  AIModelId,
  AppSettings,
  Artifact,
  ArtifactType,
  Attachment,
  Conversation,
  Message,
  MessageFeedback,
  Project,
  ToolId,
} from '@/types';
import {
  buildConversationTitle,
  DEFAULT_SETTINGS,
  generateDemoResponse,
  INITIAL_ARTIFACTS,
  INITIAL_CONVERSATIONS,
  INITIAL_PROJECTS,
  storageService,
} from '@/services';
import { computeInitials, createId } from '@/utils';
import { useToast } from './ToastContext';

interface SendParams {
  prompt: string;
  attachments?: Attachment[];
  modelId?: AIModelId;
  tools?: ToolId[];
  assistantId?: string;
  projectId?: string;
}

interface ChatContextValue {
  conversations: Conversation[];
  artifacts: Artifact[];
  projects: Project[];
  settings: AppSettings;
  selectedModelId: AIModelId;
  activeTools: ToolId[];
  activeArtifactId: string | null;
  sidebarCollapsed: boolean;
  mobileSidebarOpen: boolean;
  streamingConversationId: string | null;
  setSelectedModelId: (id: AIModelId) => void;
  toggleTool: (tool: ToolId) => void;
  setActiveTools: (tools: ToolId[]) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setMobileSidebarOpen: (open: boolean) => void;
  openArtifact: (artifactId: string) => void;
  closeArtifact: () => void;
  openAdHocArtifact: (params: {
    title: string;
    type: ArtifactType;
    language?: string;
    content: string;
    conversationId?: string;
  }) => void;
  createConversationAndSend: (params: SendParams) => string;
  sendMessage: (conversationId: string, params: SendParams) => void;
  stopGeneration: (conversationId: string) => void;
  regenerateAssistantMessage: (conversationId: string, messageId: string) => void;
  rateMessage: (
    conversationId: string,
    messageId: string,
    feedback: MessageFeedback
  ) => void;
  renameConversation: (conversationId: string, title: string) => void;
  deleteConversation: (conversationId: string) => void;
  togglePinConversation: (conversationId: string) => void;
  assignConversationProject: (
    conversationId: string,
    projectId: string | undefined
  ) => void;
  createProject: (input: {
    name: string;
    description: string;
    instructions?: string;
  }) => Project;
  deleteProject: (projectId: string) => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  updateUserProfile: (partial: Partial<AppSettings['user']>) => void;
  resetDemoData: () => void;
}

const ChatContext = createContext<ChatContextValue | undefined>(undefined);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const toast = useToast();
  const [conversations, setConversations] = useState<Conversation[]>(() =>
    storageService.loadConversations()
  );
  const [artifacts, setArtifacts] = useState<Artifact[]>(() =>
    storageService.loadArtifacts()
  );
  const [projects, setProjects] = useState<Project[]>(() =>
    storageService.loadProjects()
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    storageService.loadSettings()
  );
  const [selectedModelId, setSelectedModelId] = useState<AIModelId>(
    () => storageService.loadSettings().defaultModel
  );
  const [activeTools, setActiveTools] = useState<ToolId[]>([]);
  const [activeArtifactId, setActiveArtifactId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsedState] = useState<boolean>(() =>
    storageService.loadSidebarCollapsed()
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [streamingConversationId, setStreamingConversationId] = useState<string | null>(
    null
  );

  const streamTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const thinkTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const regenerateCountRef = useRef<Record<string, number>>({});

  useEffect(() => {
    storageService.saveConversations(conversations);
  }, [conversations]);

  useEffect(() => {
    storageService.saveArtifacts(artifacts);
  }, [artifacts]);

  useEffect(() => {
    storageService.saveProjects(projects);
  }, [projects]);

  useEffect(() => {
    storageService.saveSettings(settings);
  }, [settings]);

  const setSidebarCollapsed = useCallback((collapsed: boolean) => {
    setSidebarCollapsedState(collapsed);
    storageService.saveSidebarCollapsed(collapsed);
  }, []);

  const clearTimers = useCallback(() => {
    if (streamTimerRef.current) {
      clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    if (thinkTimeoutRef.current) {
      clearTimeout(thinkTimeoutRef.current);
      thinkTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const toggleTool = useCallback((tool: ToolId) => {
    setActiveTools((prev) =>
      prev.includes(tool) ? prev.filter((t) => t !== tool) : [...prev, tool]
    );
  }, []);

  const openArtifact = useCallback((artifactId: string) => {
    setActiveArtifactId(artifactId);
  }, []);

  const closeArtifact = useCallback(() => {
    setActiveArtifactId(null);
  }, []);

  const openAdHocArtifact = useCallback(
    (params: {
      title: string;
      type: ArtifactType;
      language?: string;
      content: string;
      conversationId?: string;
    }) => {
      const existing = artifacts.find(
        (a) => a.title === params.title && a.content === params.content
      );
      if (existing) {
        setActiveArtifactId(existing.id);
        return;
      }
      const created: Artifact = {
        id: createId('art'),
        title: params.title,
        type: params.type,
        language: params.language,
        content: params.content,
        summary: 'Bloque abierto en estudio lateral',
        createdAt: Date.now(),
        conversationId: params.conversationId ?? 'adhoc',
        messageId: 'adhoc',
      };
      setArtifacts((prev) => [created, ...prev]);
      setActiveArtifactId(created.id);
    },
    [artifacts]
  );

  const streamAssistantReply = useCallback(
    (params: {
      conversationId: string;
      assistantMessageId: string;
      prompt: string;
      modelId: AIModelId;
      tools: ToolId[];
      attachments?: Attachment[];
      assistantId?: string;
      variantSeed?: number;
    }) => {
      clearTimers();

      const generated = generateDemoResponse({
        prompt: params.prompt,
        modelId: params.modelId,
        tools: params.tools,
        attachments: params.attachments,
        assistantId: params.assistantId,
        variantSeed: params.variantSeed,
      });

      let createdArtifact: Artifact | undefined;
      if (generated.artifact) {
        createdArtifact = {
          ...generated.artifact,
          id: createId('art'),
          createdAt: Date.now(),
          conversationId: params.conversationId,
          messageId: params.assistantMessageId,
        };
      }

      setStreamingConversationId(params.conversationId);

      // Brief thinking phase before streaming tokens
      const thinkDelay =
        settings.streamingSpeed === 'instant'
          ? 80
          : settings.streamingSpeed === 'fast'
            ? 280
            : 520;

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === params.conversationId
            ? {
                ...conv,
                messages: conv.messages.map((msg) =>
                  msg.id === params.assistantMessageId
                    ? { ...msg, thinkingSteps: generated.thinkingSteps }
                    : msg
                ),
              }
            : conv
        )
      );

      thinkTimeoutRef.current = setTimeout(() => {
        const tokens = generated.content.split(/(\s+)/);
        if (settings.streamingSpeed === 'instant') {
          if (createdArtifact) {
            setArtifacts((prev) => [createdArtifact!, ...prev]);
            if (settings.autoOpenArtifacts) {
              setActiveArtifactId(createdArtifact.id);
            }
          }
          setConversations((prev) =>
            prev.map((conv) =>
              conv.id === params.conversationId
                ? {
                    ...conv,
                    updatedAt: Date.now(),
                    messages: conv.messages.map((msg) =>
                      msg.id === params.assistantMessageId
                        ? {
                            ...msg,
                            content: generated.content,
                            isStreaming: false,
                            artifactId: createdArtifact?.id,
                            multimodalBlocks: generated.multimodalBlocks,
                          }
                        : msg
                    ),
                  }
                : conv
            )
          );
          setStreamingConversationId(null);
          return;
        }

        let cursor = 0;
        const stepSize = settings.streamingSpeed === 'fast' ? 5 : 3;
        const tickMs = settings.streamingSpeed === 'fast' ? 22 : 34;

        streamTimerRef.current = setInterval(() => {
          cursor = Math.min(tokens.length, cursor + stepSize);
          const partial = tokens.slice(0, cursor).join('');
          const done = cursor >= tokens.length;

          if (done) {
            clearTimers();
            setStreamingConversationId(null);
            if (createdArtifact) {
              setArtifacts((prev) => [createdArtifact!, ...prev]);
              if (settings.autoOpenArtifacts) {
                setActiveArtifactId(createdArtifact.id);
              }
            }
          }

          setConversations((prev) =>
            prev.map((conv) =>
              conv.id === params.conversationId
                ? {
                    ...conv,
                    updatedAt: Date.now(),
                    messages: conv.messages.map((msg) =>
                      msg.id === params.assistantMessageId
                        ? {
                            ...msg,
                            content: partial,
                            isStreaming: !done,
                            artifactId: done ? createdArtifact?.id : undefined,
                            multimodalBlocks: done
                              ? generated.multimodalBlocks
                              : undefined,
                          }
                        : msg
                    ),
                  }
                : conv
            )
          );
        }, tickMs);
      }, thinkDelay);
    },
    [clearTimers, settings.autoOpenArtifacts, settings.streamingSpeed]
  );

  const stopGeneration = useCallback(
    (conversationId: string) => {
      clearTimers();
      setStreamingConversationId(null);
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                messages: conv.messages.map((msg) =>
                  msg.isStreaming
                    ? {
                        ...msg,
                        isStreaming: false,
                        isStopped: true,
                        content:
                          msg.content ||
                          '*Generación detenida por el usuario antes de completar la respuesta.*',
                      }
                    : msg
                ),
              }
            : conv
        )
      );
      toast.info('Generación detenida');
    },
    [clearTimers, toast]
  );

  const createConversationAndSend = useCallback(
    (params: SendParams): string => {
      const conversationId = createId('conv');
      const modelId = params.modelId ?? selectedModelId;
      const tools = params.tools ?? activeTools;
      const now = Date.now();
      const userMsgId = createId('msg');
      const assistantMsgId = createId('msg');

      const userMessage: Message = {
        id: userMsgId,
        role: 'user',
        content: params.prompt.trim() || 'Analiza los archivos adjuntos.',
        createdAt: now,
        attachments: params.attachments,
        toolsUsed: tools.length > 0 ? tools : undefined,
      };

      const assistantPlaceholder: Message = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        createdAt: now + 1,
        modelId,
        assistantId: params.assistantId,
        toolsUsed: tools.length > 0 ? tools : undefined,
        isStreaming: true,
      };

      const newConv: Conversation = {
        id: conversationId,
        title: buildConversationTitle(
          params.prompt.trim() ||
            params.attachments?.[0]?.name ||
            'Análisis multimodal'
        ),
        createdAt: now,
        updatedAt: now,
        modelId,
        assistantId: params.assistantId,
        projectId: params.projectId,
        messages: [userMessage, assistantPlaceholder],
      };

      setConversations((prev) => [newConv, ...prev]);

      streamAssistantReply({
        conversationId,
        assistantMessageId: assistantMsgId,
        prompt: userMessage.content,
        modelId,
        tools,
        attachments: params.attachments,
        assistantId: params.assistantId,
      });

      return conversationId;
    },
    [activeTools, selectedModelId, streamAssistantReply]
  );

  const sendMessage = useCallback(
    (conversationId: string, params: SendParams) => {
      const modelId = params.modelId ?? selectedModelId;
      const tools = params.tools ?? activeTools;
      const now = Date.now();
      const userMsgId = createId('msg');
      const assistantMsgId = createId('msg');

      const userMessage: Message = {
        id: userMsgId,
        role: 'user',
        content: params.prompt.trim() || 'Analiza los archivos adjuntos.',
        createdAt: now,
        attachments: params.attachments,
        toolsUsed: tools.length > 0 ? tools : undefined,
      };

      const assistantPlaceholder: Message = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        createdAt: now + 1,
        modelId,
        assistantId: params.assistantId,
        toolsUsed: tools.length > 0 ? tools : undefined,
        isStreaming: true,
      };

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                modelId,
                updatedAt: now,
                messages: [...conv.messages, userMessage, assistantPlaceholder],
              }
            : conv
        )
      );

      streamAssistantReply({
        conversationId,
        assistantMessageId: assistantMsgId,
        prompt: userMessage.content,
        modelId,
        tools,
        attachments: params.attachments,
        assistantId: params.assistantId,
      });
    },
    [activeTools, selectedModelId, streamAssistantReply]
  );

  const regenerateAssistantMessage = useCallback(
    (conversationId: string, messageId: string) => {
      const conv = conversations.find((c) => c.id === conversationId);
      if (!conv) return;

      const idx = conv.messages.findIndex((m) => m.id === messageId);
      if (idx === -1) return;

      const prevUserMessage = [...conv.messages.slice(0, idx)]
        .reverse()
        .find((m) => m.role === 'user');
      if (!prevUserMessage) return;

      const seed = (regenerateCountRef.current[messageId] ?? 0) + 1;
      regenerateCountRef.current[messageId] = seed;

      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId
                    ? {
                        ...m,
                        content: '',
                        isStreaming: true,
                        isStopped: false,
                        feedback: null,
                        multimodalBlocks: undefined,
                        modelId: selectedModelId,
                      }
                    : m
                ),
              }
            : c
        )
      );

      streamAssistantReply({
        conversationId,
        assistantMessageId: messageId,
        prompt: prevUserMessage.content,
        modelId: selectedModelId,
        tools: prevUserMessage.toolsUsed ?? activeTools,
        attachments: prevUserMessage.attachments,
        assistantId: conv.assistantId,
        variantSeed: seed,
      });
    },
    [activeTools, conversations, selectedModelId, streamAssistantReply]
  );

  const rateMessage = useCallback(
    (conversationId: string, messageId: string, feedback: MessageFeedback) => {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === conversationId
            ? {
                ...conv,
                messages: conv.messages.map((msg) =>
                  msg.id === messageId ? { ...msg, feedback } : msg
                ),
              }
            : conv
        )
      );
      if (feedback === 'up') {
        toast.success('Valoración registrada', 'Gracias por tu feedback positivo.');
      } else if (feedback === 'down') {
        toast.info('Valoración registrada', 'Tendremos en cuenta mejorar esta respuesta.');
      }
    },
    [toast]
  );

  const renameConversation = useCallback(
    (conversationId: string, title: string) => {
      const clean = title.trim();
      if (!clean) return;
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, title: clean } : c))
      );
      toast.success('Conversación renombrada');
    },
    [toast]
  );

  const deleteConversation = useCallback(
    (conversationId: string) => {
      if (streamingConversationId === conversationId) {
        clearTimers();
        setStreamingConversationId(null);
      }
      setConversations((prev) => prev.filter((c) => c.id !== conversationId));
      setArtifacts((prev) => prev.filter((a) => a.conversationId !== conversationId));
      toast.info('Conversación eliminada');
    },
    [clearTimers, streamingConversationId, toast]
  );

  const togglePinConversation = useCallback((conversationId: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId ? { ...c, pinned: !c.pinned } : c
      )
    );
  }, []);

  const assignConversationProject = useCallback(
    (conversationId: string, projectId: string | undefined) => {
      setConversations((prev) =>
        prev.map((c) => (c.id === conversationId ? { ...c, projectId } : c))
      );
      toast.success(projectId ? 'Asignada al proyecto' : 'Quitada del proyecto');
    },
    [toast]
  );

  const createProject = useCallback(
    (input: { name: string; description: string; instructions?: string }) => {
      const project: Project = {
        id: createId('proj'),
        name: input.name.trim(),
        description: input.description.trim(),
        instructions: input.instructions?.trim(),
        accent: '#91E0FC',
        createdAt: Date.now(),
      };
      setProjects((prev) => [project, ...prev]);
      toast.success('Proyecto creado', project.name);
      return project;
    },
    [toast]
  );

  const deleteProject = useCallback(
    (projectId: string) => {
      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setConversations((prev) =>
        prev.map((c) => (c.projectId === projectId ? { ...c, projectId: undefined } : c))
      );
      toast.info('Proyecto eliminado');
    },
    [toast]
  );

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const updateUserProfile = useCallback(
    (partial: Partial<AppSettings['user']>) => {
      setSettings((prev) => {
        const nextName = partial.name ?? prev.user.name;
        return {
          ...prev,
          user: {
            ...prev.user,
            ...partial,
            initials: computeInitials(nextName),
          },
        };
      });
    },
    []
  );

  const resetDemoData = useCallback(() => {
    clearTimers();
    storageService.resetDemoData();
    setConversations(INITIAL_CONVERSATIONS);
    setArtifacts(INITIAL_ARTIFACTS);
    setProjects(INITIAL_PROJECTS);
    setSettings(DEFAULT_SETTINGS);
    setSelectedModelId(DEFAULT_SETTINGS.defaultModel);
    setActiveTools([]);
    setActiveArtifactId(null);
    setStreamingConversationId(null);
    toast.success('Datos de demostración restaurados');
  }, [clearTimers, toast]);

  return (
    <ChatContext.Provider
      value={{
        conversations,
        artifacts,
        projects,
        settings,
        selectedModelId,
        activeTools,
        activeArtifactId,
        sidebarCollapsed,
        mobileSidebarOpen,
        streamingConversationId,
        setSelectedModelId,
        toggleTool,
        setActiveTools,
        setSidebarCollapsed,
        setMobileSidebarOpen,
        openArtifact,
        closeArtifact,
        openAdHocArtifact,
        createConversationAndSend,
        sendMessage,
        stopGeneration,
        regenerateAssistantMessage,
        rateMessage,
        renameConversation,
        deleteConversation,
        togglePinConversation,
        assignConversationProject,
        createProject,
        deleteProject,
        updateSettings,
        updateUserProfile,
        resetDemoData,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
