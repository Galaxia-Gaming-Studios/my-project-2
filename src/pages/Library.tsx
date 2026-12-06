import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Code2,
  Eye,
  FileCode2,
  FileText,
  Menu,
  MessageSquare,
  Paperclip,
  PanelRightOpen,
} from 'lucide-react';
import { useChat } from '@/context';
import { formatFileSize, formatRelativeTime } from '@/utils';
import { Badge } from '@/components/ui';

export function Library() {
  const navigate = useNavigate();
  const {
    artifacts,
    conversations,
    openArtifact,
    setMobileSidebarOpen,
  } = useChat();

  const [filter, setFilter] = useState<'all' | 'code' | 'html' | 'markdown' | 'files'>(
    'all'
  );

  const attachments = useMemo(() => {
    const items: Array<{
      id: string;
      name: string;
      size: number;
      kind: string;
      conversationId: string;
      conversationTitle: string;
      createdAt: number;
      previewUrl?: string;
    }> = [];

    conversations.forEach((conv) => {
      conv.messages.forEach((msg) => {
        msg.attachments?.forEach((att) => {
          items.push({
            id: att.id,
            name: att.name,
            size: att.size,
            kind: att.kind,
            conversationId: conv.id,
            conversationTitle: conv.title,
            createdAt: msg.createdAt,
            previewUrl: att.previewUrl,
          });
        });
      });
    });

    return items.sort((a, b) => b.createdAt - a.createdAt);
  }, [conversations]);

  const filteredArtifacts = useMemo(() => {
    if (filter === 'files') return [];
    if (filter === 'all') return artifacts;
    return artifacts.filter((a) => a.type === filter);
  }, [artifacts, filter]);

  const showFiles = filter === 'all' || filter === 'files';

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto thin-scrollbar">
      <header className="shrink-0 h-14 px-3 sm:px-6 flex items-center gap-2.5 border-b border-[#DCEBF2] dark:border-[#1F2F3E] bg-[#F8FCFF]/90 dark:bg-[#0B1117]/90 backdrop-blur-md">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="md:hidden p-2 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] cursor-pointer"
          aria-label="Abrir menú lateral"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
          Biblioteca
        </h1>
      </header>

      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-7 space-y-6">
        <div>
          <Badge variant="celeste" className="mb-2">
            Artefactos y archivos
          </Badge>
          <h2 className="text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
            Todo el material generado y compartido
          </h2>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-1">
            Abre módulos de código, vistas previas HTML, documentos Markdown o archivos adjuntos.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: 'Todo' },
            { id: 'code', label: 'Código' },
            { id: 'html', label: 'Vistas HTML' },
            { id: 'markdown', label: 'Documentos' },
            { id: 'files', label: 'Adjuntos' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id as typeof filter)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#111827] text-white dark:bg-[#91E0FC] dark:text-[#0B1117] border-transparent'
                  : 'bg-white/85 dark:bg-[#111A22] text-[#64748B] dark:text-[#94A3B8] border-[#DCEBF2] dark:border-[#1F2F3E] hover:border-[#91E0FC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Artifacts Section */}
        {filteredArtifacts.length > 0 && (
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
              Artefactos ({filteredArtifacts.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {filteredArtifacts.map((art) => {
                const Icon =
                  art.type === 'html'
                    ? Eye
                    : art.type === 'markdown'
                      ? FileText
                      : art.type === 'json'
                        ? FileCode2
                        : Code2;

                const sourceConv = conversations.find(
                  (c) => c.id === art.conversationId
                );

                return (
                  <div
                    key={art.id}
                    className="rounded-2xl bg-white/90 dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] p-4 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#B4EAFD]/60 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#91E0FC] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9] truncate">
                            {art.title}
                          </h4>
                          <Badge variant="neutral">{art.type.toUpperCase()}</Badge>
                        </div>
                        <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-1 line-clamp-2">
                          {art.summary || 'Artefacto guardado desde conversación'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#DCEBF2]/70 dark:border-[#1F2F3E]">
                      <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                        {formatRelativeTime(art.createdAt)}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {sourceConv && (
                          <button
                            type="button"
                            onClick={() => navigate(`/chat/${sourceConv.id}`)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            Chat
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openArtifact(art.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#EFF8FD] dark:bg-[#16222D] text-[#111827] dark:text-[#91E0FC] hover:bg-[#91E0FC]/50 cursor-pointer"
                        >
                          <PanelRightOpen className="w-3.5 h-3.5" />
                          Inspeccionar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Attachments Section */}
        {showFiles && (
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
              Archivos adjuntos ({attachments.length})
            </h3>
            {attachments.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {attachments.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => navigate(`/chat/${file.conversationId}`)}
                    className="text-left flex items-center gap-3 rounded-2xl bg-white/90 dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] hover:border-[#91E0FC] p-3.5 transition-all cursor-pointer"
                  >
                    {file.previewUrl ? (
                      <img
                        src={file.previewUrl}
                        alt={file.name}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-[#DCEBF2]"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-[#EFF8FD] dark:bg-[#16222D] text-[#0284C7] dark:text-[#91E0FC] flex items-center justify-center shrink-0">
                        <Paperclip className="w-4 h-4" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9] truncate">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate mt-0.5">
                        {formatFileSize(file.size)} • {file.conversationTitle}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#DCEBF2] dark:border-[#1F2F3E] p-6 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
                Aún no has adjuntado archivos en tus conversaciones. Arrastra o adjunta cualquier documento en el cuadro de chat para verlo aquí.
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
