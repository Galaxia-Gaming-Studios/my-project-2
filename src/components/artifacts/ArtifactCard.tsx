import { Code2, Eye, FileCode2, FileText, PanelRightOpen } from 'lucide-react';
import type { Artifact } from '@/types';

interface ArtifactCardProps {
  artifact: Artifact;
  onOpen: () => void;
}

export function ArtifactCard({ artifact, onOpen }: ArtifactCardProps) {
  const Icon =
    artifact.type === 'html'
      ? Eye
      : artifact.type === 'markdown'
        ? FileText
        : artifact.type === 'json'
          ? FileCode2
          : Code2;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full sm:w-auto sm:min-w-[300px] max-w-md text-left group flex items-center justify-between gap-3 rounded-2xl border border-[#DCEBF2] dark:border-[#1F2F3E] bg-white/95 dark:bg-[#111A22] hover:border-[#91E0FC] hover:bg-[#F8FCFF] dark:hover:bg-[#16222D] p-3 shadow-xs transition-all cursor-pointer"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-[#B4EAFD]/60 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#91E0FC] flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9] truncate">
              {artifact.title}
            </span>
          </div>
          <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate mt-0.5">
            {artifact.summary || `Artefacto ${artifact.type.toUpperCase()}`}
          </p>
        </div>
      </div>

      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFF8FD] dark:bg-[#16222D] text-[11px] font-medium text-[#111827] dark:text-[#91E0FC] group-hover:bg-[#91E0FC]/45 transition-colors shrink-0">
        <PanelRightOpen className="w-3.5 h-3.5" />
        Abrir
      </span>
    </button>
  );
}
