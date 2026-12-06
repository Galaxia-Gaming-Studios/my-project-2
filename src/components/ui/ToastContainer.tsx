import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToast } from '@/context';

const ICONS = {
  success: CheckCircle2,
  info: Info,
  warning: AlertCircle,
  error: AlertCircle,
};

const ICON_COLORS = {
  success: 'text-emerald-600 dark:text-emerald-400',
  info: 'text-[#0284C7] dark:text-[#91E0FC]',
  warning: 'text-amber-600 dark:text-amber-400',
  error: 'text-red-600 dark:text-red-400',
};

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:w-80 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon = ICONS[toast.variant];
        return (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-start gap-3 rounded-xl bg-white/95 dark:bg-[#111A22]/95 backdrop-blur-md border border-[#DCEBF2] dark:border-[#1F2F3E] shadow-lg px-3.5 py-3 animate-fade-up"
          >
            <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${ICON_COLORS[toast.variant]}`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#111827] dark:text-[#F1F5F9]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-[#64748B] hover:text-[#111827] dark:hover:text-[#F1F5F9] p-0.5 rounded transition-colors cursor-pointer"
              aria-label="Cerrar notificación"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
