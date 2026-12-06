export type PlatformHost =
  | 'web'
  | 'maui-android'
  | 'maui-ios'
  | 'maui-windows'
  | 'maui-macos';

export type BridgeCommandType =
  | 'STORAGE_GET'
  | 'STORAGE_SET'
  | 'STORAGE_REMOVE'
  | 'CLIPBOARD_COPY'
  | 'FILE_PICK'
  | 'FILE_EXPORT'
  | 'THEME_CHANGED'
  | 'HAPTIC_FEEDBACK'
  | 'SHARE_CONTENT'
  | 'OPEN_EXTERNAL_URL'
  | 'READY';

export interface BridgeEnvelope<TPayload = unknown> {
  id: string;
  type: BridgeCommandType;
  payload?: TPayload;
  timestamp: number;
  source: 'ciel-web-ui';
}

export interface BridgeResponse<TResult = unknown> {
  id: string;
  ok: boolean;
  result?: TResult;
  error?: string;
}

export interface NativeHostEvent {
  type:
    | 'MAUI_BACK_PRESSED'
    | 'MAUI_THEME_SYNC'
    | 'MAUI_FILE_SELECTED'
    | 'MAUI_KEYBOARD_HEIGHT'
    | 'MAUI_DEEP_LINK';
  payload?: unknown;
}

export interface PlatformCapabilities {
  host: PlatformHost;
  isMauiWebView: boolean;
  supportsNativeFilePicker: boolean;
  supportsNativeClipboard: boolean;
  supportsHaptics: boolean;
  supportsShareSheet: boolean;
}

export interface IPlatformBridge {
  getCapabilities(): PlatformCapabilities;
  sendCommand<TPayload = unknown, TResult = unknown>(
    type: BridgeCommandType,
    payload?: TPayload
  ): Promise<BridgeResponse<TResult>>;
  subscribe(listener: (event: NativeHostEvent) => void): () => void;
  notifyReady(): void;
}
