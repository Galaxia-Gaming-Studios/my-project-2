import { useState } from 'react';
import {
  Check,
  Copy,
  Layers,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import type { Message } from '@/types';
import { AI_TOOLS } from '@/services';
import { useChat, usePlatform, useToast } from '@/context';
import { AttachmentList } from '@/components/composer';
import { ModelBadge } from '@/components/models';
import { ArtifactCard } from '@/components/artifacts';
import { MarkdownRenderer } from './MarkdownRenderer';
import { StructuredContent } from './StructuredContent';
import { TypingIndicator } from './TypingIndicator';

interface MessageBubbleProps {
  message: Message;
  conversationId: string;
}

export function MessageBubble({ message, conversationId }: MessageBubbleProps) {
  const {
    artifacts,
    settings,
    openArtifact,
    regenerateAssistantMessage,
    rateMessage,
  } = useChat();
  const { copyText } = usePlatform();
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const isCompact = settings.density === 'compact';

  const handleCopyMessage = async () => {
    const ok = await copyText(message.content);
    if (ok) {
      setCopied(true);
      toast.success('Respuesta copiada');
      setTimeout(() => setCopied(false), 1800);
    }
  };

  if (message.role === 'user') {
    return (
      <div className="flex justify-end animate-fade-up">
        <div className="max-w-[88%] sm:max-w-[78%] flex flex-col items-end gap-2">
          {message.attachments && message.attachments.length > 0 && (
            <AttachmentList attachments={message.attachments} readonly />
          )}
          <div className="rounded-2xl rounded-tr-sm bg-[#B4EAFD]/55 dark:bg-[#172838] border border-[#91E0FC]/60 dark:border-[#91E0FC]/25 px-4 py-3 text-[#111827] dark:text-[#F1F5F9] shadow-xs">
            <p className="text-[14.5px] leading-relaxed whitespace-pre-wrap break-words">
              {message.content}
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[#64748B] dark:text-[#94A3B8] pr-1">
            <span>
              {new Date(message.createdAt).toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        </div>
      </div>
    );
  }

  const linkedArtifact = message.artifactId
    ? artifacts.find((a) => a.id === message.artifactId)
    : undefined;

  return (
    <article className="flex items-start gap-3 sm:gap-4 animate-fade-up">
      {/* Assistant avatar */}
      <div className="w-8 h-8 rounded-xl bg-[#91E0FC]/30 dark:bg-[#91E0FC]/15 border border-[#91E0FC]/60 dark:border-[#91E0FC]/30 flex items-center justify-center shrink-0 mt-0.5">
        <Sparkles className="w-4 h-4 text-[#111827] dark:text-[#91E0FC]" />
      </div>

      <div className="flex-1 min-w-0">
        {/* Assistant header metadata */}
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]">
            Ciel AI
          </span>
          <ModelBadge modelId={message.modelId} />
          {message.toolsUsed &&
            message.toolsUsed.map((tid) => {
              const tool = AI_TOOLS.find((t) => t.id === tid);
              if (!tool) return null;
              return (
                <span
                  key={tid}
                  className="inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-white dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#64748B] dark:text-[#94A3B8]"
                >
                  <Layers className="w-2.5 h-2.5 text-[#0284C7] dark:text-[#91E0FC]" />
                  {tool.name}
                </span>
              );
            })}
        </div>

        {/* Multimodal structured cards */}
        {!message.isStreaming && message.multimodalBlocks && (
          <StructuredContent blocks={message.multimodalBlocks} />
        )}

        {/* Content / Typing */}
        {message.isStreaming && !message.content ? (
          <TypingIndicator steps={message.thinkingSteps} hasTextStarted={false} />
        ) : (
          <div className="min-w-0">
            <MarkdownRenderer
              content={message.content}
              conversationId={conversationId}
              compact={isCompact}
            />
            {message.isStreaming && <TypingIndicator hasTextStarted />}
          </div>
        )}

        {/* Linked Claude-style Artifact Card */}
        {!message.isStreaming && linkedArtifact && (
          <div className="mt-3">
            <ArtifactCard
              artifact={linkedArtifact}
              onOpen={() => openArtifact(linkedArtifact.id)}
            />
          </div>
        )}

        {message.isStopped && (
          <p className="mt-2 text-[11px] text-[#64748B] dark:text-[#94A3B8] italic">
            Respuesta detenida manualmente.
          </p>
        )}

        {/* Message Actions Bar */}
        {!message.isStreaming && message.content && (
          <div className="flex flex-wrap items-center gap-1 mt-3 pt-2 border-t border-[#DCEBF2]/55 dark:border-[#1F2F3E]/60">
            <button
              type="button"
              onClick={() => void handleCopyMessage()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => regenerateAssistantMessage(conversationId, message.id)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Regenerar</span>
            </button>

            <div className="h-3.5 w-px bg-[#DCEBF2] dark:bg-[#1F2F3E] mx-0.5" />

            <button
              type="button"
              onClick={() =>
                rateMessage(
                  conversationId,
                  message.id,
                  message.feedback === 'up' ? null : 'up'
                )
              }
              aria-label="Valorar positivamente"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                message.feedback === 'up'
                  ? 'bg-[#B4EAFD]/65 dark:bg-[#91E0FC]/20 text-[#111827] dark:text-[#91E0FC]'
                  : 'text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D]'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() =>
                rateMessage(
                  conversationId,
                  message.id,
                  message.feedback === 'down' ? null : 'down'
                )
              }
              aria-label="Valorar negativamente"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                message.feedback === 'down'
                  ? 'bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400'
                  : 'text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D]'
              }`}
            >
              <ThumbsDown className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
