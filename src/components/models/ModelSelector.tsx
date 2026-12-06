import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Cpu, Sparkles, Zap, Brain } from 'lucide-react';
import { AI_MODELS } from '@/services';
import type { AIModelId } from '@/types';

interface ModelSelectorProps {
  value: AIModelId;
  onChange: (id: AIModelId) => void;
  compact?: boolean;
  align?: 'left' | 'right';
  direction?: 'up' | 'down';
}

const MODEL_ICONS: Record<AIModelId, React.ComponentType<{ className?: string }>> = {
  'ciel-core-4': Sparkles,
  'ciel-pro-reasoning': Brain,
  'ciel-flash-2': Zap,
  'ciel-code-studio': Cpu,
};

export function ModelSelector({
  value,
  onChange,
  compact = false,
  align = 'left',
  direction = 'down',
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selected = AI_MODELS.find((m) => m.id === value) ?? AI_MODELS[0];
  const SelectedIcon = MODEL_ICONS[selected.id];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const positionClass =
    direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2';
  const alignClass = align === 'right' ? 'right-0' : 'left-0';

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-2 rounded-xl border border-[#DCEBF2] dark:border-[#1F2F3E] bg-white/85 dark:bg-[#16222D]/90 hover:bg-[#EFF8FD] dark:hover:bg-[#1C2A37] transition-all cursor-pointer ${
          compact ? 'h-8 px-2.5 text-xs' : 'h-9 px-3 text-sm'
        }`}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="flex items-center justify-center w-5 h-5 rounded-md bg-[#B4EAFD]/65 dark:bg-[#91E0FC]/20 text-[#111827] dark:text-[#91E0FC]">
          <SelectedIcon className="w-3.5 h-3.5" />
        </span>
        <span className="font-medium text-[#111827] dark:text-[#F1F5F9] whitespace-nowrap">
          {compact ? selected.shortName : selected.name}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#64748B] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          className={`absolute ${positionClass} ${alignClass} z-40 w-[300px] sm:w-[328px] rounded-2xl bg-white/95 dark:bg-[#111A22]/95 backdrop-blur-md border border-[#DCEBF2] dark:border-[#1F2F3E] shadow-xl p-1.5 animate-fade-up`}
          role="listbox"
          aria-label="Seleccionar modelo de IA"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
            Modelos de Ciel AI
          </div>
          <div className="space-y-1">
            {AI_MODELS.map((model) => {
              const Icon = MODEL_ICONS[model.id];
              const isSelected = model.id === value;
              return (
                <button
                  key={model.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(model.id);
                    setOpen(false);
                  }}
                  className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#B4EAFD]/45 dark:bg-[#91E0FC]/15'
                      : 'hover:bg-[#EFF8FD] dark:hover:bg-[#16222D]'
                  }`}
                >
                  <div
                    className={`mt-0.5 flex items-center justify-center w-7 h-7 rounded-lg shrink-0 ${
                      isSelected
                        ? 'bg-[#111827] text-[#91E0FC] dark:bg-[#91E0FC] dark:text-[#0B1117]'
                        : 'bg-[#EFF8FD] dark:bg-[#16222D] text-[#111827] dark:text-[#91E0FC]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]">
                        {model.name}
                      </span>
                      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-white/80 dark:bg-[#0B1117] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#64748B] dark:text-[#94A3B8]">
                        {model.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5 leading-snug">
                      {model.tagline}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-[#64748B] dark:text-[#94A3B8]">
                      <span>Contexto {model.contextWindow}</span>
                      <span>•</span>
                      <span>{model.speedLabel}</span>
                    </div>
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#111827] dark:text-[#91E0FC] shrink-0 mt-1" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
