import { useState } from 'react';
import {
  Check,
  FolderKanban,
  Layers,
  Menu,
  Pencil,
  Pin,
  PinOff,
  Plus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Conversation } from '@/types';
import { useChat } from '@/context';
import { ModelSelector } from '@/components/models';

interface ChatHeaderProps {
  conversation: Conversation;
}

export function ChatHeader({ conversation }: ChatHeaderProps) {
  const navigate = useNavigate();
  const {
    artifacts,
    projects,
    selectedModelId,
    setSelectedModelId,
    setMobileSidebarOpen,
    renameConversation,
    togglePinConversation,
    openArtifact,
    activeArtifactId,
  } = useChat();

  const [editing, setEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(conversation.title);

  const convArtifacts = artifacts.filter(
    (a) => a.conversationId === conversation.id
  );
  const assignedProject = projects.find((p) => p.id === conversation.projectId);

  const commitTitle = () => {
    const clean = titleDraft.trim();
    if (clean && clean !== conversation.title) {
      renameConversation(conversation.id, clean);
    } else {
      setTitleDraft(conversation.title);
    }
    setEditing(false);
  };

  return (
    <header className="shrink-0 h-14 px-3 sm:px-5 flex items-center justify-between gap-2 border-b border-[#DCEBF2] dark:border-[#1F2F3E] bg-[#F8FCFF]/90 dark:bg-[#0B1117]/90 backdrop-blur-md">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="md:hidden p-2 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] cursor-pointer"
          aria-label="Abrir menú lateral"
        >
          <Menu className="w-5 h-5" />
        </button>

        {editing ? (
          <div className="flex items-center gap-1.5">
            <input
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') {
                  setTitleDraft(conversation.title);
                  setEditing(false);
                }
              }}
              autoFocus
              className="h-8 px-2.5 rounded-lg text-sm font-semibold bg-white dark:bg-[#16222D] border border-[#91E0FC] text-[#111827] dark:text-[#F1F5F9] focus:outline-none"
            />
            <button
              type="button"
              onClick={commitTitle}
              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 cursor-pointer"
              aria-label="Confirmar título"
            >
              <Check className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => {
                setTitleDraft(conversation.title);
                setEditing(true);
              }}
              className="group flex items-center gap-1.5 min-w-0 rounded-lg px-1.5 py-1 hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
              title="Clic para renombrar"
            >
              <h1 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9] truncate">
                {conversation.title}
              </h1>
              <Pencil className="w-3 h-3 text-[#64748B] opacity-0 group-hover:opacity-100 shrink-0 transition-opacity" />
            </button>

            {assignedProject && (
              <span className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#EFF8FD] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#64748B] dark:text-[#94A3B8] shrink-0">
                <FolderKanban className="w-3 h-3 text-[#0284C7] dark:text-[#91E0FC]" />
                {assignedProject.name}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <div className="hidden sm:block">
          <ModelSelector
            value={selectedModelId}
            onChange={setSelectedModelId}
            compact
            align="right"
            direction="down"
          />
        </div>

        {convArtifacts.length > 0 && (
          <button
            type="button"
            onClick={() => openArtifact(convArtifacts[0].id)}
            className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              activeArtifactId
                ? 'bg-[#B4EAFD]/65 dark:bg-[#91E0FC]/20 border-[#91E0FC] text-[#111827] dark:text-[#91E0FC]'
                : 'bg-white/85 dark:bg-[#16222D] border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] hover:bg-[#EFF8FD]'
            }`}
            title="Ver artefactos de la conversación"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Artefactos</span>
            <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded-full bg-[#91E0FC]/40">
              {convArtifacts.length}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={() => togglePinConversation(conversation.id)}
          title={conversation.pinned ? 'Desfijar conversación' : 'Fijar conversación'}
          className="p-2 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
          aria-label="Fijar conversación"
        >
          {conversation.pinned ? (
            <PinOff className="w-4 h-4 text-[#0284C7] dark:text-[#91E0FC]" />
          ) : (
            <Pin className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={() => navigate('/')}
          title="Nueva conversación"
          className="md:hidden p-2 rounded-xl bg-[#111827] text-white dark:bg-[#91E0FC] dark:text-[#0B1117] cursor-pointer"
          aria-label="Nueva conversación"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
