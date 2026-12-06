import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FolderKanban, Menu, Sparkles, X } from 'lucide-react';
import { useChat } from '@/context';
import { type PromptSuggestionCard } from '@/services';
import { getGreetingByHour } from '@/utils';
import type { Attachment } from '@/types';
import { Composer } from '@/components/composer';
import { PromptSuggestions } from '@/components/chat';
import { ModelSelector } from '@/components/models';

export function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    settings,
    projects,
    selectedModelId,
    setSelectedModelId,
    setActiveTools,
    setMobileSidebarOpen,
    createConversationAndSend,
  } = useChat();

  const stateProjectId = (location.state as { projectId?: string } | null)?.projectId;
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(
    stateProjectId
  );
  const [draft, setDraft] = useState('');

  const activeProject = projects.find((p) => p.id === selectedProjectId);
  const greeting = getGreetingByHour();
  const firstName = settings.user.name.split(' ')[0] || 'Creador';

  const handleSend = ({
    prompt,
    attachments,
  }: {
    prompt: string;
    attachments: Attachment[];
  }) => {
    const newId = createConversationAndSend({
      prompt,
      attachments,
      projectId: selectedProjectId,
    });
    navigate(`/chat/${newId}`);
  };

  const handleSelectSuggestion = (card: PromptSuggestionCard) => {
    setSelectedModelId(card.modelId);
    setActiveTools(card.tools);
    setDraft(card.prompt);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto thin-scrollbar">
      {/* Top minimal bar */}
      <header className="shrink-0 h-14 px-3 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="md:hidden p-2 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] cursor-pointer"
            aria-label="Abrir menú lateral"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden sm:block">
            <ModelSelector
              value={selectedModelId}
              onChange={setSelectedModelId}
              compact
              direction="down"
            />
          </div>
        </div>

        {activeProject && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B4EAFD]/55 dark:bg-[#91E0FC]/15 border border-[#91E0FC]/60 dark:border-[#91E0FC]/30 text-xs font-medium text-[#111827] dark:text-[#B4EAFD]">
            <FolderKanban className="w-3.5 h-3.5" />
            <span>Proyecto: {activeProject.name}</span>
            <button
              type="button"
              onClick={() => setSelectedProjectId(undefined)}
              className="hover:opacity-70 cursor-pointer"
              aria-label="Quitar proyecto"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </header>

      {/* Center hero workspace */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pb-10 pt-2">
        <div className="w-full max-w-3xl mx-auto flex flex-col items-center">
          {/* Dynamic Greeting Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] shadow-xs mb-5 animate-fade-up">
            <span className="w-2 h-2 rounded-full bg-[#91E0FC] shadow-[0_0_8px_#91E0FC]" />
            <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
              {greeting},{' '}
              <strong className="font-semibold text-[#111827] dark:text-[#F1F5F9]">
                {firstName}
              </strong>
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-center text-2xl sm:text-4xl font-semibold tracking-tight text-[#111827] dark:text-[#F8FAFC] mb-2 animate-fade-up">
            ¿En qué puedo ayudarte hoy?
          </h1>
          <p className="text-center text-sm text-[#64748B] dark:text-[#94A3B8] max-w-lg mb-7 animate-fade-up">
            Combina razonamiento claro, código modular, artefactos en paralelo y análisis multimodal en una interfaz serena.
          </p>

          {/* Hero Composer */}
          <div className="w-full mb-6 animate-fade-up">
            <Composer
              value={draft}
              onValueChange={setDraft}
              onSend={handleSend}
              variant="hero"
              dropdownDirection="up"
              placeholder="Escribe tu consulta, pega código o arrastra un archivo…"
              autoFocus
            />
          </div>

          {/* Prompt Suggestion Cards */}
          <div className="w-full animate-fade-up">
            <div className="flex items-center justify-between mb-2.5 px-1">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                <Sparkles className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#91E0FC]" />
                Sugerencias para empezar
              </span>
              <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8] hidden sm:inline">
                Haz clic para cargar la plantilla y ajustar antes de enviar
              </span>
            </div>
            <PromptSuggestions onSelect={handleSelectSuggestion} />
          </div>
        </div>
      </div>
    </div>
  );
}
