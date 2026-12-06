import React, { useEffect, useRef, useState } from 'react';
import {
  BrainCircuit,
  Check,
  Globe,
  Layers,
  ScanEye,
  SlidersHorizontal,
  Terminal,
} from 'lucide-react';
import { AI_TOOLS } from '@/services';
import type { AITool, ToolId } from '@/types';

interface ToolsMenuProps {
  activeTools: ToolId[];
  onToggleTool: (tool: ToolId) => void;
  direction?: 'up' | 'down';
}

export const TOOL_ICON_MAP: Record<
  AITool['iconName'],
  React.ComponentType<{ className?: string }>
> = {
  Globe,
  Terminal,
  BrainCircuit,
  Layers,
  ScanEye,
};

export function ToolsMenu({
  activeTools,
  onToggleTool,
  direction = 'up',
}: ToolsMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const activeCount = activeTools.length;

  return (
    <div ref={ref} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
          activeCount > 0
            ? 'bg-[#B4EAFD]/60 dark:bg-[#91E0FC]/20 border-[#91E0FC]/70 dark:border-[#91E0FC]/40 text-[#111827] dark:text-[#B4EAFD]'
            : 'bg-transparent border-transparent text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D]'
        }`}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Herramientas</span>
        {activeCount > 0 && (
          <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#111827] text-white dark:bg-[#91E0FC] dark:text-[#0B1117] text-[10px] font-semibold">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className={`absolute left-0 ${
            direction === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'
          } z-40 w-[290px] sm:w-[310px] rounded-2xl bg-white/95 dark:bg-[#111A22]/95 backdrop-blur-md border border-[#DCEBF2] dark:border-[#1F2F3E] shadow-xl p-1.5 animate-fade-up`}
        >
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
            Herramientas del asistente
          </div>
          <div className="space-y-0.5">
            {AI_TOOLS.map((tool) => {
              const Icon = TOOL_ICON_MAP[tool.iconName];
              const isSelected = activeTools.includes(tool.id);
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => onToggleTool(tool.id)}
                  className={`w-full text-left flex items-start gap-2.5 p-2 rounded-xl transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#B4EAFD]/45 dark:bg-[#91E0FC]/15'
                      : 'hover:bg-[#EFF8FD] dark:hover:bg-[#16222D]'
                  }`}
                >
                  <div
                    className={`mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      isSelected
                        ? 'bg-[#111827] text-[#91E0FC] dark:bg-[#91E0FC] dark:text-[#0B1117]'
                        : 'bg-[#EFF8FD] dark:bg-[#16222D] text-[#64748B] dark:text-[#94A3B8]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]">
                      {tool.name}
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] leading-snug mt-0.5">
                      {tool.description}
                    </p>
                  </div>
                  {isSelected && (
                    <Check className="w-4 h-4 text-[#111827] dark:text-[#91E0FC] mt-1 shrink-0" />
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
