import React, { createContext, useCallback, useContext, useState } from 'react';
import type { ToastItem } from '@/types';
import { createId } from '@/utils';

interface ToastContextValue {
  toasts: ToastItem[];
  showToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
  success: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  warning: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = createId('toast');
      const duration = toast.durationMs ?? 3200;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, duration);
    },
    [dismissToast]
  );

  const success = useCallback(
    (title: string, description?: string) =>
      showToast({ title, description, variant: 'success' }),
    [showToast]
  );

  const info = useCallback(
    (title: string, description?: string) =>
      showToast({ title, description, variant: 'info' }),
    [showToast]
  );

  const warning = useCallback(
    (title: string, description?: string) =>
      showToast({ title, description, variant: 'warning' }),
    [showToast]
  );

  const error = useCallback(
    (title: string, description?: string) =>
      showToast({ title, description, variant: 'error' }),
    [showToast]
  );

  return (
    <ToastContext.Provider
      value={{ toasts, showToast, dismissToast, success, info, warning, error }}
    >
      {children}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
