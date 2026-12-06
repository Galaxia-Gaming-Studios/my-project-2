import { Sparkles } from 'lucide-react';

interface TypingIndicatorProps {
  steps?: string[];
  hasTextStarted?: boolean;
}

export function TypingIndicator({
  steps = [],
  hasTextStarted = false,
}: TypingIndicatorProps) {
  if (hasTextStarted) {
    return (
      <span
        className="inline-block w-2 h-4 ml-1 align-middle rounded-xs bg-[#91E0FC] animate-pulse"
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="rounded-2xl border border-[#DCEBF2] dark:border-[#1F2F3E] bg-white/80 dark:bg-[#111A22] px-4 py-3 inline-flex flex-col gap-2 max-w-md animate-fade-up">
      <div className="flex items-center gap-2.5">
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#B4EAFD]/70 dark:bg-[#91E0FC]/20 text-[#111827] dark:text-[#91E0FC]">
          <Sparkles className="w-3 h-3 animate-pulse-soft" />
        </span>
        <span className="text-xs font-medium text-[#111827] dark:text-[#F1F5F9]">
          Generando respuesta
        </span>
        <span className="flex items-center gap-1 ml-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#91E0FC] animate-bounce [animation-delay:0ms]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#91E0FC] animate-bounce [animation-delay:150ms]" />
          <span className="w-1.5 h-1.5 rounded-full bg-[#91E0FC] animate-bounce [animation-delay:300ms]" />
        </span>
      </div>

      {steps.length > 0 && (
        <ul className="space-y-1 pl-7">
          {steps.map((step, i) => (
            <li
              key={i}
              className="text-[11px] text-[#64748B] dark:text-[#94A3B8] flex items-center gap-1.5"
            >
              <span className="w-1 h-1 rounded-full bg-[#91E0FC]" />
              {step}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
