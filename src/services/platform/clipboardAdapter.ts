import { platformBridge } from './mauiBridge';

export interface IClipboardAdapter {
  copyText(text: string): Promise<boolean>;
}

class HybridClipboardAdapter implements IClipboardAdapter {
  async copyText(text: string): Promise<boolean> {
    if (platformBridge.getCapabilities().isMauiWebView) {
      const res = await platformBridge.sendCommand<{ text: string }, boolean>(
        'CLIPBOARD_COPY',
        { text }
      );
      if (res.ok && res.result === true) {
        return true;
      }
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // Fallback below
    }

    try {
      if (typeof document !== 'undefined') {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        return ok;
      }
    } catch {
      return false;
    }
    return false;
  }
}

export const clipboardAdapter: IClipboardAdapter = new HybridClipboardAdapter();
