import { useEffect, useRef, useState } from 'react';
import {
  Check,
  FolderKanban,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Pin,
  PinOff,
  Trash2,
  X,
} from 'lucide-react';
import type { Conversation, Project } from '@/types';
import { formatRelativeTime } from '@/utils';

interface ConversationItemProps {
  conversation: Conversation;
  projects: Project[];
  isActive: boolean;
  onSelect: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
  onTogglePin: () => void;
  onAssignProject: (projectId: string | undefined) => void;
}

export function ConversationItem({
  conversation,
  projects,
  isActive,
  onSelect,
  onRename,
  onDelete,
  onTogglePin,
  onAssignProject,
}: ConversationItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(conversation.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const commitRename = () => {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== conversation.title) {
      onRename(trimmed);
    } else {
      setDraftTitle(conversation.title);
    }
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="flex items-center gap-1 px-2 py-1.5 rounded-xl bg-white dark:bg-[#16222D] border border-[#91E0FC]">
        <input
          ref={inputRef}
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitRename();
            if (e.key === 'Escape') {
              setDraftTitle(conversation.title);
              setIsEditing(false);
            }
          }}
          className="flex-1 min-w-0 bg-transparent text-xs text-[#111827] dark:text-[#F1F5F9] focus:outline-none"
          aria-label="Nuevo título de conversación"
        />
        <button
          type="button"
          onClick={commitRename}
          className="p-1 rounded-md text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer"
          aria-label="Guardar título"
        >
          <Check className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setDraftTitle(conversation.title);
            setIsEditing(false);
          }}
          className="p-1 rounded-md text-[#64748B] hover:bg-[#EFF8FD] dark:hover:bg-[#1C2A37] cursor-pointer"
          aria-label="Cancelar edición"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`group relative flex items-center gap-2 rounded-xl px-2.5 py-2 transition-colors ${
        isActive
          ? 'bg-[#B4EAFD]/55 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#F1F5F9]'
          : 'text-[#111827]/85 dark:text-[#F1F5F9]/85 hover:bg-[#EFF8FD] dark:hover:bg-[#16222D]'
      }`}
    >
      <button
        type="button"
        onClick={onSelect}
        className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
      >
        <MessageSquare
          className={`w-3.5 h-3.5 shrink-0 ${
            isActive
              ? 'text-[#111827] dark:text-[#91E0FC]'
              : 'text-[#64748B] dark:text-[#94A3B8]'
          }`}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13px] font-medium leading-tight">
              {conversation.title}
            </span>
            {conversation.pinned && (
              <Pin className="w-3 h-3 shrink-0 text-[#0284C7] dark:text-[#91E0FC]" />
            )}
          </div>
          <span className="block text-[10px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
            {formatRelativeTime(conversation.updatedAt)}
          </span>
        </div>
      </button>

      <div ref={menuRef} className="relative shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((o) => !o);
          }}
          className={`p-1 rounded-lg text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-white/80 dark:hover:bg-[#1C2A37] transition-opacity cursor-pointer ${
            menuOpen ? 'opacity-100' : 'opacity-100 md:opacity-0 md:group-hover:opacity-100'
          }`}
          aria-label="Opciones de conversación"
        >
          <MoreHorizontal className="w-3.5 h-3.5" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 top-full mt-1 z-50 w-48 rounded-xl bg-white dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] shadow-lg p-1 animate-fade-up">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setDraftTitle(conversation.title);
                setIsEditing(true);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#111827] dark:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5 text-[#64748B]" />
              Cambiar nombre
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onTogglePin();
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#111827] dark:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] cursor-pointer"
            >
              {conversation.pinned ? (
                <>
                  <PinOff className="w-3.5 h-3.5 text-[#64748B]" />
                  Desfijar
                </>
              ) : (
                <>
                  <Pin className="w-3.5 h-3.5 text-[#64748B]" />
                  Fijar arriba
                </>
              )}
            </button>

            {projects.length > 0 && (
              <div className="my-1 pt-1 border-t border-[#DCEBF2] dark:border-[#1F2F3E]">
                <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                  Proyecto
                </div>
                {projects.map((proj) => {
                  const assigned = conversation.projectId === proj.id;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onAssignProject(assigned ? undefined : proj.id);
                      }}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#111827] dark:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] cursor-pointer"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <FolderKanban className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                        <span className="truncate">{proj.name}</span>
                      </span>
                      {assigned && (
                        <Check className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#91E0FC] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="my-1 border-t border-[#DCEBF2] dark:border-[#1F2F3E]" />
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onDelete();
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
