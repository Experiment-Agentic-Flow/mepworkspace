export interface ViewerModelLike {
  modelId?: string;
  id?: string;
  root?: { children?: unknown[] };
  getObjectProperties?: (id: number | string) => Promise<unknown>;
  getProperties?: (id: number | string) => Promise<unknown>;
  getEntity?: (id: number) => Promise<unknown>;
  getObjectBounds?: (id: string | number) => Promise<unknown>;
  /** `entityIds` may be `null` for whole-model opacity (fab-3d-viewer / web3d). */
  setCustomMaterial?: (
    entityIds: number[] | null,
    material: { opacity?: number; color?: unknown }
  ) => Promise<void> | void;
  setTransparency?: (opacity: number) => void;
  resetCustomMaterials?: (entityIds?: number[] | null) => Promise<void> | void;
}

export interface ViewerSettingsLike {
  continuousRendering?: boolean;
  darkModeMaterials?: boolean;
}

/** Minimal camera surface for 3D→screen projection (matches web3d viewer). */
export interface ViewerCameraLike {
  fitToView?: (modelId?: string) => Promise<unknown> | unknown;
  /** Column-major 4×4 projection matrix */
  projectionMatrix?: { elements: Float32Array | number[] };
  /** World matrix of the camera */
  matrixWorld?: { elements: Float32Array | number[] };
  /** Inverse world matrix (view matrix) */
  matrixWorldInverse?: { elements: Float32Array | number[] };
}

/** Untyped plugin bag on the web3d viewer (ThreejsPlugin, etc.). */
export type ViewerPluginsLike = Record<string, unknown> & {
  get?: (ctor: unknown) => unknown;
};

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
  /** Plugin registry (ThreejsPlugin under name `threejs`). */
  plugins?: ViewerPluginsLike;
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
