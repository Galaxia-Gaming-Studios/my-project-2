import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Compass,
  FolderKanban,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useChat } from '@/context';
import { useDebounce } from '@/hooks';
import { getConversationTimeGroup, type TimeGroup } from '@/utils';
import { Logo } from '@/components/ui';
import { ConversationItem } from './ConversationItem';
import { UserProfileBar } from './UserProfileBar';

const GROUP_ORDER: TimeGroup[] = [
  'Fijadas',
  'Hoy',
  'Ayer',
  'Últimos 7 días',
  'Anteriores',
];

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    conversations,
    projects,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    renameConversation,
    deleteConversation,
    togglePinConversation,
    assignConversationProject,
  } = useChat();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedQuery = useDebounce(searchQuery, 150);

  const activeChatId = location.pathname.startsWith('/chat/')
    ? location.pathname.replace('/chat/', '')
    : null;

  const filteredConversations = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [conversations, debouncedQuery]);

  const grouped = useMemo(() => {
    const map = new Map<TimeGroup, typeof filteredConversations>();
    GROUP_ORDER.forEach((g) => map.set(g, []));
    filteredConversations.forEach((conv) => {
      const group = getConversationTimeGroup(conv.updatedAt, conv.pinned);
      map.get(group)?.push(conv);
    });
    return GROUP_ORDER.map((group) => ({
      group,
      items: map.get(group) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [filteredConversations]);

  const goTo = (path: string) => {
    navigate(path);
    setMobileSidebarOpen(false);
  };

  const handleDelete = (id: string) => {
    deleteConversation(id);
    if (activeChatId === id) {
      navigate('/');
    }
  };

  const navLinks = [
    {
      label: 'Explorar asistentes',
      path: '/explore',
      icon: Compass,
      count: undefined,
    },
    {
      label: 'Biblioteca',
      path: '/library',
      icon: BookOpen,
      count: undefined,
    },
    {
      label: 'Proyectos',
      path: '/projects',
      icon: FolderKanban,
      count: projects.length,
    },
  ];

  const renderSidebarBody = (isMobileDrawer: boolean) => {
    const collapsed = isMobileDrawer ? false : sidebarCollapsed;

    return (
      <div className="flex flex-col h-full bg-white/85 dark:bg-[#0F1720]/95 backdrop-blur-md border-r border-[#DCEBF2] dark:border-[#1F2F3E] px-3 py-3.5 safe-pt safe-pb">
        {/* Top brand + collapse */}
        <div
          className={`flex items-center ${
            collapsed ? 'justify-center' : 'justify-between'
          } gap-2 mb-3`}
        >
          {!collapsed && (
            <button
              type="button"
              onClick={() => goTo('/')}
              className="cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#91E0FC]"
            >
              <Logo size="md" />
            </button>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="p-2 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] cursor-pointer"
              aria-label="Cerrar menú lateral"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!collapsed)}
              title={collapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
              className="p-2 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
              aria-label={collapsed ? 'Expandir barra lateral' : 'Contraer barra lateral'}
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        {/* New chat CTA */}
        <button
          type="button"
          onClick={() => goTo('/')}
          title="Nueva conversación"
          className={`flex items-center justify-center gap-2 rounded-xl font-medium transition-all cursor-pointer mb-3 ${
            collapsed
              ? 'w-10 h-10 mx-auto bg-[#111827] text-white dark:bg-[#91E0FC] dark:text-[#0B1117]'
              : 'w-full h-10 px-3 text-sm bg-[#111827] text-white hover:bg-[#1f2937] dark:bg-[#91E0FC] dark:text-[#0B1117] dark:hover:bg-[#B4EAFD] shadow-xs'
          }`}
        >
          <Plus className="w-4 h-4 shrink-0" />
          {!collapsed && <span>Nueva conversación</span>}
        </button>

        {/* Search conversations */}
        {!collapsed && (
          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar conversaciones..."
              className="w-full h-9 pl-8 pr-7 rounded-xl text-xs bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#91E0FC]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Primary navigation */}
        <nav className="space-y-0.5 mb-3" aria-label="Secciones principales">
          {navLinks.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => goTo(item.path)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  collapsed ? 'justify-center px-0' : 'justify-between px-2.5'
                } h-9 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#B4EAFD]/55 dark:bg-[#91E0FC]/15 text-[#111827] dark:text-[#91E0FC]'
                    : 'text-[#64748B] dark:text-[#94A3B8] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </span>
                {!collapsed && typeof item.count === 'number' && (
                  <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-white/80 dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#64748B]">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Conversation history */}
        <div className="flex-1 min-h-0 overflow-y-auto thin-scrollbar pr-0.5">
          {!collapsed ? (
            grouped.length > 0 ? (
              <div className="space-y-4 pb-2">
                {grouped.map(({ group, items }) => (
                  <div key={group}>
                    <h3 className="px-2.5 mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8]">
                      {group}
                    </h3>
                    <div className="space-y-0.5">
                      {items.map((conv) => (
                        <ConversationItem
                          key={conv.id}
                          conversation={conv}
                          projects={projects}
                          isActive={activeChatId === conv.id}
                          onSelect={() => goTo(`/chat/${conv.id}`)}
                          onRename={(title) => renameConversation(conv.id, title)}
                          onDelete={() => handleDelete(conv.id)}
                          onTogglePin={() => togglePinConversation(conv.id)}
                          onAssignProject={(projId) =>
                            assignConversationProject(conv.id, projId)
                          }
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="px-3 py-6 text-center text-xs text-[#64748B] dark:text-[#94A3B8]">
                {searchQuery
                  ? 'Sin coincidencias en el historial.'
                  : 'Aún no hay conversaciones recientes.'}
              </div>
            )
          ) : (
            <div className="flex flex-col items-center gap-1.5 pt-2 border-t border-[#DCEBF2] dark:border-[#1F2F3E]">
              {conversations.slice(0, 6).map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => goTo(`/chat/${conv.id}`)}
                  title={conv.title}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-semibold transition-colors cursor-pointer ${
                    activeChatId === conv.id
                      ? 'bg-[#B4EAFD]/65 dark:bg-[#91E0FC]/20 text-[#111827] dark:text-[#91E0FC]'
                      : 'text-[#64748B] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D]'
                  }`}
                >
                  {conv.title.slice(0, 1).toUpperCase()}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Bottom user & settings */}
        <UserProfileBar
          collapsed={collapsed}
          onOpenSettings={() => goTo('/settings')}
        />
      </div>
    );
  };

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden md:block shrink-0 h-full transition-[width] duration-200 ease-out ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[280px]'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
        >
          <div
            className="fixed inset-0 bg-[#111827]/35 dark:bg-black/60 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[84vw] max-w-[300px] h-full shadow-2xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
}
