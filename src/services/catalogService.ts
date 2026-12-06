import type {
  AIModel,
  AITool,
  AppSettings,
  Artifact,
  AssistantPersona,
  Conversation,
  Project,
} from '@/types';

export const AI_MODELS: AIModel[] = [
  {
    id: 'ciel-core-4',
    name: 'Ciel Core 4.5',
    shortName: 'Core 4.5',
    tagline: 'Equilibrio ideal entre claridad, precisión y velocidad',
    description:
      'Modelo principal diseñado para redacción técnica, arquitectura de software, síntesis de documentos y diálogo diario.',
    badge: 'Recomendado',
    contextWindow: '200K',
    speedLabel: 'Equilibrado',
    capabilities: ['code', 'reasoning', 'vision', 'research'],
  },
  {
    id: 'ciel-pro-reasoning',
    name: 'Ciel Pro Reasoning',
    shortName: 'Pro Reasoning',
    tagline: 'Análisis paso a paso para problemas complejos',
    description:
      'Optimizado para decisiones de arquitectura, auditorías técnicas, matemáticas aplicadas y comparación estructurada.',
    badge: 'Profundo',
    contextWindow: '256K',
    speedLabel: 'Profundo',
    capabilities: ['reasoning', 'code', 'research'],
  },
  {
    id: 'ciel-flash-2',
    name: 'Ciel Flash 2.0',
    shortName: 'Flash 2.0',
    tagline: 'Respuestas instantáneas y flujos multimodales ligeros',
    description:
      'Baja latencia para lluvias de ideas, resúmenes rápidos, borradores y tareas interactivas en dispositivos móviles.',
    badge: 'Rápido',
    contextWindow: '128K',
    speedLabel: 'Ultra rápido',
    capabilities: ['vision', 'research', 'code'],
  },
  {
    id: 'ciel-code-studio',
    name: 'Ciel Code Studio',
    shortName: 'Code Studio',
    tagline: 'Especialista en TypeScript, C#, .NET MAUI y UI',
    description:
      'Genera componentes modulares, contratos tipados, pruebas y artefactos interactivos listos para producción.',
    badge: 'Dev',
    contextWindow: '200K',
    speedLabel: 'Equilibrado',
    capabilities: ['code', 'reasoning'],
  },
];

export const AI_TOOLS: AITool[] = [
  {
    id: 'web-search',
    name: 'Búsqueda Web',
    description: 'Contrasta datos recientes y estructura fuentes verificables',
    iconName: 'Globe',
  },
  {
    id: 'code-interpreter',
    name: 'Análisis de Código',
    description: 'Evalúa arquitectura, tipado y patrones en bloques ejecutables',
    iconName: 'Terminal',
  },
  {
    id: 'deep-reasoning',
    name: 'Razonamiento Profundo',
    description: 'Desglosa hipótesis, trade-offs y criterios de decisión',
    iconName: 'BrainCircuit',
  },
  {
    id: 'artifact-studio',
    name: 'Estudio de Artefactos',
    description: 'Abre documentos, HTML o módulos en el panel lateral dedicado',
    iconName: 'Layers',
  },
  {
    id: 'multimodal-vision',
    name: 'Visión Multimodal',
    description: 'Analiza imágenes, capturas de interfaz y documentos adjuntos',
    iconName: 'ScanEye',
  },
];

export const ASSISTANT_PERSONAS: AssistantPersona[] = [
  {
    id: 'architect-frontend',
    name: 'Arquitecto Frontend & MAUI',
    role: 'React, TypeScript y WebView híbrido',
    description:
      'Diseña interfaces limpias, contratos JS ↔ C# para .NET MAUI y componentes desacoplados.',
    category: 'Desarrollo',
    defaultModel: 'ciel-code-studio',
    recommendedTools: ['code-interpreter', 'artifact-studio'],
    starterPrompt:
      'Diseña una arquitectura modular en React + TypeScript preparada para comunicarse con C# en un WebView de .NET MAUI.',
    iconName: 'Code2',
  },
  {
    id: 'research-analyst',
    name: 'Analista de Investigación',
    role: 'Síntesis ejecutiva y comparativas',
    description:
      'Convierte temas extensos en tablas comparativas, hallazgos clave y recomendaciones accionables.',
    category: 'Investigación',
    defaultModel: 'ciel-pro-reasoning',
    recommendedTools: ['web-search', 'deep-reasoning'],
    starterPrompt:
      'Investiga las diferencias prácticas entre HybridWebView en .NET MAUI 9 y WebView tradicional en Android e iOS.',
    iconName: 'Compass',
  },
  {
    id: 'doc-auditor',
    name: 'Estratega de Documentos',
    role: 'Lectura crítica y extracción estructurada',
    description:
      'Resume especificaciones técnicas, detecta riesgos ocultos y genera checklists ejecutivos.',
    category: 'Análisis',
    defaultModel: 'ciel-core-4',
    recommendedTools: ['artifact-studio', 'multimodal-vision'],
    starterPrompt:
      'Analiza un pliego de requisitos de producto y extrae alcance, riesgos técnicos y matriz de prioridades.',
    iconName: 'FileSearch',
  },
  {
    id: 'learning-mentor',
    name: 'Mentor de Aprendizaje',
    role: 'Explicaciones progresivas y ejercicios',
    description:
      'Explica conceptos complejos con analogías claras, ejemplos graduales y preguntas de repaso.',
    category: 'Aprendizaje',
    defaultModel: 'ciel-core-4',
    recommendedTools: ['deep-reasoning'],
    starterPrompt:
      'Enséñame cómo funcionan los genéricos avanzados y los discriminated unions en TypeScript con ejemplos reales.',
    iconName: 'GraduationCap',
  },
  {
    id: 'ui-ux-director',
    name: 'Director UI/UX Minimalista',
    role: 'Sistemas de diseño y microinteracciones',
    description:
      'Refina jerarquía visual, espaciado, accesibilidad WCAG y paletas serenas de alta legibilidad.',
    category: 'Diseño',
    defaultModel: 'ciel-core-4',
    recommendedTools: ['artifact-studio', 'multimodal-vision'],
    starterPrompt:
      'Crea una guía de tokens visuales y estados interactivos para una app minimalista en tonos celestes claros.',
    iconName: 'Sparkles',
  },
  {
    id: 'data-modeler',
    name: 'Modelador de Datos y APIs',
    role: 'Esquemas JSON, SQL y contratos REST',
    description:
      'Estructura modelos relacionales, contratos TypeScript y validaciones consistentes.',
    category: 'Desarrollo',
    defaultModel: 'ciel-code-studio',
    recommendedTools: ['code-interpreter', 'artifact-studio'],
    starterPrompt:
      'Modela el esquema de datos y los endpoints para almacenar conversaciones, proyectos y artefactos de IA.',
    iconName: 'Database',
  },
];

export interface PromptSuggestionCard {
  id: string;
  category: 'Escribir código' | 'Investigar un tema' | 'Analizar documentos' | 'Aprender algo nuevo';
  subtitle: string;
  prompt: string;
  modelId: AIModel['id'];
  tools: AITool['id'][];
  iconName: 'Code2' | 'Compass' | 'FileText' | 'GraduationCap';
}

export const PROMPT_SUGGESTIONS: PromptSuggestionCard[] = [
  {
    id: 'sug-code',
    category: 'Escribir código',
    subtitle: 'Bridge tipado React ↔ .NET MAUI con artefacto listo',
    prompt:
      'Escribe un hook y servicio en TypeScript para gestionar comandos bidireccionales entre React y C# en .NET MAUI WebView, con manejo de timeouts y fallback web.',
    modelId: 'ciel-code-studio',
    tools: ['code-interpreter', 'artifact-studio'],
    iconName: 'Code2',
  },
  {
    id: 'sug-research',
    category: 'Investigar un tema',
    subtitle: 'Comparativa clara de patrones UI en asistentes modernos',
    prompt:
      'Investiga qué hace sobresalir la experiencia de usuario de ChatGPT, Claude y Gemini, y organiza los hallazgos en una tabla comparativa con recomendaciones prácticas.',
    modelId: 'ciel-pro-reasoning',
    tools: ['web-search', 'deep-reasoning'],
    iconName: 'Compass',
  },
  {
    id: 'sug-analyze',
    category: 'Analizar documentos',
    subtitle: 'Matriz de arquitectura, métricas y riesgos técnicos',
    prompt:
      'Analiza la arquitectura recomendada para lanzar una aplicación web React en navegador y empaquetarla luego en .NET MAUI WebView sin duplicar lógica.',
    modelId: 'ciel-core-4',
    tools: ['artifact-studio', 'deep-reasoning'],
    iconName: 'FileText',
  },
  {
    id: 'sug-learn',
    category: 'Aprender algo nuevo',
    subtitle: 'Lección guiada sobre streaming UI y scroll inteligente',
    prompt:
      'Explícame paso a paso cómo implementar streaming de texto en tiempo real con botón de detención y auto-scroll inteligente que respete la lectura del usuario.',
    modelId: 'ciel-core-4',
    tools: ['deep-reasoning'],
    iconName: 'GraduationCap',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  defaultModel: 'ciel-core-4',
  density: 'comfortable',
  streamingSpeed: 'natural',
  autoOpenArtifacts: true,
  soundEffects: false,
  user: {
    name: 'Elena Navarro',
    role: 'Product Architect',
    email: 'elena@cielstudio.dev',
    initials: 'EN',
  },
};

const NOW = Date.now();
const MIN = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj_maui',
    name: 'Integración .NET MAUI',
    description: 'Contratos WebView, persistencia híbrida y empaquetado móvil Android/iOS.',
    accent: '#91E0FC',
    createdAt: NOW - 5 * DAY,
    instructions: 'Priorizar desacoplamiento de APIs del navegador y respuestas compatibles con C#.',
  },
  {
    id: 'proj_design',
    name: 'Sistema Visual Celeste',
    description: 'Tokens minimalistas, accesibilidad y microinteracciones para Ciel AI.',
    accent: '#B4EAFD',
    createdAt: NOW - 3 * DAY,
    instructions: 'Mantener contraste limpio, bordes #DCEBF2 y lectura enfocada.',
  },
];

export const INITIAL_ARTIFACTS: Artifact[] = [
  {
    id: 'art_maui_bridge',
    title: 'MauiWebViewBridge.cs & Contrato TS',
    type: 'code',
    language: 'csharp',
    summary: 'Receptor en C# para comandos JSON provenientes de React WebView.',
    createdAt: NOW - 2 * HOUR,
    conversationId: 'conv_welcome_maui',
    messageId: 'msg_welcome_2',
    content: `using System.Text.Json;

namespace CielApp.Services;

public sealed record WebBridgeEnvelope(
    string Id,
    string Type,
    JsonElement? Payload,
    long Timestamp
);

public sealed class MauiWebViewBridge
{
    public async Task<string> HandleCommandAsync(string rawJson)
    {
        var envelope = JsonSerializer.Deserialize<WebBridgeEnvelope>(rawJson);
        if (envelope is null)
            return SerializeResponse("unknown", false, null, "Invalid envelope");

        object? result = envelope.Type switch
        {
            "CLIPBOARD_COPY" => await CopyAsync(envelope.Payload),
            "STORAGE_SET"    => SavePreference(envelope.Payload),
            "HAPTIC_FEEDBACK"=> TriggerHaptic(),
            _                => true
        };

        return SerializeResponse(envelope.Id, true, result, null);
    }

    private static async Task<bool> CopyAsync(JsonElement? payload)
    {
        var text = payload?.GetProperty("text").GetString() ?? string.Empty;
        await Clipboard.Default.SetTextAsync(text);
        return true;
    }

    private static bool SavePreference(JsonElement? payload)
    {
        var key = payload?.GetProperty("key").GetString();
        var value = payload?.GetProperty("value").GetString();
        if (!string.IsNullOrWhiteSpace(key) && value is not null)
            Preferences.Default.Set(key, value);
        return true;
    }

    private static bool TriggerHaptic()
    {
        HapticFeedback.Default.Perform(HapticFeedbackType.Click);
        return true;
    }

    private static string SerializeResponse(string id, bool ok, object? result, string? error) =>
        JsonSerializer.Serialize(new { id, ok, result, error });
}`,
  },
  {
    id: 'art_tokens_preview',
    title: 'Paleta & Tarjeta Minimalista Celeste',
    type: 'html',
    language: 'html',
    summary: 'Vista previa interactiva de tokens visuales celestes en modo claro.',
    createdAt: NOW - 1 * DAY,
    conversationId: 'conv_design_tokens',
    messageId: 'msg_design_2',
    content: `<div style="font-family: Inter, system-ui, sans-serif; background:#F8FCFF; padding:24px; border-radius:18px; border:1px solid #DCEBF2; color:#111827;">
  <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:16px;">
    <span style="font-size:12px; font-weight:600; letter-spacing:0.04em; text-transform:uppercase; color:#64748B;">Ciel Design System</span>
    <span style="background:#B4EAFD; color:#111827; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:600;">v1.0 Celeste</span>
  </div>
  <h2 style="margin:0 0 8px; font-size:20px; font-weight:600;">Claridad editorial y calma visual</h2>
  <p style="margin:0 0 18px; font-size:14px; color:#64748B; line-height:1.6;">
    Superficies aireadas sobre #F8FCFF, acentos discretos en #91E0FC y contraste nítido para lectura prolongada.
  </p>
  <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px;">
    <div style="background:#FFFFFF; border:1px solid #DCEBF2; border-radius:12px; padding:12px;">
      <div style="width:100%; height:24px; border-radius:8px; background:#91E0FC; margin-bottom:8px;"></div>
      <div style="font-size:12px; font-weight:600;">#91E0FC</div>
      <div style="font-size:11px; color:#64748B;">Celeste principal</div>
    </div>
    <div style="background:#FFFFFF; border:1px solid #DCEBF2; border-radius:12px; padding:12px;">
      <div style="width:100%; height:24px; border-radius:8px; background:#B4EAFD; margin-bottom:8px;"></div>
      <div style="font-size:12px; font-weight:600;">#B4EAFD</div>
      <div style="font-size:11px; color:#64748B;">Celeste suave</div>
    </div>
    <div style="background:#FFFFFF; border:1px solid #DCEBF2; border-radius:12px; padding:12px;">
      <div style="width:100%; height:24px; border-radius:8px; background:#111827; margin-bottom:8px;"></div>
      <div style="font-size:12px; font-weight:600;">#111827</div>
      <div style="font-size:11px; color:#64748B;">Contraste nítido</div>
    </div>
  </div>
</div>`,
  },
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv_welcome_maui',
    title: 'Arquitectura React + .NET MAUI WebView',
    createdAt: NOW - 2 * HOUR,
    updatedAt: NOW - 35 * MIN,
    modelId: 'ciel-code-studio',
    projectId: 'proj_maui',
    pinned: true,
    messages: [
      {
        id: 'msg_welcome_1',
        role: 'user',
        content:
          'Necesito conectar esta interfaz React con una app anfitriona en .NET MAUI sin acoplar los componentes visuales al WebView.',
        createdAt: NOW - 2 * HOUR,
      },
      {
        id: 'msg_welcome_2',
        role: 'assistant',
        modelId: 'ciel-code-studio',
        toolsUsed: ['code-interpreter', 'artifact-studio'],
        createdAt: NOW - 2 * HOUR + 4000,
        artifactId: 'art_maui_bridge',
        multimodalBlocks: [
          {
            id: 'mm_maui_1',
            kind: 'metric-grid',
            title: 'Resumen de desacoplamiento Web ↔ MAUI',
            subtitle: 'Estado del contrato de plataforma',
            accent: 'celeste',
            items: [
              { label: 'Capa de UI', value: '100% React', detail: 'Sin APIs nativas directas' },
              { label: 'Transporte', value: 'JSON Envelope', detail: 'Bidireccional con ID único' },
              { label: 'Fallback Web', value: 'Automático', detail: 'Operativo en cualquier navegador' },
            ],
          },
        ],
        content: `La clave para que la aplicación funcione igual en navegador y dentro de **.NET MAUI WebView** es aislar todas las capacidades del sistema detrás de un **Platform Bridge** tipado.

### Principios de diseño aplicados

1. **Capa de servicios aislada**: Los componentes de React nunca llaman a \`localStorage\`, \`navigator.clipboard\` ni \`window.chrome.webview\` directamente.
2. **Sobres JSON deterministas**: Cada comando saliente incluye un \`id\`, \`type\`, \`payload\` y \`timestamp\` para resolver promesas desde C#.
3. **Degradación elegante**: Si el host nativo no está presente, los adaptadores ejecutan el equivalente estándar web sin errores.

| Capacidad | Entorno Navegador | Entorno .NET MAUI WebView |
| :--- | :--- | :--- |
| **Persistencia** | \`localStorage\` + memoria | \`STORAGE_SET\` → \`Preferences\` / SQLite |
| **Portapapeles** | \`navigator.clipboard\` | \`CLIPBOARD_COPY\` → \`Clipboard.Default\` |
| **Archivos** | \`<input type="file">\` | \`FILE_PICK\` → \`FilePicker.Default\` |
| **Exportación** | Descarga Blob | \`FILE_EXPORT\` → \`Share\` / sistema local |

\`\`\`typescript
// Uso limpio desde cualquier servicio o hook
const ok = await clipboardAdapter.copyText(markdownContent);
if (ok) {
  toast.success('Contenido copiado');
}
\`\`\`

He dejado también el receptor sugerido en C# dentro del **Artefacto lateral** para que puedas abrirlo y revisarlo en paralelo.`,
      },
    ],
  },
  {
    id: 'conv_design_tokens',
    title: 'Identidad visual celeste y legibilidad',
    createdAt: NOW - 1 * DAY,
    updatedAt: NOW - 1 * DAY + 15 * MIN,
    modelId: 'ciel-core-4',
    projectId: 'proj_design',
    messages: [
      {
        id: 'msg_design_1',
        role: 'user',
        content:
          '¿Cómo equilibramos el color celeste #91E0FC con un fondo limpio para que no sature durante sesiones largas de lectura?',
        createdAt: NOW - 1 * DAY,
      },
      {
        id: 'msg_design_2',
        role: 'assistant',
        modelId: 'ciel-core-4',
        toolsUsed: ['artifact-studio'],
        createdAt: NOW - 1 * DAY + 3000,
        artifactId: 'art_tokens_preview',
        content: `Para lograr una estética serena similar a Claude combinada con la claridad de Gemini, el celeste debe actuar como **guía de foco y luz ambiental**, nunca como relleno dominante.

### Reglas de proporción cromática

- **80% Superficies neutras**: Fondo general en \`#F8FCFF\` y tarjetas limpias en blanco con bordes sutiles \`#DCEBF2\`.
- **15% Tipografía de alto contraste**: Títulos y cuerpo en \`#111827\` con metadatos en \`#64748B\`.
- **5% Acento celeste**: Estados activos, indicadores de generación y selecciones suaves con \`#91E0FC\` y \`#B4EAFD\`.

> **Consejo práctico**: En botones primarios como *Enviar* o *Nueva conversación*, combinar negro \`#111827\` con detalles celestes en hover aporta precisión y evita el aspecto genérico.

Puedes inspeccionar una **vista previa interactiva** de la paleta abriendo el artefacto adjunto.`,
      },
    ],
  },
  {
    id: 'conv_research_ux',
    title: 'Comparativa UX: ChatGPT, Claude y Gemini',
    createdAt: NOW - 3 * DAY,
    updatedAt: NOW - 3 * DAY,
    modelId: 'ciel-pro-reasoning',
    messages: [
      {
        id: 'msg_ux_1',
        role: 'user',
        content:
          'Resume qué patrón conviene tomar de cada plataforma de IA para construir una sola interfaz coherente.',
        createdAt: NOW - 3 * DAY,
      },
      {
        id: 'msg_ux_2',
        role: 'assistant',
        modelId: 'ciel-pro-reasoning',
        toolsUsed: ['deep-reasoning'],
        createdAt: NOW - 3 * DAY + 5000,
        content: `Cada plataforma resuelve un aspecto distinto de la interacción humano-IA. Integrarlas con criterio produce una experiencia superior:

| Plataforma | Fortaleza principal | Cómo se integra en Ciel AI |
| :--- | :--- | :--- |
| **ChatGPT** | Fluidez operativa y sidebar clara | Historial agrupado por fechas, búsqueda rápida y acciones por mensaje |
| **Claude** | Lectura editorial y Artefactos | Ancho de columna óptimo, tipografía respirada y panel lateral para código/docs |
| **Gemini** | Inicio acogedor y multimodalidad | Saludo dinámico, tarjetas de sugerencia y bloques estructurados visuales |

- Mantén el **composer fijo** abajo con herramientas accesibles en un clic.
- Evita barras con decenas de iconos: agrupa funciones avanzadas dentro de un menú limpio.`,
      },
    ],
  },
];
