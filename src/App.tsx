import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  ChatProvider,
  PlatformProvider,
  ThemeProvider,
  ToastProvider,
  useChat,
} from '@/context';
import { LayoutShell } from '@/components/chat';
import { Chat, Explore, Home, Library, Projects, Settings } from '@/pages';

function AppRoutes() {
  const { settings, updateSettings } = useChat();

  return (
    <ThemeProvider
      initialTheme={settings.theme}
      onThemePersist={(mode) => updateSettings({ theme: mode })}
    >
      <HashRouter>
        <LayoutShell>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/chat/:conversationId" element={<Chat />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/library" element={<Library />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </LayoutShell>
      </HashRouter>
    </ThemeProvider>
  );
}

export function App() {
  return (
    <PlatformProvider>
      <ToastProvider>
        <ChatProvider>
          <AppRoutes />
        </ChatProvider>
      </ToastProvider>
    </PlatformProvider>
  );
}

export default App;
