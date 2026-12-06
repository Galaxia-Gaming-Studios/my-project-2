import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  Compass,
  Database,
  FileSearch,
  GraduationCap,
  Menu,
  Search,
  Sparkles,
} from 'lucide-react';
import { ASSISTANT_PERSONAS, AI_MODELS } from '@/services';
import type { AssistantPersona } from '@/types';
import { useChat } from '@/context';
import { Badge } from '@/components/ui';

const CATEGORIES = [
  'Todos',
  'Desarrollo',
  'Investigación',
  'Análisis',
  'Aprendizaje',
  'Diseño',
] as const;

const PERSONA_ICONS: Record<
  AssistantPersona['iconName'],
  React.ComponentType<{ className?: string }>
> = {
  Code2,
  Compass,
  FileSearch,
  GraduationCap,
  Sparkles,
  Database,
};

export function Explore() {
  const navigate = useNavigate();
  const {
    setMobileSidebarOpen,
    setSelectedModelId,
    setActiveTools,
    createConversationAndSend,
  } = useChat();

  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Todos');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ASSISTANT_PERSONAS.filter((p) => {
      const matchCat = category === 'Todos' || p.category === category;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [category, query]);

  const handleLaunchAssistant = (persona: AssistantPersona) => {
    setSelectedModelId(persona.defaultModel);
    setActiveTools(persona.recommendedTools);
    const id = createConversationAndSend({
      prompt: persona.starterPrompt,
      modelId: persona.defaultModel,
      tools: persona.recommendedTools,
      assistantId: persona.id,
    });
    navigate(`/chat/${id}`);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto thin-scrollbar">
      <header className="shrink-0 h-14 px-3 sm:px-6 flex items-center justify-between border-b border-[#DCEBF2] dark:border-[#1F2F3E] bg-[#F8FCFF]/90 dark:bg-[#0B1117]/90 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="md:hidden p-2 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] cursor-pointer"
            aria-label="Abrir menú lateral"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Explorar asistentes
            </h1>
          </div>
        </div>
      </header>

      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Badge variant="celeste" className="mb-2">
              Asistentes especializados
            </Badge>
            <h2 className="text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
              Perfiles expertos listos para colaborar
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-1">
              Cada asistente configura automáticamente el modelo y las herramientas recomendadas.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar asistente..."
              className="w-full h-9 pl-9 pr-3 rounded-xl text-xs bg-white dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#91E0FC]"
            />
          </div>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111827] text-white dark:bg-[#91E0FC] dark:text-[#0B1117] border-transparent'
                    : 'bg-white/85 dark:bg-[#111A22] text-[#64748B] dark:text-[#94A3B8] border-[#DCEBF2] dark:border-[#1F2F3E] hover:border-[#91E0FC]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((persona) => {
            const Icon = PERSONA_ICONS[persona.iconName];
            const model = AI_MODELS.find((m) => m.id === persona.defaultModel);
            return (
              <div
                key={persona.id}
                className="flex flex-col justify-between rounded-2xl bg-white/90 dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] hover:border-[#91E0FC] p-5 shadow-xs hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-[#B4EAFD]/60 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#91E0FC] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant="neutral">{persona.category}</Badge>
                  </div>

                  <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
                    {persona.name}
                  </h3>
                  <p className="text-xs font-medium text-[#0284C7] dark:text-[#91E0FC] mt-0.5">
                    {persona.role}
                  </p>
                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-2 leading-relaxed">
                    {persona.description}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-[#DCEBF2]/70 dark:border-[#1F2F3E] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                    {model?.shortName}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleLaunchAssistant(persona)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#EFF8FD] dark:bg-[#16222D] text-[#111827] dark:text-[#91E0FC] hover:bg-[#91E0FC]/55 dark:hover:bg-[#91E0FC]/25 transition-colors cursor-pointer"
                  >
                    <span>Iniciar chat</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
