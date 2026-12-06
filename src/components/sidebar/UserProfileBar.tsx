import { Moon, Settings, Sun } from 'lucide-react';
import { useChat, useTheme } from '@/context';

interface UserProfileBarProps {
  collapsed: boolean;
  onOpenSettings: () => void;
}

export function UserProfileBar({ collapsed, onOpenSettings }: UserProfileBarProps) {
  const { settings } = useChat();
  const { resolvedTheme, toggleTheme } = useTheme();

  if (collapsed) {
    return (
      <div className="flex flex-col items-center gap-2 pt-3 border-t border-[#DCEBF2] dark:border-[#1F2F3E]">
        <button
          type="button"
          onClick={toggleTheme}
          title={resolvedTheme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
          aria-label="Cambiar tema"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          title="Configuración y perfil"
          className="w-9 h-9 rounded-full bg-[#111827] dark:bg-[#91E0FC] text-white dark:text-[#0B1117] text-xs font-semibold flex items-center justify-center shadow-xs cursor-pointer"
          aria-label="Abrir configuración"
        >
          {settings.user.initials}
        </button>
      </div>
    );
  }

  return (
    <div className="pt-2.5 border-t border-[#DCEBF2] dark:border-[#1F2F3E] flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={onOpenSettings}
        className="flex-1 min-w-0 flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors text-left cursor-pointer"
      >
        <div className="w-8 h-8 rounded-full bg-[#111827] dark:bg-[#91E0FC] text-white dark:text-[#0B1117] text-xs font-semibold flex items-center justify-center shrink-0">
          {settings.user.initials}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9] truncate">
            {settings.user.name}
          </p>
          <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
            {settings.user.role}
          </p>
        </div>
      </button>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          title={resolvedTheme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          className="p-2 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
          aria-label="Cambiar tema"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          title="Configuración"
          className="p-2 rounded-xl text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] hover:bg-[#EFF8FD] dark:hover:bg-[#16222D] transition-colors cursor-pointer"
          aria-label="Configuración"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
