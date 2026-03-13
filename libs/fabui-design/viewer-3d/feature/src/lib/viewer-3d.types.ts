export interface ViewerModelLike {
  modelId?: string;
  id?: string;
  root?: { children?: unknown[] };
  getObjectProperties?: (id: number | string) => Promise<unknown>;
  getProperties?: (id: number | string) => Promise<unknown>;
  getEntity?: (id: number) => Promise<unknown>;
  getObjectBounds?: (id: string | number) => Promise<unknown>;
}

export interface ViewerSettingsLike {
  continuousRendering?: boolean;
  darkModeMaterials?: boolean;
}

export interface ViewerCameraLike {
  fitToView?: (modelId?: string) => Promise<unknown> | unknown;
}

export interface ViewerInstanceLike {
  getModels?: () => ViewerModelLike[];
  invalidate?: () => void;
  clearSelection?: () => Promise<void>;
  unload?: (modelId: string, options?: { fitToView?: boolean }) => Promise<void>;
  fitToView?: () => Promise<unknown> | unknown;
  camera?: ViewerCameraLike;
  settings?: ViewerSettingsLike;
  getObjectProperties?: (id: string) => Promise<unknown>;
  getProperties?: (id: string) => Promise<unknown>;
  getObjectBounds?: (id: string) => Promise<unknown>;
}

export interface TcFabViewerElement extends HTMLElement {
  state?: string;
  showToolbar?: boolean;
  showContextualToolbar?: boolean;
  formattingSettings?: Record<string, unknown>;
  modelData?: ArrayBuffer;
  modelId?: string;
  viewer?: ViewerInstanceLike;
  _viewer?: ViewerInstanceLike;
  viewerInstance?: ViewerInstanceLike;
  getObjectProperties?: (modelId: string, entityId: number) => Promise<unknown>;
}

export interface ToolbarButtonClickDetail {
  buttonId?: string;
}

export interface ErrorLike {
  status?: number;
  message?: string;
}
