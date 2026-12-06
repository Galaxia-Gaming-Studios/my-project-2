import { platformBridge } from './mauiBridge';

export interface IStorageAdapter {
  getItem<T>(key: string, fallback: T): T;
  setItem<T>(key: string, value: T): void;
  removeItem(key: string): void;
  clearAll(keys: string[]): void;
}

class HybridStorageAdapter implements IStorageAdapter {
  private memoryFallback = new Map<string, string>();

  getItem<T>(key: string, fallback: T): T {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(key);
        if (raw !== null) {
          return JSON.parse(raw) as T;
        }
      }
      const mem = this.memoryFallback.get(key);
      return mem ? (JSON.parse(mem) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  setItem<T>(key: string, value: T): void {
    try {
      const serialized = JSON.stringify(value);
      this.memoryFallback.set(key, serialized);
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, serialized);
      }
      if (platformBridge.getCapabilities().isMauiWebView) {
        void platformBridge.sendCommand('STORAGE_SET', { key, value: serialized });
      }
    } catch {
      // Avoid crashing UI on storage quota errors
    }
  }

  removeItem(key: string): void {
    this.memoryFallback.delete(key);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
      }
      if (platformBridge.getCapabilities().isMauiWebView) {
        void platformBridge.sendCommand('STORAGE_REMOVE', { key });
      }
    } catch {
      // Ignore storage removal error
    }
  }

  clearAll(keys: string[]): void {
    keys.forEach((key) => this.removeItem(key));
  }
}

export const storageAdapter: IStorageAdapter = new HybridStorageAdapter();
