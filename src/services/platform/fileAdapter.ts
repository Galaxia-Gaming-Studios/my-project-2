import type { Attachment } from '@/types';
import { createId } from '@/utils/id';
import { platformBridge } from './mauiBridge';

export interface IFileAdapter {
  processFiles(files: FileList | File[]): Promise<Attachment[]>;
  exportTextFile(filename: string, content: string, mimeType?: string): Promise<boolean>;
}

function classifyKind(file: File): Attachment['kind'] {
  if (file.type.startsWith('image/')) return 'image';
  if (/\.(ts|tsx|js|jsx|cs|py|html|css|sql|sh)$/i.test(file.name)) return 'code';
  if (/\.(json|csv|xml|yaml|yml)$/i.test(file.name)) return 'data';
  return 'document';
}

function readAsDataUrl(file: File): Promise<string | undefined> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : undefined);
    reader.onerror = () => resolve(undefined);
    reader.readAsDataURL(file);
  });
}

function readTextSnippet(file: File): Promise<string | undefined> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.slice(0, 400));
      } else {
        resolve(undefined);
      }
    };
    reader.onerror = () => resolve(undefined);
    reader.readAsText(file.slice(0, 2048));
  });
}

class HybridFileAdapter implements IFileAdapter {
  async processFiles(files: FileList | File[]): Promise<Attachment[]> {
    const list = Array.from(files);
    const attachments: Attachment[] = [];

    for (const file of list) {
      const kind = classifyKind(file);
      let previewUrl: string | undefined;
      let snippet: string | undefined;

      if (kind === 'image' && file.size <= 5 * 1024 * 1024) {
        previewUrl = await readAsDataUrl(file);
      } else if (kind === 'code' || kind === 'data' || file.type.startsWith('text/')) {
        snippet = await readTextSnippet(file);
      }

      attachments.push({
        id: createId('att'),
        name: file.name,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
        kind,
        previewUrl,
        snippet,
      });
    }

    return attachments;
  }

  async exportTextFile(
    filename: string,
    content: string,
    mimeType = 'text/plain;charset=utf-8'
  ): Promise<boolean> {
    if (platformBridge.getCapabilities().isMauiWebView) {
      const response = await platformBridge.sendCommand('FILE_EXPORT', {
        filename,
        content,
        mimeType,
      });
      if (response.ok && response.result === true) {
        return true;
      }
    }

    if (typeof document === 'undefined') return false;
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    return true;
  }
}

export const fileAdapter: IFileAdapter = new HybridFileAdapter();
