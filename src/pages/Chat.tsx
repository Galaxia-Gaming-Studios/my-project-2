import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MessageSquareOff } from 'lucide-react';
import { useChat } from '@/context';
import type { Attachment } from '@/types';
import { ChatHeader } from '@/components/chat';
import { MessageList } from '@/components/messages';
import { Composer } from '@/components/composer';
import { Button } from '@/components/ui';

export function Chat() {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();
  const {
    conversations,
    sendMessage,
    stopGeneration,
    streamingConversationId,
  } = useChat();

  const conversation = conversations.find((c) => c.id === conversationId);

  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#EFF8FD] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] flex items-center justify-center mb-4">
          <MessageSquareOff className="w-5 h-5 text-[#64748B]" />
        </div>
        <h2 className="text-base font-semibold text-[#111827] dark:text-[#F1F5F9]">
          Conversación no encontrada
        </h2>
        <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1 max-w-xs">
          Es posible que haya sido eliminada o que aún no exista en el historial local.
        </p>
        <Button
          variant="primary"
          className="mt-4"
          onClick={() => navigate('/')}
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al inicio
        </Button>
      </div>
    );
  }

  const isStreaming =
    streamingConversationId === conversation.id ||
    conversation.messages.some((m) => m.isStreaming);

  const handleSend = ({
    prompt,
    attachments,
  }: {
    prompt: string;
    attachments: Attachment[];
  }) => {
    sendMessage(conversation.id, {
      prompt,
      attachments,
      assistantId: conversation.assistantId,
    });
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <ChatHeader conversation={conversation} />

      <MessageList
        conversationId={conversation.id}
        messages={conversation.messages}
      />

      {/* Sticky bottom composer */}
      <div className="shrink-0 px-3 sm:px-6 pt-2 pb-3 safe-pb bg-gradient-to-t from-[#F8FCFF] via-[#F8FCFF]/95 to-transparent dark:from-[#0B1117] dark:via-[#0B1117]/95">
        <div className="max-w-3xl mx-auto">
          <Composer
            onSend={handleSend}
            onStop={() => stopGeneration(conversation.id)}
            isStreaming={isStreaming}
            variant="dock"
            dropdownDirection="up"
            placeholder="Continuar la conversación…"
          />
          <p className="text-[10.5px] text-center text-[#64748B] dark:text-[#94A3B8] mt-1.5">
            Demo interactiva de Ciel AI • Las respuestas se simulan localmente y se guardan en tu dispositivo.
          </p>
        </div>
      </div>
    </div>
  );
}
