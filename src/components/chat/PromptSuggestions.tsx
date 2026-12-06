import React from 'react';
import { Code2, Compass, FileText, GraduationCap } from 'lucide-react';
import { PROMPT_SUGGESTIONS, type PromptSuggestionCard } from '@/services';

interface PromptSuggestionsProps {
  onSelect: (card: PromptSuggestionCard) => void;
}

const ICON_MAP: Record<
  PromptSuggestionCard['iconName'],
  React.ComponentType<{ className?: string }>
> = {
  Code2,
  Compass,
  FileText,
  GraduationCap,
};

export function PromptSuggestions({ onSelect }: PromptSuggestionsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
      {PROMPT_SUGGESTIONS.map((card) => {
        const Icon = ICON_MAP[card.iconName];
        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelect(card)}
            className="group text-left rounded-2xl bg-white/85 dark:bg-[#111A22]/90 hover:bg-white dark:hover:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] hover:border-[#91E0FC] p-4 shadow-xs hover:shadow-sm transition-all duration-150 cursor-pointer"
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#B4EAFD]/55 dark:bg-[#91E0FC]/15 group-hover:bg-[#91E0FC]/70 dark:group-hover:bg-[#91E0FC]/25 text-[#111827] dark:text-[#91E0FC] flex items-center justify-center shrink-0 transition-colors">
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-[13.5px] font-semibold text-[#111827] dark:text-[#F1F5F9]">
                  {card.category}
                </h3>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1 leading-relaxed">
                  {card.subtitle}
                </p>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
