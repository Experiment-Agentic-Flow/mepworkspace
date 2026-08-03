/* eslint-disable @typescript-eslint/naming-convention */
/**
 * fab-3d-viewer-contract.ts
 * -----------------------------------------------------------------------------
 * Shared control contract between the federated fab-3d-viewer REMOTE and its
 * host applications (fabui, fs-web3d-viewer).
 *
 * DUPLICATED FILE (no published package yet). Keep this BYTE-IDENTICAL with the
 * host copy in the fabui repo:
 *   mepworkspace/libs/fabui/viewer-3d/data-access/src/lib/fab-3d-viewer-contract.ts
 *
 * It is a `.ts` (NOT a `.d.ts`) because it carries runtime constants
 * (FAB3D_EVENTS, FAB3D_AUTH_EVENTS, CONTRACT_VERSION). A `.d.ts` cannot emit values.
 *
 * RULES
 *   - Any change here is a change to BOTH repos. Update every copy together.
 *   - Bump CONTRACT_VERSION on EVERY change. The handshake is a STRICT EXACT
 *     MATCH: the host compares its CONTRACT_VERSION against the controller's
 *     `apiVersion` at bind time and MUST refuse to bind (fail initialization,
 *     surface an error state) on any mismatch. A semver-tiered policy may
 *     replace this once the contract has been stable for a while.
 *   - The boundary is intentionally engine-agnostic: NO `@technology/web3d` types
 *     leak across it. Hosts depend only on this file.
 * -----------------------------------------------------------------------------
 */

/** Semver of this contract. MAJOR = breaking, MINOR = additive, PATCH = docs/clarification. */
export const CONTRACT_VERSION = '2.0.0';

// ----------------------------- Identity types -------------------------------

/**
 * External IFC GlobalId of an element.
 * IMPORTANT: a GUID is unique only WITHIN a model - NOT across models. Therefore
 * every entity-level reference is scoped by `modelId` (see Fab3DEntityRef).
 */
export type Fab3DGuid = string;

/**
 * A host-known model identifier: the Trimble Connect file id used to load the
 * model. The remote internally maps this to its `<fileId>.trb` viewer model name;
 * hosts never see the internal name.
 */
export type Fab3DModelId = string;

/**
 * A model-scoped set of entities, referenced by GUID and/or engine entity id.
 * The ONLY way the host references entities in commands (host -> remote).
 *
 * GUIDs are the CANONICAL identity. `entityIds` exists so hosts can address
 * legacy records keyed by the engine's numeric entity ids (v2.0.0): web3d
 * assigns them deterministically for a given model file content, so ids minted
 * by one viewer instance resolve in another - but they SHIFT when a model file
 * is re-exported, which GUIDs survive. New host data should be GUID-keyed.
 */
export interface Fab3DEntityRef {
  modelId: Fab3DModelId;
  /** GUIDs within `modelId`. Unknown GUIDs are silently skipped by the remote. */
  guids?: Fab3DGuid[];
  /**
   * Engine entity ids within `modelId`. Passed to the engine as-is (no GUID
   * round-trip), so they also reach entities that carry no IFC GlobalId.
   * Unknown ids are harmless (best-effort, like unknown GUIDs).
   */
  entityIds?: number[];
}

/**
 * One entity carrying BOTH identities. Selection reports (remote -> host) use
 * this pairing so hosts can match either namespace and lazily migrate legacy
 * numeric-id records to GUIDs without ever fetching a global mapping.
 * Only GUID-identified entities are reported (entities without an IFC GlobalId
 * are selectable engine-side but never round-trip through events).
 */
export interface Fab3DEntityIdentity {
  /** Engine entity id (see Fab3DEntityRef.entityIds). */
  entityId: number;
  /** IFC GlobalId - the canonical identity. */
  guid: Fab3DGuid;
}

/** Selection payload: the current selection of one model, both ids per entity. */
export interface Fab3DSelectionRef {
  modelId: Fab3DModelId;
  entities: Fab3DEntityIdentity[];
}

/**
 * Project context supplied by the host once it has an auth token and knows which
 * project to open. Must be called before any model-loading methods.
 * Calling it again with different values switches project context.
 */
export interface Fab3DInitParams {
  /** Trimble Connect project id. */
  projectId: string;
  /** Trimble Connect account id. */
  accountId: string;
  /**
   * Trimble Connect region key (e.g. `'us'`, `'eu'`, `'ap'`).
   * Typed as `string` to keep this contract engine-agnostic.
   */
  region: string;
}

/** A single GUID-identified entity of a loaded model (see `getEntities`). */
export interface Fab3DEntityInfo {
  guid: Fab3DGuid;
  /** Engine entity id (see Fab3DEntityRef.entityIds). */
  entityId: number;
  /**
   * Engine property set, present only when requested via `includeProperties`.
   * `unknown` deliberately - the shape is engine-specific and NOT part of this
   * contract (same reasoning as `getProperties`).
   */
  properties?: unknown;
}

/** Material override applied to entities. */
export interface Fab3DMaterial {
  /** Hex color, e.g. '#RRGGBB'. Omit to leave color unchanged. */
  color?: string;
  /** Opacity 0..1. Omit to leave opacity unchanged. */
  opacity?: number;
}

/**
 * Host-driven display options (see `setDisplayOptions`).
 * Unit-system / measurement-formatting options are DELIBERATELY absent: the
 * remote renders no toolbar or measurement UI (decision D6), so nothing would
 * consume them. Add them only alongside a consumer.
 */
export interface Fab3DDisplayOptions {
  /** 'dark' switches engine materials to dark-background tuning. Omit to leave unchanged. */
  theme?: 'light' | 'dark';
  /** Canvas background color, e.g. '#F9FAFB'. Omit to leave unchanged. */
  backgroundColor?: string;
}

/** Per-model display/interaction configuration (see `setModelConfig`). */
export interface Fab3DModelConfig {
  /** Whole-model opacity 0..1 (same effect as `setModelOpacity`). Omit to leave unchanged. */
  opacity?: number;
  /**
   * When false, the model's entities are excluded from selection: they never
   * appear in `getSelection()` or `fab3d:selection-changed`, and engine
   * selections containing them are pruned. This is selection-level, NOT
   * picking-level - the engine may briefly highlight an entity before the
   * prune lands. Omit to leave unchanged; models default to selectable.
   */
  selectable?: boolean;
}

// --------------------------- Controller interface ---------------------------

/**
 * The imperative control surface the remote attaches to the custom-element
 * instance as `element.fab3dApi` once it has initialized (signalled by the
 * `fab3d:ready` event).
 *
 * Identity model (v2.0.0): the remote owns the per-model GUID <-> entity-id
 * mapping. Commands take Fab3DEntityRef[] (GUIDs canonical, engine entity ids
 * accepted for legacy records); selection reports return Fab3DSelectionRef[]
 * carrying BOTH ids per entity so hosts can converge on GUIDs over time.
 *
 * Best-effort semantics: refs whose `modelId` is not loaded, or whose ids do
 * not resolve within that model, are silently ignored (debug-logged), never thrown.
 */
export interface Fab3DViewerController {
  /**
   * Equals CONTRACT_VERSION of the remote's build. Hosts MUST verify an exact
   * match at bind time and refuse to bind on mismatch (strict handshake).
   */
  readonly apiVersion: string;
  /**
   * True while the controller is usable; false permanently after `dispose()`.
   * A disposed controller ignores commands - obtain a fresh one via the next
   * `fab3d:ready` event.
   */
  readonly isReady: boolean;

  // -- initialization --
  /**
   * Supply the project context required for data loading. Must be called before
   * `loadModel()` or point-cloud operations. Safe to call again: switching to a
   * different `projectId` unloads every model of the previous project (each
   * emitting `fab3d:model-unloaded`), clears pending load queues, and re-fetches
   * the project file listing.
   */
  initialize(params: Fab3DInitParams): void;
  /** Apply display options (theme / background). Idempotent; call any time after ready. */
  setDisplayOptions(options: Fab3DDisplayOptions): void;

  // -- selection (model-scoped entity refs) --
  /** Replace the entire selection with `refs`. */
  setSelection(refs: Fab3DEntityRef[]): void;
  /** Add `refs` to the current selection. */
  addToSelection(refs: Fab3DEntityRef[]): void;
  /** Clear the entire selection. */
  clearSelection(): void;
  /** Current selection, grouped by model, both ids per entity. */
  getSelection(): Fab3DSelectionRef[];

  // -- models (host-known modelId) --
  /**
   * Load a model by Trimble Connect file id. Resolves once the load is enqueued.
   * Failures at any stage - download, empty data, missing region, missing file,
   * or GUID indexing - are reported via `fab3d:model-error`, never thrown.
   */
  loadModel(modelId: Fab3DModelId, opts?: { fitToView?: boolean }): Promise<void>;
  /** Unload a previously loaded model. */
  unloadModel(modelId: Fab3DModelId): Promise<void>;
  /** Ids of currently loaded/visible models. */
  getLoadedModelIds(): Fab3DModelId[];
  /** Whether a given model is currently loaded/visible. */
  isModelVisible(modelId: Fab3DModelId): boolean;

  // -- color / material (model-scoped entity refs) --
  /** Apply a material override to the referenced entities. */
  colorize(refs: Fab3DEntityRef[], material: Fab3DMaterial): Promise<void>;
  /** Reset material overrides on the referenced entities. */
  resetColors(refs: Fab3DEntityRef[]): Promise<void>;
  /** Reset all material overrides across all loaded models. */
  resetAllColors(): Promise<void>;
  /** Set whole-model opacity (0..1). */
  setModelOpacity(modelId: Fab3DModelId, opacity: number): Promise<void>;
  /** Apply per-model configuration (opacity and/or selectability). */
  setModelConfig(modelId: Fab3DModelId, config: Fab3DModelConfig): Promise<void>;

  // -- visibility (model-scoped entity refs) --
  /** Show/hide the referenced entities. */
  setVisibility(refs: Fab3DEntityRef[], visible: boolean): Promise<void>;

  // -- camera --
  /**
   * Fit the camera to:
   *   - a whole model     -> pass a modelId string
   *   - a set of entities -> pass Fab3DEntityRef[]
   *   - everything loaded -> pass nothing
   * `opts.tightness` scales the fit padding (remote default 1.15; larger moves
   * the camera closer / pads less). Honored for model and entity targets;
   * ignored by the fit-everything form (the engine's no-target fit takes no
   * options).
   */
  fitToView(target?: Fab3DModelId | Fab3DEntityRef[], opts?: { tightness?: number }): Promise<void>;
  /** Fit the camera to the current selection. */
  fitToSelection(): Promise<void>;

  // -- properties --
  /**
   * Properties for a single entity. Returns `unknown` deliberately - the property
   * shape is engine-specific and intentionally NOT part of this contract, so hosts
   * stay decoupled from `@technology/web3d`. Resolves `undefined` if unresolved.
   */
  getProperties(modelId: Fab3DModelId, guid: Fab3DGuid): Promise<unknown>;

  /**
   * Enumerate the GUID-identified entities of a loaded (and indexed) model.
   * Resolves [] for unknown/unloaded models (best-effort, never throws).
   * `includeProperties` additionally resolves each entity's engine property
   * set - EXPENSIVE on large models (one engine query per entity, chunked);
   * omit it unless the caller needs properties. Entity bounds are deliberately
   * not exposed yet: no consumer exists (integration plan §8.2).
   */
  getEntities(modelId: Fab3DModelId, opts?: { includeProperties?: boolean }): Promise<Fab3DEntityInfo[]>;

  /** Detach internal listeners and release references. Called by the remote on teardown. */
  dispose(): void;
}

// ----------------------- Element events (remote -> host) --------------------
// Dispatched ON the <trb-fab-3d-viewer> element (scoped, not on `document`).

/** Names of CustomEvents the remote dispatches on the element. */
export const FAB3D_EVENTS = {
  ready: 'fab3d:ready',
  selectionChanged: 'fab3d:selection-changed',
  modelLoaded: 'fab3d:model-loaded',
  modelUnloaded: 'fab3d:model-unloaded',
  modelError: 'fab3d:model-error',
  /**
   * The controller has been disposed (remote teardown). `element.fab3dApi` is
   * cleared afterwards; hosts should drop their reference and treat the viewer
   * as not-ready until the next `fab3d:ready`.
   */
  disposed: 'fab3d:disposed',
} as const;

export type Fab3DEventName = (typeof FAB3D_EVENTS)[keyof typeof FAB3D_EVENTS];

export interface Fab3DReadyDetail {
  apiVersion: string;
}
export interface Fab3DSelectionChangedDetail {
  /** Full current selection, grouped by model, both ids per entity. */
  selection: Fab3DSelectionRef[];
}
export interface Fab3DModelLoadedDetail {
  modelId: Fab3DModelId;
}
export interface Fab3DModelUnloadedDetail {
  modelId: Fab3DModelId;
}
/** Covers every failure stage: download, empty data, missing region/file, indexing. */
export interface Fab3DModelErrorDetail {
  modelId: Fab3DModelId;
  error: string;
}

/** Maps each element event name to its `CustomEvent.detail` payload type. */
export interface Fab3DEventDetailMap {
  'fab3d:ready': Fab3DReadyDetail;
  'fab3d:selection-changed': Fab3DSelectionChangedDetail;
  'fab3d:model-loaded': Fab3DModelLoadedDetail;
  'fab3d:model-unloaded': Fab3DModelUnloadedDetail;
  'fab3d:model-error': Fab3DModelErrorDetail;
  'fab3d:disposed': undefined;
}

// NOTE (v2.0.0): the never-implemented FAB3D_AUTH_EVENTS surface was removed.
// Token refresh is handled via the element's `authToken` property: the host
// re-binds it on refresh and the remote reads it per request.

// --------------------------- Element typing helper --------------------------

/**
 * The <trb-fab-3d-viewer> DOM element with the controller and typed event listeners.
 * Host usage (e.g. fabui @ViewChild):
 *
 *   const el = this.viewerRef.nativeElement as Fab3DViewerElement;
 *   if (el.fab3dApi) bind(el.fab3dApi);
 *   else el.addEventListener('fab3d:ready', () => bind(el.fab3dApi!));
 */
export interface Fab3DViewerElement extends HTMLElement {
  /** Present once `fab3d:ready` has fired. Undefined before init and after teardown. */
  fab3dApi?: Fab3DViewerController;

  addEventListener<K extends Fab3DEventName>(
    type: K,
    listener: (this: Fab3DViewerElement, ev: CustomEvent<Fab3DEventDetailMap[K]>) => void,
    options?: boolean | AddEventListenerOptions
  ): void;
  addEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
  ): void;

  removeEventListener<K extends Fab3DEventName>(
    type: K,
    listener: (this: Fab3DViewerElement, ev: CustomEvent<Fab3DEventDetailMap[K]>) => void,
    options?: boolean | EventListenerOptions
  ): void;
  removeEventListener(
    type: string,
    listener: EventListenerOrEventListenerObject,
    options?: boolean | EventListenerOptions
  ): void;
}
