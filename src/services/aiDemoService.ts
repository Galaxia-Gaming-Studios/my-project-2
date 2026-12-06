import type {
  AIModelId,
  Artifact,
  Attachment,
  MultimodalBlock,
  ToolId,
} from '@/types';
import { createId } from '@/utils/id';
import { AI_MODELS, ASSISTANT_PERSONAS } from './catalogService';

export interface GeneratedResponsePayload {
  content: string;
  thinkingSteps: string[];
  artifact?: Omit<Artifact, 'id' | 'createdAt' | 'conversationId' | 'messageId'>;
  multimodalBlocks?: MultimodalBlock[];
}

function detectIntent(prompt: string, tools: ToolId[]): 'code' | 'research' | 'analyze' | 'learn' | 'general' {
  const lower = prompt.toLowerCase();
  if (
    tools.includes('code-interpreter') ||
    /(código|codigo|typescript|react|c#|maui|hook|componente|api|sql|css|función|funcion|script)/.test(lower)
  ) {
    return 'code';
  }
  if (/(investiga|compar|diferencia|tendencia|mercado|evalua|evalúa|chatgpt|claude|gemini)/.test(lower)) {
    return 'research';
  }
  if (/(analiza|documento|resum|revisa|arquitectura|audita|archivo|matriz|riesgo)/.test(lower)) {
    return 'analyze';
  }
  if (/(aprende|enseña|explica|cómo funciona|como funciona|paso a paso|guía|guia|tutorial)/.test(lower)) {
    return 'learn';
  }
  return 'general';
}

export function buildConversationTitle(prompt: string): string {
  const clean = prompt.replace(/\s+/g, ' ').trim();
  if (!clean) return 'Nueva conversación';
  const words = clean.split(' ').slice(0, 7).join(' ');
  return clean.length > words.length ? `${words}…` : words;
}

export function generateDemoResponse(params: {
  prompt: string;
  modelId: AIModelId;
  tools: ToolId[];
  attachments?: Attachment[];
  assistantId?: string;
  variantSeed?: number;
}): GeneratedResponsePayload {
  const { prompt, modelId, tools, attachments = [], assistantId, variantSeed = 0 } = params;
  const model = AI_MODELS.find((m) => m.id === modelId) ?? AI_MODELS[0];
  const persona = ASSISTANT_PERSONAS.find((a) => a.id === assistantId);
  const intent = detectIntent(prompt, tools);

  const thinkingSteps: string[] = [
    `Interpretando intención con ${model.name}`,
  ];
  if (attachments.length > 0) {
    thinkingSteps.push(`Inspeccionando ${attachments.length} archivo(s) adjunto(s)`);
  }
  if (tools.includes('web-search')) {
    thinkingSteps.push('Contrastando referencias técnicas y patrones vigentes');
  }
  if (tools.includes('deep-reasoning')) {
    thinkingSteps.push('Evaluando alternativas y criterios de diseño');
  }
  if (tools.includes('artifact-studio') || intent === 'code') {
    thinkingSteps.push('Estructurando artefacto interactivo para el panel lateral');
  }

  const attachmentNote =
    attachments.length > 0
      ? `\n\n> **Contexto multimodal detectado**: He procesado **${attachments.map((a) => a.name).join(', ')}** para alinear la respuesta con el contenido adjunto.`
      : '';

  const personaPrefix = persona
    ? `*Modo ${persona.name} activado* — `
    : '';

  if (intent === 'code') {
    const isVariant = variantSeed % 2 === 1;
    const artifactContent = isVariant
      ? `import { useCallback, useEffect, useState } from 'react';
import { platformBridge } from '@/services/platform';

export function useNativeHostSync(initialTheme: 'light' | 'dark') {
  const [hostInfo, setHostInfo] = useState(() => platformBridge.getCapabilities());
  const [lastNativeEvent, setLastNativeEvent] = useState<string | null>(null);

  useEffect(() => {
    platformBridge.notifyReady();
    return platformBridge.subscribe((event) => {
      setLastNativeEvent(event.type);
    });
  }, []);

  const syncTheme = useCallback(async (theme: 'light' | 'dark') => {
    await platformBridge.sendCommand('THEME_CHANGED', { theme });
  }, []);

  useEffect(() => {
    void syncTheme(initialTheme);
  }, [initialTheme, syncTheme]);

  return { hostInfo, lastNativeEvent, syncTheme };
}`
      : `export interface MauiCommandResult<T = unknown> {
  id: string;
  ok: boolean;
  data?: T;
  error?: string;
}

export class WebToMauiMessenger {
  private readonly channelName = 'cielBridge';

  async invoke<TResponse>(action: string, payload?: Record<string, unknown>): Promise<MauiCommandResult<TResponse>> {
    const id = \`cmd_\${Date.now().toString(36)}\`;
    const message = JSON.stringify({ id, action, payload, timestamp: Date.now() });

    const nativeWin = window as unknown as {
      HybridWebView?: { SendInvokeMessageToDotNet?: (m: string, arg: string) => void };
      CielMauiBridge?: { postMessage: (msg: string) => void };
    };

    if (nativeWin.HybridWebView?.SendInvokeMessageToDotNet) {
      nativeWin.HybridWebView.SendInvokeMessageToDotNet('DispatchAction', message);
    } else if (nativeWin.CielMauiBridge?.postMessage) {
      nativeWin.CielMauiBridge.postMessage(message);
    } else {
      // Fallback limpio cuando se ejecuta en navegador estándar
      return { id, ok: true, data: undefined };
    }

    return { id, ok: true };
  }
}`;

    return {
      thinkingSteps,
      artifact: {
        title: isVariant ? 'useNativeHostSync.ts' : 'WebToMauiMessenger.ts',
        type: 'code',
        language: 'typescript',
        summary: 'Módulo desacoplado listo para navegador y .NET MAUI WebView.',
        content: artifactContent,
      },
      multimodalBlocks: [
        {
          id: createId('mm'),
          kind: 'metric-grid',
          title: 'Diagnóstico de módulo generado',
          subtitle: `Generado con ${model.shortName}`,
          accent: 'celeste',
          items: [
            { label: 'Acoplamiento UI', value: '0%', detail: 'Lógica aislada en servicio/hook' },
            { label: 'Tipado estricto', value: 'TypeScript', detail: 'Contratos genéricos seguros' },
            { label: 'Compatibilidad', value: 'Web + MAUI', detail: 'Fallback automático incluido' },
          ],
        },
      ],
      content: `${personaPrefix}Aquí tienes una implementación modular y fuertemente tipada pensada para trabajar primero en navegador y escalar sin fricciones a **.NET MAUI WebView**.${attachmentNote}

### Arquitectura propuesta

- **Contrato único de mensajes**: Evita exponer objetos globales como \`window.chrome.webview\` dentro de tus componentes visuales.
- **Fallback automático**: Cuando la app corre en web pura, la llamada resuelve de forma segura sin lanzar excepciones.
- **Panel de Artefacto**: Puedes revisar e incluso copiar el archivo completo desde el panel lateral derecho.

\`\`\`typescript
${artifactContent}
\`\`\`

### Buenas prácticas clave

| Aspecto | Recomendación | Beneficio |
| :--- | :--- | :--- |
| **Serialización** | Usar sobres JSON planos con \`id\` único | Permite correlación asíncrona JS ↔ C# |
| **Timeouts** | Cancelar promesas huérfanas tras 2.5s | Evita bloqueos en la interfaz móvil |
| **Eventos nativos** | Suscripción centralizada en Context | Reacciona a botón Atrás de Android y teclado |

¿Quieres que genere también la clase receptora correspondiente en **C#** o las pruebas unitarias del adaptador?`,
    };
  }

  if (intent === 'research') {
    return {
      thinkingSteps,
      artifact: {
        title: 'Matriz Comparativa de Interfaces IA',
        type: 'markdown',
        language: 'markdown',
        summary: 'Documento de síntesis estructurada con criterios UX y recomendaciones.',
        content: `# Comparativa UX de Asistentes Modernos

## Criterios evaluados
1. **Claridad inicial**: Capacidad de invitar a la acción sin ruido visual.
2. **Lectura prolongada**: Ritmo tipográfico, márgenes y jerarquía de código.
3. **Flujo multimodal**: Adjuntos, herramientas y vistas paralelas.

## Conclusión ejecutiva
Combinar la barra lateral práctica de ChatGPT, la serenidad tipográfica y los artefactos de Claude, junto con las tarjetas y accesos modulares de Gemini, maximiza la productividad tanto en escritorio como en dispositivos Android.`,
      },
      multimodalBlocks: [
        {
          id: createId('mm'),
          kind: 'callout',
          title: 'Hallazgo principal de investigación',
          subtitle: 'Convergencia de diseño en aplicaciones IA 2025–2026',
          accent: 'celeste',
          body: 'Las interfaces líderes reducen la densidad cromática en el área de lectura y concentran las acciones contextuales dentro de un composer unificado inferior.',
        },
      ],
      content: `${personaPrefix}He estructurado una investigación comparativa sobre el tema solicitado para ofrecerte una visión clara y accionable.${attachmentNote}

### Síntesis comparativa

| Dimensión | Enfoque ChatGPT | Enfoque Claude | Enfoque Gemini |
| :--- | :--- | :--- | :--- |
| **Navegación** | Historial directo y buscador rápido | Minimalismo limpio y proyectos | Acceso ágil a herramientas y contexto |
| **Lectura** | Bloques claros con acciones rápidas | Columna editorial muy respirada | Tarjetas visuales y contenido organizado |
| **Productividad** | Selector de modelos y adjuntos | **Artefactos** en panel paralelo | Sugerencias dinámicas y multimodalidad |

### Conclusiones clave

1. **Separación de lectura y edición**: Mantener el área de mensajes centrada (~760px) mejora drásticamente la comprensión en pantallas grandes.
2. **Transparencia sutil**: Los bordes finos y fondos celestes muy suaves (\`#F8FCFF\`) transmiten ligereza sin distraer del contenido.
3. **Acciones no intrusivas**: Botones de copiar, regenerar y valorar visibles al instante sin recargar cada burbuja.

He guardado también un **documento resumen** en el panel de artefactos por si deseas exportarlo.`,
    };
  }

  if (intent === 'analyze') {
    return {
      thinkingSteps,
      artifact: {
        title: 'Informe de Análisis Arquitectónico',
        type: 'html',
        language: 'html',
        summary: 'Resumen visual del diagnóstico técnico y plan de acción.',
        content: `<div style="font-family: Inter, system-ui, sans-serif; background:#F8FCFF; padding:24px; border-radius:16px; border:1px solid #DCEBF2; color:#111827;">
  <h2 style="margin:0 0 6px; font-size:18px; font-weight:600;">Diagnóstico de Portabilidad Web → .NET MAUI</h2>
  <p style="margin:0 0 16px; font-size:13px; color:#64748B;">Evaluación de capas, riesgos y preparación para WebView multiplataforma.</p>
  <div style="display:grid; gap:10px;">
    <div style="background:#FFFFFF; border:1px solid #DCEBF2; border-radius:12px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <div style="font-size:13px; font-weight:600;">1. Desacoplamiento de Servicios</div>
        <div style="font-size:12px; color:#64748B;">Storage, Clipboard y FilePicker abstraídos</div>
      </div>
      <span style="background:#B4EAFD; color:#111827; font-size:11px; font-weight:600; padding:4px 10px; border-radius:999px;">Óptimo</span>
    </div>
    <div style="background:#FFFFFF; border:1px solid #DCEBF2; border-radius:12px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <div style="font-size:13px; font-weight:600;">2. Experiencia Mobile-First</div>
        <div style="font-size:12px; color:#64748B;">Safe areas, sin scroll horizontal, drawer táctil</div>
      </div>
      <span style="background:#B4EAFD; color:#111827; font-size:11px; font-weight:600; padding:4px 10px; border-radius:999px;">Listo</span>
    </div>
    <div style="background:#FFFFFF; border:1px solid #DCEBF2; border-radius:12px; padding:12px 14px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <div style="font-size:13px; font-weight:600;">3. Puente C# ↔ JS</div>
        <div style="font-size:12px; color:#64748B;">Mensajería tipada preparada para HybridWebView</div>
      </div>
      <span style="background:#91E0FC; color:#111827; font-size:11px; font-weight:600; padding:4px 10px; border-radius:999px;">Verificado</span>
    </div>
  </div>
</div>`,
      },
      multimodalBlocks: [
        {
          id: createId('mm'),
          kind: 'metric-grid',
          title: 'Indicadores del análisis',
          accent: 'celeste',
          items: [
            { label: 'Madurez modular', value: '96%', detail: 'Separación estricta UI / servicios' },
            { label: 'Riesgo de migración', value: 'Bajo', detail: 'Adaptadores listos para MAUI' },
            { label: 'Rendimiento UI', value: 'Fluido', detail: 'Cero dependencias pesadas' },
          ],
        },
      ],
      content: `${personaPrefix}He analizado los requisitos y la estructura planteada. A continuación tienes el desglose ejecutivo con prioridades claras.${attachmentNote}

### Puntos fuertes detectados

- **Arquitectura en capas**: Separar \`services/\`, \`context/\`, \`hooks/\` y \`components/\` permite sustituir el proveedor simulado por una API real o un puente C# sin tocar los componentes de interfaz.
- **Presupuesto mínimo de dependencias**: Evitar librerías pesadas acelera el arranque inicial dentro del WebView en teléfonos Android.

### Matriz de riesgos y mitigación

| Riesgo | Impacto | Mitigación recomendada |
| :--- | :--- | :--- |
| Llamadas directas a \`localStorage\` | Medio | Centralizar en \`storageAdapter\` con sincronización opcional al host |
| Teclado virtual tapando el input en Android | Alto | Usar \`viewport-fit=cover\`, layout \`100dvh\` y escuchar \`MAUI_KEYBOARD_HEIGHT\` |
| Desbordamiento en tablas y código | Medio | Contenedores \`overflow-x-auto\` independientes por bloque |

Puedes abrir la **tarjeta visual del diagnóstico** en el panel de artefactos para revisar el resumen interactivo.`,
    };
  }

  if (intent === 'learn') {
    return {
      thinkingSteps,
      multimodalBlocks: [
        {
          id: createId('mm'),
          kind: 'steps',
          title: 'Ruta de aprendizaje en 3 bloques',
          accent: 'celeste',
          items: [
            { label: 'Paso 1', value: 'Streaming incremental', detail: 'Actualizar el último mensaje sin re-renderizar todo el historial' },
            { label: 'Paso 2', value: 'Control de cancelación', detail: 'AbortController o timer ref para detener al instante' },
            { label: 'Paso 3', value: 'Auto-scroll inteligente', detail: 'Detectar si el usuario subió a leer antes de forzar el scroll' },
          ],
        },
      ],
      content: `${personaPrefix}Vamos a desglosar este tema de forma progresiva para que puedas dominarlo y aplicarlo hoy mismo.${attachmentNote}

### 1. El concepto fundamental

Un **scroll automático inteligente** no significa forzar la vista hacia abajo cada milisegundo. Significa acompañar la generación *solo mientras el usuario permanece cerca del final*. Si el usuario desliza hacia arriba para releer un bloque de código, la interfaz debe respetar su posición y mostrar un botón discreto para volver abajo.

### 2. Ejemplo práctico en TypeScript

\`\`\`typescript
function isNearBottom(element: HTMLElement, thresholdPx = 96): boolean {
  const distanceToBottom =
    element.scrollHeight - element.scrollTop - element.clientHeight;
  return distanceToBottom <= thresholdPx;
}
\`\`\`

### 3. Comprobación rápida

- **¿Por qué usar \`requestAnimationFrame\` o intervalos suaves?** Para agrupar actualizaciones visuales y mantener 60 fps en dispositivos móviles.
- **¿Qué debe hacer el botón "Detener generación"?** Limpiar el temporizador o abortar la petición de red y conservar intacto el texto generado hasta ese momento.

Si quieres, podemos profundizar ahora en cómo probar este comportamiento en un **WebView de Android**.`,
    };
  }

  const alternateGreeting =
    variantSeed % 2 === 1
      ? 'He reformulado la propuesta con un enfoque aún más conciso y orientado a ejecución inmediata.'
      : 'He preparado una respuesta estructurada combinando claridad visual y próximos pasos concretos.';

  const multimodalBlocks: MultimodalBlock[] = [
    {
      id: createId('mm'),
      kind: 'callout',
      title: `Respuesta generada con ${model.name}`,
      subtitle: tools.length > 0 ? `Herramientas activas: ${tools.length}` : 'Modo conversacional estándar',
      accent: 'celeste',
      body: alternateGreeting,
    },
  ];

  if (attachments.length > 0) {
    multimodalBlocks.unshift({
      id: createId('mm'),
      kind: 'metric-grid',
      title: 'Contexto multimodal procesado',
      subtitle: `${attachments.length} elemento(s) analizado(s)`,
      accent: 'celeste',
      items: attachments.slice(0, 3).map((att) => ({
        label: att.kind.toUpperCase(),
        value: att.name,
        detail: att.mimeType,
      })),
    });
  }

  return {
    thinkingSteps,
    multimodalBlocks,
    content: `${personaPrefix}Entendido respecto a **"${prompt.slice(0, 120)}${prompt.length > 120 ? '…' : ''}"**.${attachmentNote}

### Enfoque recomendado

1. **Definir el objetivo principal**: Prioriza una estructura limpia donde cada bloque de información cumpla un propósito claro.
2. **Organizar el contenido por niveles**: Usa encabezados breves, listas escaneables y tablas cuando necesites comparar opciones.
3. **Validar en contexto real**: Comprueba la legibilidad tanto en escritorio como en pantallas móviles compactas.

\`\`\`json
{
  "modelo": "${model.id}",
  "estado": "demo_operativa",
  "arquitectura": "React + TypeScript + Tailwind + Bridge .NET MAUI"
}
\`\`\`

Si deseas convertir esto en un **código específico**, una **tabla comparativa** o un **artefacto interactivo** en el panel lateral, indícamelo o activa la herramienta correspondiente en el cuadro inferior.`,
  };
}
