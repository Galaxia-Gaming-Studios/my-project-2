import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChat, usePlatform } from '@/context';
import { Sidebar } from '@/components/sidebar';
import { ArtifactPanel } from '@/components/artifacts';
import { ToastContainer } from '@/components/ui';

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const { activeArtifactId, closeArtifact, mobileSidebarOpen, setMobileSidebarOpen } =
    useChat();
  const { lastHostEvent } = usePlatform();

  // Support Android / .NET MAUI hardware back button events via bridge
  useEffect(() => {
    if (!lastHostEvent || lastHostEvent.type !== 'MAUI_BACK_PRESSED') return;
    if (mobileSidebarOpen) {
      setMobileSidebarOpen(false);
      return;
    }
    if (activeArtifactId) {
      closeArtifact();
      return;
    }
    navigate(-1);
  }, [
    lastHostEvent,
    mobileSidebarOpen,
    activeArtifactId,
    setMobileSidebarOpen,
    closeArtifact,
    navigate,
  ]);

  return (
    <div className="app-dvh w-full flex overflow-hidden bg-[#F8FCFF] dark:bg-[#0B1117] text-[#111827] dark:text-[#F1F5F9]">
      <Sidebar />

      <main className="flex-1 min-w-0 h-full flex flex-col overflow-hidden relative">
        {children}
      </main>

      {activeArtifactId && <ArtifactPanel />}

      <ToastContainer />
    </div>
  );
}
