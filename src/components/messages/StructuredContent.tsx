import { BarChart3, CheckCircle2, Sparkles } from 'lucide-react';
import type { MultimodalBlock } from '@/types';

interface StructuredContentProps {
  blocks: MultimodalBlock[];
}

export function StructuredContent({ blocks }: StructuredContentProps) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="space-y-3 my-3">
      {blocks.map((block) => {
        if (block.kind === 'metric-grid' && block.items) {
          return (
            <div
              key={block.id}
              className="rounded-2xl border border-[#DCEBF2] dark:border-[#1F2F3E] bg-white/90 dark:bg-[#111A22] p-3.5 sm:p-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#B4EAFD]/60 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#91E0FC] flex items-center justify-center">
                    <BarChart3 className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <h4 className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]">
                      {block.title}
                    </h4>
                    {block.subtitle && (
                      <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        {block.subtitle}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {block.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2]/80 dark:border-[#1F2F3E] p-3"
                  >
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      {item.label}
                    </p>
                    <p className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9] mt-0.5">
                      {item.value}
                    </p>
                    {item.detail && (
                      <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-1 leading-snug">
                        {item.detail}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (block.kind === 'steps' && block.items) {
          return (
            <div
              key={block.id}
              className="rounded-2xl border border-[#DCEBF2] dark:border-[#1F2F3E] bg-white/90 dark:bg-[#111A22] p-3.5 sm:p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-[#0284C7] dark:text-[#91E0FC]" />
                <h4 className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]">
                  {block.title}
                </h4>
              </div>
              <div className="space-y-2">
                {block.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2]/70 dark:border-[#1F2F3E] px-3 py-2"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0284C7] dark:text-[#91E0FC] mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]">
                        {item.label}: {item.value}
                      </div>
                      {item.detail && (
                        <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] mt-0.5">
                          {item.detail}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        return (
          <div
            key={block.id}
            className="rounded-2xl border border-[#91E0FC]/60 dark:border-[#91E0FC]/25 bg-[#EFF8FD]/80 dark:bg-[#16222D]/90 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]">
                {block.title}
              </h4>
              {block.subtitle && (
                <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                  {block.subtitle}
                </span>
              )}
            </div>
            {block.body && (
              <p className="text-xs text-[#111827]/85 dark:text-[#CBD5E1] mt-1 leading-relaxed">
                {block.body}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
