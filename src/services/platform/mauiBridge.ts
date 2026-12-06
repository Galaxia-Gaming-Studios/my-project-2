import type {
  BridgeCommandType,
  BridgeEnvelope,
  BridgeResponse,
  IPlatformBridge,
  NativeHostEvent,
  PlatformCapabilities,
  PlatformHost,
} from '@/types';
import { createId } from '@/utils/id';

interface MauiGlobalWindow extends Window {
  chrome?: {
    webview?: {
      postMessage: (message: unknown) => void;
      addEventListener?: (type: string, listener: (event: MessageEvent) => void) => void;
    };
  };
  webkit?: {
    messageHandlers?: {
      cielBridge?: {
        postMessage: (message: unknown) => void;
      };
    };
  };
  CielMauiBridge?: {
    postMessage: (jsonMessage: string) => void;
  };
  HybridWebView?: {
    SendInvokeMessageToDotNet?: (methodName: string, argsJson: string) => void;
  };
  __cielBridgeResolve?: (response: BridgeResponse) => void;
  __cielNativeEvent?: (event: NativeHostEvent) => void;
}

type PendingRequest = {
  resolve: (value: BridgeResponse<never>) => void;
  timeoutId: ReturnType<typeof setTimeout>;
};

class MauiPlatformBridge implements IPlatformBridge {
  private listeners = new Set<(event: NativeHostEvent) => void>();
  private pending = new Map<string, PendingRequest>();
  private capabilities: PlatformCapabilities;

  constructor() {
    this.capabilities = this.detectCapabilities();
    this.bindGlobalReceivers();
  }

  private get win(): MauiGlobalWindow | undefined {
    return typeof window !== 'undefined' ? (window as MauiGlobalWindow) : undefined;
  }

  private detectCapabilities(): PlatformCapabilities {
    const win = this.win;
    if (!win) {
      return {
        host: 'web',
        isMauiWebView: false,
        supportsNativeFilePicker: false,
        supportsNativeClipboard: false,
        supportsHaptics: false,
        supportsShareSheet: false,
      };
    }

    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    let host: PlatformHost = 'web';
    let isMauiWebView = false;

    if (win.CielMauiBridge || /CielMauiAndroid/i.test(ua)) {
      host = 'maui-android';
      isMauiWebView = true;
    } else if (win.webkit?.messageHandlers?.cielBridge) {
      host = /Macintosh/i.test(ua) ? 'maui-macos' : 'maui-ios';
      isMauiWebView = true;
    } else if (win.chrome?.webview || win.HybridWebView) {
      host = 'maui-windows';
      isMauiWebView = Boolean(win.HybridWebView || /CielMaui/i.test(ua));
    }

    return {
      host,
      isMauiWebView,
      supportsNativeFilePicker: isMauiWebView,
      supportsNativeClipboard:
        isMauiWebView || (typeof navigator !== 'undefined' && Boolean(navigator.clipboard)),
      supportsHaptics: isMauiWebView,
      supportsShareSheet:
        isMauiWebView || (typeof navigator !== 'undefined' && typeof navigator.share === 'function'),
    };
  }

  private bindGlobalReceivers(): void {
    const win = this.win;
    if (!win) return;

    win.__cielBridgeResolve = (response: BridgeResponse) => {
      const pending = this.pending.get(response.id);
      if (pending) {
        clearTimeout(pending.timeoutId);
        this.pending.delete(response.id);
        pending.resolve(response as BridgeResponse<never>);
      }
    };

    win.__cielNativeEvent = (event: NativeHostEvent) => {
      this.listeners.forEach((listener) => {
        try {
          listener(event);
        } catch {
          // Isolate listener errors from native bridge dispatch
        }
      });
    };
  }

  getCapabilities(): PlatformCapabilities {
    return { ...this.capabilities };
  }

  async sendCommand<TPayload = unknown, TResult = unknown>(
    type: BridgeCommandType,
    payload?: TPayload
  ): Promise<BridgeResponse<TResult>> {
    const envelope: BridgeEnvelope<TPayload> = {
      id: createId('bridge'),
      type,
      payload,
      timestamp: Date.now(),
      source: 'ciel-web-ui',
    };

    const win = this.win;
    if (!win || !this.capabilities.isMauiWebView) {
      return {
        id: envelope.id,
        ok: true,
        result: undefined,
      };
    }

    return new Promise<BridgeResponse<TResult>>((resolve) => {
      const timeoutId = setTimeout(() => {
        this.pending.delete(envelope.id);
        resolve({
          id: envelope.id,
          ok: false,
          error: 'Native host bridge timeout',
        });
      }, 2500);

      this.pending.set(envelope.id, {
        resolve: resolve as (value: BridgeResponse<never>) => void,
        timeoutId,
      });

      try {
        const serialized = JSON.stringify(envelope);
        if (win.HybridWebView?.SendInvokeMessageToDotNet) {
          win.HybridWebView.SendInvokeMessageToDotNet('HandleBridgeCommand', serialized);
        } else if (win.CielMauiBridge?.postMessage) {
          win.CielMauiBridge.postMessage(serialized);
        } else if (win.webkit?.messageHandlers?.cielBridge) {
          win.webkit.messageHandlers.cielBridge.postMessage(envelope);
        } else if (win.chrome?.webview) {
          win.chrome.webview.postMessage(envelope);
        } else {
          clearTimeout(timeoutId);
          this.pending.delete(envelope.id);
          resolve({ id: envelope.id, ok: true });
        }
      } catch (err) {
        clearTimeout(timeoutId);
        this.pending.delete(envelope.id);
        resolve({
          id: envelope.id,
          ok: false,
          error: err instanceof Error ? err.message : 'Bridge dispatch failed',
        });
      }
    });
  }

  subscribe(listener: (event: NativeHostEvent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  notifyReady(): void {
    void this.sendCommand('READY', {
      host: this.capabilities.host,
      version: '1.0.0',
    });
  }
}

export const platformBridge: IPlatformBridge = new MauiPlatformBridge();
