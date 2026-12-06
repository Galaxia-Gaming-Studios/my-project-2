import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Paperclip, Square, X } from 'lucide-react';
import { AI_TOOLS, fileAdapter } from '@/services';
import { useChat, useToast } from '@/context';
import type { Attachment } from '@/types';
import { ModelSelector } from '@/components/models';
import { AttachmentList } from './AttachmentList';
import { TOOL_ICON_MAP, ToolsMenu } from './ToolsMenu';

interface ComposerProps {
  value?: string;
  onValueChange?: (next: string) => void;
  onSend: (payload: { prompt: string; attachments: Attachment[] }) => void;
  onStop?: () => void;
  isStreaming?: boolean;
  placeholder?: string;
  variant?: 'hero' | 'dock';
  dropdownDirection?: 'up' | 'down';
  autoFocus?: boolean;
}

export function Composer({
  value,
  onValueChange,
  onSend,
  onStop,
  isStreaming = false,
  placeholder = 'Escribe un mensaje para Ciel AI…',
  variant = 'dock',
  dropdownDirection = 'up',
  autoFocus = false,
}: ComposerProps) {
  const { selectedModelId, setSelectedModelId, activeTools, toggleTool } = useChat();
  const toast = useToast();

  const [internalText, setInternalText] = useState('');
  const text = value !== undefined ? value : internalText;
  const setText = (next: string) => {
    if (onValueChange) {
      onValueChange(next);
    } else {
      setInternalText(next);
    }
  };

  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) {
      textareaRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxHeight = variant === 'hero' ? 200 : 168;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [text, variant]);

  const handleFilesSelected = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;
    const processed = await fileAdapter.processFiles(files);
    if (processed.length > 0) {
      setAttachments((prev) => [...prev, ...processed]);
      toast.success(
        processed.length === 1
          ? 'Archivo adjuntado'
          : `${processed.length} archivos adjuntados`,
        processed.map((f) => f.name).join(', ')
      );
    }
  };

  const canSend = !isStreaming && (text.trim().length > 0 || attachments.length > 0);

  const handleSubmit = () => {
    if (!canSend) return;
    const promptToSend = text.trim();
    const filesToSend = [...attachments];
    setText('');
    setAttachments([]);
    onSend({ prompt: promptToSend, attachments: filesToSend });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        void handleFilesSelected(e.dataTransfer.files);
      }}
      className={`relative rounded-2xl bg-white/95 dark:bg-[#111A22]/95 backdrop-blur-md border transition-all ${
        isDragging
          ? 'border-[#91E0FC] ring-4 ring-[#91E0FC]/25'
          : 'border-[#DCEBF2] dark:border-[#1F2F3E] focus-within:border-[#91E0FC] focus-within:ring-4 focus-within:ring-[#91E0FC]/20'
      } ${variant === 'hero' ? 'shadow-md p-3.5 sm:p-4' : 'shadow-sm p-2.5 sm:p-3'}`}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          void handleFilesSelected(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Active attachments preview */}
      {attachments.length > 0 && (
        <div className="mb-2.5 pb-2.5 border-b border-[#DCEBF2]/70 dark:border-[#1F2F3E]">
          <AttachmentList
            attachments={attachments}
            onRemove={(id) =>
              setAttachments((prev) => prev.filter((item) => item.id !== id))
            }
          />
        </div>
      )}

      {/* Active tools pills */}
      {activeTools.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {activeTools.map((toolId) => {
            const tool = AI_TOOLS.find((t) => t.id === toolId);
            if (!tool) return null;
            const Icon = TOOL_ICON_MAP[tool.iconName];
            return (
              <span
                key={tool.id}
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#B4EAFD]/55 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#B4EAFD] border border-[#91E0FC]/50 dark:border-[#91E0FC]/30"
              >
                <Icon className="w-3 h-3" />
                {tool.name}
                <button
                  type="button"
                  onClick={() => toggleTool(tool.id)}
                  className="hover:opacity-70 cursor-pointer"
                  aria-label={`Desactivar ${tool.name}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={variant === 'hero' ? 3 : 1}
        className={`w-full resize-none bg-transparent text-[#111827] dark:text-[#F1F5F9] placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8] focus:outline-none leading-relaxed thin-scrollbar ${
          variant === 'hero' ? 'text-[15px] min-h-[76px]' : 'text-sm min-h-[40px]'
        }`}
      />

      {/* Bottom toolbar */}
      <div className="flex items-center justify-between gap-2 pt-2 mt-1 border-t border-[#DCEBF2]/60 dark:border-[#1F2F3E]/70">
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Adjuntar archivos o imágenes"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-medium text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
            aria-label="Adjuntar archivos"
          >
            <Paperclip className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Adjuntar</span>
          </button>

          <ToolsMenu
            activeTools={activeTools}
            onToggleTool={toggleTool}
            direction={dropdownDirection}
          />

          <div className="h-4 w-px bg-[#DCEBF2] dark:bg-[#1F2F3E] mx-0.5 hidden sm:block" />

          <ModelSelector
            value={selectedModelId}
            onChange={setSelectedModelId}
            compact
            direction={dropdownDirection}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isStreaming && onStop ? (
            <button
              type="button"
              onClick={onStop}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#111827] text-white dark:bg-[#91E0FC] dark:text-[#0B1117] text-xs font-semibold hover:opacity-90 transition-all cursor-pointer shadow-xs"
              aria-label="Detener generación"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Detener</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canSend}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-xl transition-all cursor-pointer ${
                canSend
                  ? 'bg-[#111827] text-white hover:bg-[#1f2937] dark:bg-[#91E0FC] dark:text-[#0B1117] dark:hover:bg-[#B4EAFD] shadow-xs'
                  : 'bg-[#EFF8FD] dark:bg-[#16222D] text-[#64748B]/60 cursor-not-allowed'
              }`}
              aria-label="Enviar mensaje"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
