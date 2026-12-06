import React, { createContext, useContext, useEffect, useState } from 'react';
import type { NativeHostEvent, PlatformCapabilities } from '@/types';
import { clipboardAdapter, fileAdapter, platformBridge } from '@/services';

interface PlatformContextValue {
  capabilities: PlatformCapabilities;
  lastHostEvent: NativeHostEvent | null;
  copyText: (text: string) => Promise<boolean>;
  exportFile: (filename: string, content: string, mimeType?: string) => Promise<boolean>;
  triggerHaptic: () => void;
}

const PlatformContext = createContext<PlatformContextValue | undefined>(undefined);

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [capabilities] = useState<PlatformCapabilities>(() =>
    platformBridge.getCapabilities()
  );
  const [lastHostEvent, setLastHostEvent] = useState<NativeHostEvent | null>(null);

  useEffect(() => {
    platformBridge.notifyReady();
    const unsubscribe = platformBridge.subscribe((event) => {
      setLastHostEvent(event);
    });
    return unsubscribe;
  }, []);

  const copyText = (text: string) => clipboardAdapter.copyText(text);
  const exportFile = (filename: string, content: string, mimeType?: string) =>
    fileAdapter.exportTextFile(filename, content, mimeType);

  const triggerHaptic = () => {
    if (capabilities.supportsHaptics) {
      void platformBridge.sendCommand('HAPTIC_FEEDBACK');
    }
  };

  return (
    <PlatformContext.Provider
      value={{ capabilities, lastHostEvent, copyText, exportFile, triggerHaptic }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
