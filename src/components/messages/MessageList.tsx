import { ArrowDown } from 'lucide-react';
import type { Message } from '@/types';
import { useAutoScroll } from '@/hooks';
import { MessageBubble } from './MessageBubble';

interface MessageListProps {
  conversationId: string;
  messages: Message[];
}

export function MessageList({ conversationId, messages }: MessageListProps) {
  const scrollSignal =
    messages.length > 0
      ? `${messages.length}_${messages[messages.length - 1].content.length}`
      : 'empty';

  const { containerRef, isUserScrolledUp, handleScroll, scrollToBottom } =
    useAutoScroll<HTMLDivElement>(scrollSignal);

  return (
    <div className="relative flex-1 min-h-0">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto thin-scrollbar px-3 sm:px-6 py-6"
      >
        <div className="max-w-3xl mx-auto space-y-8 pb-6">
          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              conversationId={conversationId}
            />
          ))}
        </div>
      </div>

      {isUserScrolledUp && (
        <button
          type="button"
          onClick={() => scrollToBottom('smooth')}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 dark:bg-[#111A22]/95 border border-[#DCEBF2] dark:border-[#1F2F3E] shadow-md text-xs font-medium text-[#111827] dark:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-all cursor-pointer animate-fade-up"
        >
          <ArrowDown className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#91E0FC]" />
          <span>Ir al final</span>
        </button>
      )}
    </div>
  );
}
