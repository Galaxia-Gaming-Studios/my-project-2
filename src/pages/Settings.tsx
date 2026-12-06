import { useState } from 'react';
import {
  Cpu,
  Download,
  Menu,
  Monitor,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { useChat, usePlatform, useTheme, useToast } from '@/context';
import { AI_MODELS } from '@/services';
import type { ReadingDensity, StreamingSpeed, ThemeMode } from '@/types';
import { Badge, Button, Modal } from '@/components/ui';

export function Settings() {
  const {
    settings,
    conversations,
    updateSettings,
    updateUserProfile,
    setSelectedModelId,
    resetDemoData,
    setMobileSidebarOpen,
  } = useChat();
  const { theme, setTheme } = useTheme();
  const { capabilities, exportFile } = usePlatform();
  const toast = useToast();

  const [confirmReset, setConfirmReset] = useState(false);

  const handleThemeChange = (next: ThemeMode) => {
    setTheme(next);
    updateSettings({ theme: next });
    toast.success('Apariencia actualizada');
  };

  const handleExportHistory = async () => {
    const payload = JSON.stringify(conversations, null, 2);
    const ok = await exportFile(
      'ciel-ai-conversaciones.json',
      payload,
      'application/json'
    );
    if (ok) {
      toast.success('Historial exportado', `${conversations.length} conversaciones`);
    }
  };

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
          Configuración
        </h1>
      </header>

      <div className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-7 space-y-6 pb-12">
        {/* Appearance */}
        <section className="rounded-2xl bg-white/90 dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] p-5 shadow-xs space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Apariencia y lectura
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#94A3B8] mt-0.5">
              Personaliza el tema claro celeste o modo oscuro, densidad y ritmo de escritura.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: 'light' as const, label: 'Claro', icon: Sun },
              { id: 'dark' as const, label: 'Oscuro', icon: Moon },
              { id: 'system' as const, label: 'Sistema', icon: Monitor },
            ].map((item) => {
              const Icon = item.icon;
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleThemeChange(item.id)}
                  className={`flex items-center justify-center gap-2 h-10 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#B4EAFD]/60 dark:bg-[#91E0FC]/20 border-[#91E0FC] text-[#111827] dark:text-[#91E0FC]'
                      : 'bg-[#F8FCFF] dark:bg-[#16222D] border-[#DCEBF2] dark:border-[#1F2F3E] text-[#64748B] dark:text-[#94A3B8]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-[#111827] dark:text-[#F1F5F9] mb-1.5">
                Densidad de lectura
              </label>
              <select
                value={settings.density}
                onChange={(e) =>
                  updateSettings({ density: e.target.value as ReadingDensity })
                }
                className="w-full h-9 px-3 rounded-xl text-xs bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] focus:outline-none focus:border-[#91E0FC]"
              >
                <option value="comfortable">Cómoda (recomendada)</option>
                <option value="compact">Compacta</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#111827] dark:text-[#F1F5F9] mb-1.5">
                Velocidad de respuesta simulada
              </label>
              <select
                value={settings.streamingSpeed}
                onChange={(e) =>
                  updateSettings({
                    streamingSpeed: e.target.value as StreamingSpeed,
                  })
                }
                className="w-full h-9 px-3 rounded-xl text-xs bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] focus:outline-none focus:border-[#91E0FC]"
              >
                <option value="natural">Natural (efecto escritura)</option>
                <option value="fast">Rápida</option>
                <option value="instant">Instantánea</option>
              </select>
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 pt-2 cursor-pointer">
            <div>
              <span className="text-xs font-medium text-[#111827] dark:text-[#F1F5F9]">
                Abrir artefactos automáticamente
              </span>
              <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                Muestra el panel lateral en cuanto una respuesta incluye código o documentos largos.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.autoOpenArtifacts}
              onChange={(e) =>
                updateSettings({ autoOpenArtifacts: e.target.checked })
              }
              className="w-4 h-4 accent-[#0284C7] cursor-pointer"
            />
          </label>
        </section>

        {/* Default Model */}
        <section className="rounded-2xl bg-white/90 dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#0284C7] dark:text-[#91E0FC]" />
            <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Modelo predeterminado
            </h2>
          </div>

          <select
            value={settings.defaultModel}
            onChange={(e) => {
              const id = e.target.value as typeof settings.defaultModel;
              updateSettings({ defaultModel: id });
              setSelectedModelId(id);
              toast.success('Modelo predeterminado guardado');
            }}
            className="w-full h-9 px-3 rounded-xl text-xs bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] focus:outline-none focus:border-[#91E0FC]"
          >
            {AI_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} — {m.tagline}
              </option>
            ))}
          </select>
        </section>

        {/* User Profile */}
        <section className="rounded-2xl bg-white/90 dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-[#0284C7] dark:text-[#91E0FC]" />
            <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
              Perfil de usuario
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Nombre
              </label>
              <input
                type="text"
                value={settings.user.name}
                onChange={(e) => updateUserProfile({ name: e.target.value })}
                className="w-full h-9 px-3 rounded-xl text-xs bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] focus:outline-none focus:border-[#91E0FC]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Rol
              </label>
              <input
                type="text"
                value={settings.user.role}
                onChange={(e) => updateUserProfile({ role: e.target.value })}
                className="w-full h-9 px-3 rounded-xl text-xs bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] focus:outline-none focus:border-[#91E0FC]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-[#64748B] mb-1">
                Correo
              </label>
              <input
                type="email"
                value={settings.user.email}
                onChange={(e) => updateUserProfile({ email: e.target.value })}
                className="w-full h-9 px-3 rounded-xl text-xs bg-[#F8FCFF] dark:bg-[#16222D] border border-[#DCEBF2] dark:border-[#1F2F3E] text-[#111827] dark:text-[#F1F5F9] focus:outline-none focus:border-[#91E0FC]"
              />
            </div>
          </div>
        </section>

        {/* .NET MAUI Bridge Diagnostics & Data */}
        <section className="rounded-2xl bg-white/90 dark:bg-[#111A22] border border-[#DCEBF2] dark:border-[#1F2F3E] p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#0284C7] dark:text-[#91E0FC]" />
              <h2 className="text-sm font-semibold text-[#111827] dark:text-[#F1F5F9]">
                Compatibilidad .NET MAUI WebView y datos
              </h2>
            </div>
            <Badge variant="celeste">
              Host: {capabilities.host}
            </Badge>
          </div>

          <p className="text-xs text-[#64748B] dark:text-[#94A3B8] leading-relaxed">
            La aplicación opera mediante adaptadores desacoplados (`platformBridge`, `storageAdapter`, `clipboardAdapter`, `fileAdapter`) preparados para enlazarse con C# (`HybridWebView` / `WebView2` / Android JS Bridge).
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void handleExportHistory()}
            >
              <Download className="w-3.5 h-3.5" />
              Exportar conversaciones (.json)
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar demo inicial
            </Button>
          </div>
        </section>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Restaurar datos de demostración"
        description="Se eliminarán tus conversaciones personalizadas y se cargarán los ejemplos iniciales."
        maxWidthClass="max-w-md"
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmReset(false)}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              resetDemoData();
              setConfirmReset(false);
            }}
          >
            Sí, restaurar
          </Button>
        </div>
      </Modal>
    </div>
  );
}
