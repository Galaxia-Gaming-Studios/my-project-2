import { useEffect, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Layers,
  X,
} from 'lucide-react';
import { useChat, usePlatform, useToast } from '@/context';
import { CodeBlock, MarkdownRenderer } from '@/components/messages';

export function ArtifactPanel() {
  const { artifacts, activeArtifactId, openArtifact, closeArtifact } = useChat();
  const { copyText, exportFile } = usePlatform();
  const toast = useToast();

  const artifact = artifacts.find((a) => a.id === activeArtifactId);
  const siblingArtifacts = artifact
    ? artifacts.filter((a) => a.conversationId === artifact.conversationId)
    : [];
  const canPreview = artifact?.type === 'html' || artifact?.type === 'markdown';

  const [tab, setTab] = useState<'preview' | 'code'>(
    canPreview ? 'preview' : 'code'
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!artifact) return;
    setTab(artifact.type === 'html' || artifact.type === 'markdown' ? 'preview' : 'code');
  }, [artifact?.id, artifact?.type]);

  if (!artifact) return null;

  const handleCopy = async () => {
    const ok = await copyText(artifact.content);
    if (ok) {
      setCopied(true);
      toast.success('Artefacto copiado');
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = async () => {
    const ext =
      artifact.type === 'html'
        ? 'html'
        : artifact.type === 'markdown'
          ? 'md'
          : artifact.type === 'json'
            ? 'json'
            : artifact.language === 'csharp'
              ? 'cs'
              : artifact.language === 'typescript'
                ? 'ts'
                : 'txt';
    const safeName =
      artifact.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'artefacto';
    const ok = await exportFile(`${safeName}.${ext}`, artifact.content);
    if (ok) {
      toast.success('Artefacto exportado', `${safeName}.${ext}`);
    }
  };

  return (
    <aside
      className="fixed inset-0 lg:static lg:inset-auto z-40 lg:z-auto w-full lg:w-[440px] xl:w-[500px] shrink-0 h-full flex flex-col bg-white dark:bg-[#0F1720] border-l border-[#DCEBF2] dark:border-[#1F2F3E] shadow-2xl lg:shadow-none animate-fade-up safe-pt safe-pb"
      aria-label="Panel de artefacto"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#DCEBF2] dark:border-[#1F2F3E]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-[#B4EAFD]/60 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#91E0FC] flex items-center justify-center shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9] truncate">
              {artifact.title}
            </h2>
            <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
              {artifact.type.toUpperCase()}
              {artifact.language ? ` • ${artifact.language}` : ''}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={closeArtifact}
          className="p-1.5 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
          aria-label="Cerrar panel de artefacto"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Sibling Artifact Switcher */}
      {siblingArtifacts.length > 1 && (
        <div className="flex items-center gap-1.5 px-4 py-2 overflow-x-auto thin-scrollbar border-b border-[#DCEBF2] dark:border-[#1F2F3E] bg-white/70 dark:bg-[#0F1720]">
          {siblingArtifacts.map((sib) => {
            const active = sib.id === artifact.id;
            return (
              <button
                key={sib.id}
                type="button"
                onClick={() => openArtifact(sib.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#B4EAFD]/65 dark:bg-[#91E0FC]/20 text-[#111827] dark:text-[#91E0FC]'
                    : 'text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D]'
                }`}
              >
                {sib.title}
              </button>
            );
          })}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#F8FCFF] dark:bg-[#111A22] border-b border-[#DCEBF2] dark:border-[#1F2F3E]">
        {canPreview ? (
          <div className="inline-flex rounded-xl bg-white dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] p-0.5">
            <button
              type="button"
              onClick={() => setTab('preview')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tab === 'preview'
                  ? 'bg-[#B4EAFD]/65 dark:bg-[#91E0FC]/20 text-[#111827] dark:text-[#91E0FC]'
                  : 'text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Vista previa
            </button>
            <button
              type="button"
              onClick={() => setTab('code')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                tab === 'code'
                  ? 'bg-[#B4EAFD]/65 dark:bg-[#91E0FC]/20 text-[#111827] dark:text-[#91E0FC]'
                  : 'text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Código
            </button>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
            <Code2 className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#91E0FC]" />
            Inspector de código
          </span>
        )}

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-white dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#1C2A37] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#64748B]" />
                <span>Copiar</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => void handleDownload()}
            title="Exportar archivo"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-[#111827] text-white dark:bg-[#91E0FC] dark:text-[#0B1117] hover:opacity-90 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exportar</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto thin-scrollbar p-4">
        {tab === 'preview' && artifact.type === 'html' ? (
          <div className="rounded-2xl overflow-hidden border border-[#DCEBF2] dark:border-[#1F2F3E] bg-white">
            <iframe
              title={artifact.title}
              sandbox=""
              srcDoc={`<!doctype html><html><body style="margin:0;padding:12px;background:#ffffff;">${artifact.content}</body></html>`}
              className="w-full min-h-[340px] border-0"
            />
          </div>
        ) : tab === 'preview' && artifact.type === 'markdown' ? (
          <div className="rounded-2xl border border-[#DCEBF2] dark:border-[#1F2F3E] bg-white dark:bg-[#111A22] p-5">
            <MarkdownRenderer content={artifact.content} />
          </div>
        ) : (
          <CodeBlock
            code={artifact.content}
            language={artifact.language || artifact.type}
            conversationId={artifact.conversationId}
          />
        )}
      </div>
    </aside>
  );
}
