import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderKanban,
  Menu,
  MessageSquare,
  Plus,
  Trash2,
} from 'lucide-react';
import { useChat } from '@/context';
import { Badge, Button, Modal } from '@/components/ui';
import { formatRelativeTime } from '@/utils';

export function Projects() {
  const navigate = useNavigate();
  const {
    projects,
    conversations,
    createProject,
    deleteProject,
    setMobileSidebarOpen,
  } = useChat();

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    createProject({
      name,
      description: description || 'Espacio de trabajo organizado en Ciel AI.',
      instructions,
    });
    setName('');
    setDescription('');
    setInstructions('');
    setModalOpen(false);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-y-auto thin-scrollbar">
      <header className="shrink-0 h-14 px-3 sm:px-6 flex items-center justify-between border-b border-[#DCEBF2] dark:border-[#1F2F3E] bg-[#F8FCFF]/90 dark:bg-[#0B1117]/90 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="md:hidden p-2 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] cursor-pointer"
            aria-label="Abrir menú lateral"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h1 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
            Proyectos
          </h1>
        </div>

        <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="w-3.5 h-3.5" />
          Nuevo proyecto
        </Button>
      </header>

      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-7 space-y-6">
        <div>
          <Badge variant="celeste" className="mb-2">
            Espacios de trabajo
          </Badge>
          <h2 className="text-2xl font-semibold tracking-tight text-[#111827] dark:text-[#F8FAFC]">
            Organiza conversaciones por iniciativa
          </h2>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8] mt-1">
            Agrupa hilos relacionados, define contexto persistente e inicia nuevas conversaciones dentro de cada proyecto.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((project) => {
            const linked = conversations.filter((c) => c.projectId === project.id);
            return (
              <div
                key={project.id}
                className="rounded-2xl bg-white/90 dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] p-5 shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#B4EAFD]/60 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#91E0FC] flex items-center justify-center shrink-0">
                        <FolderKanban className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
                          {project.name}
                        </h3>
                        <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                          {linked.length} conversación(es)
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteProject(project.id)}
                      className="p-1.5 rounded-lg text-[#64748B] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                      aria-label={`Eliminar ${project.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-3 leading-relaxed">
                    {project.description}
                  </p>

                  {project.instructions && (
                    <div className="mt-3 rounded-xl bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2]/70 dark:border-[#1F2F3E] px-3 py-2 text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                      <strong className="text-[#111827] dark:text-[#F1F5F9]">
                        Contexto:
                      </strong>{' '}
                      {project.instructions}
                    </div>
                  )}

                  {linked.length > 0 && (
                    <div className="mt-3 space-y-1">
                      {linked.slice(0, 3).map((conv) => (
                        <button
                          key={conv.id}
                          type="button"
                          onClick={() => navigate(`/chat/${conv.id}`)}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs text-[#111827] dark:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <MessageSquare className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#91E0FC] shrink-0" />
                            <span className="truncate">{conv.title}</span>
                          </span>
                          <span className="text-[10px] text-[#64748B] shrink-0">
                            {formatRelativeTime(conv.updatedAt)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-[#DCEBF2]/70 dark:border-[#1F2F3E] flex justify-end">
                  <Button
                    variant="celeste"
                    size="sm"
                    onClick={() =>
                      navigate('/', { state: { projectId: project.id } })
                    }
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Nuevo chat en proyecto
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Crear proyecto"
        description="Define un espacio para agrupar tus conversaciones y artefactos."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#111827] dark:text-[#F1F5F9] mb-1">
              Nombre del proyecto
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. App Móvil .NET MAUI"
              className="w-full h-9 px-3 rounded-xl text-sm bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] focus:outline-none focus:border-[#91E0FC]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#111827] dark:text-[#F1F5F9] mb-1">
              Descripción
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Objetivo breve del espacio de trabajo"
              className="w-full h-9 px-3 rounded-xl text-sm bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] focus:outline-none focus:border-[#91E0FC]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#111827] dark:text-[#F1F5F9] mb-1">
              Instrucciones opcionales
            </label>
            <textarea
              rows={3}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Criterios técnicos o estilo que el asistente debe priorizar..."
              className="w-full p-3 rounded-xl text-sm bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] focus:outline-none focus:border-[#91E0FC] resize-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary">
              Crear proyecto
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
