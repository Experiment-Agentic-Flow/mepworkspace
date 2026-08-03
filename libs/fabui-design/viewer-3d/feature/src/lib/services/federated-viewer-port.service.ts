import { inject, Injectable } from '@angular/core';
import { map, Observable, Subject } from 'rxjs';
import {
  BillOfMaterialsFacade,
  BillOfMaterialsService,
  Fab3DDisplayOptions,
  Fab3DEntityRef,
  Fab3DInitParams,
  Fab3DMaterial,
  Fab3DModelConfig,
  Fab3DModelId,
  Fab3DSelectionRef,
} from '@hcworkspace/fabui/bill-of-materials/data-access';

/**
 * Model-name suffix used when minting composite ids, matching the tarball
 * viewer's internal `<fileId>.trb` model naming so federated composite ids are
 * shape-compatible with the ids already flowing through the app
 * (`parseElementId` splits on the LAST '-'; IFC GUIDs contain no '-').
 */
const MODEL_SUFFIX = '.trb';

/**
 * ViewerPort adapter (integration plan §8.2): exposes the operations
 * fabui-design's viewer integration performs, backed by the shared
 * module-federation viewer stack (`Viewer3DFacade` commands/state +
 * `Viewer3DService` queries) instead of the tarball element's internals.
 *
 * The port speaks the app's COMPOSITE entity ids on the outside
 * (`<fileId>.trb-<guid>`) and the contract's model-scoped entity refs on the
 * inside. GUIDs are the canonical identity; selection reports also carry the
 * engine entityId per entity (contract v2 dual-id model, plan §8.3).
 *
 * Commands issued while `ready$` is false are dropped by the underlying
 * service; gate on `ready$` (or the facade's state streams) before commanding.
 */
@Injectable({ providedIn: 'root' })
export class FederatedViewerPortService {
  private readonly facade = inject(BillOfMaterialsFacade);
  private readonly viewerService = inject(BillOfMaterialsService);

  /** Composite entity ids per loaded model, built lazily from `getEntities`. */
  private readonly entityIdCache = new Map<Fab3DModelId, string[]>();

  /**
   * Legacy numeric composite (`<fileId>.trb-<entityId>`) -> GUID composite,
   * learned from the {entityId, guid} pairs the viewer reports on every
   * selection (contract v2). Backs the lazy §8.3 record re-key: any entity the
   * user touches teaches the host its GUID without a global mapping fetch.
   * Engine entity ids are deterministic per model file content, so aliases stay
   * valid across unload/reload of the same file and are kept for the session.
   */
  private readonly legacyAliasMap = new Map<string, string>();
  /** Reverse lookup (GUID composite -> runtime entityId) used as a fallback ref path. */
  private readonly guidToEntityIdMap = new Map<string, number>();

  /**
   * Aliases learned for the FIRST time by the latest selection report (already
   * deduped against legacyAliasMap). Consumers use this to lazily re-key
   * numeric-era records the moment their entities are touched (§8.3).
   */
  private readonly newAliasesSubject = new Subject<ReadonlyArray<{ from: string; to: string }>>();
  readonly newAliases$ = this.newAliasesSubject.asObservable();

  readonly ready$ = this.facade.ready$;
  readonly loadedModelIds$ = this.facade.loadedModelIds$;
  readonly lastError$ = this.facade.lastError$;
  readonly incompatible$ = this.facade.incompatible$;
  /** Current viewer selection as app-side composite ids. */
  readonly selection$: Observable<string[]> = this.facade.selection$.pipe(map((refs) => this.refsToCompositeIds(refs)));

  constructor() {
    // Entity caches are only valid while their model stays loaded. Root-scoped
    // service: the subscriptions intentionally live for the app lifetime.
    this.facade.loadedModelIds$.subscribe((ids) => {
      const loaded = new Set(ids);
      for (const modelId of [...this.entityIdCache.keys()]) {
        if (!loaded.has(modelId)) {
          this.entityIdCache.delete(modelId);
        }
      }
    });
    // A not-ready viewer (disposed / detached / re-mounted) starts from a clean
    // remote state - the next load must re-initialize the project context.
    this.facade.ready$.subscribe((ready) => {
      if (!ready) {
        this.initializedProjectId = undefined;
      }
    });
    // Learn legacy-id aliases from every selection report (see legacyAliasMap),
    // surfacing first-time pairs on newAliases$ for lazy record re-keying.
    this.facade.selection$.subscribe((refs) => {
      const learned: { from: string; to: string }[] = [];
      for (const ref of refs) {
        for (const entity of ref.entities) {
          const from = this.toCompositeId(ref.modelId, String(entity.entityId));
          if (this.legacyAliasMap.has(from)) continue;
          const to = this.toCompositeId(ref.modelId, entity.guid);
          this.legacyAliasMap.set(from, to);
          this.guidToEntityIdMap.set(to, entity.entityId);
          learned.push({ from, to });
        }
      }
      if (learned.length > 0) {
        this.newAliasesSubject.next(learned);
      }
    });
  }

  // -------------------------------------------------------------------------
  // Identity translation (composite id <-> contract GUID ref)
  // -------------------------------------------------------------------------

  toCompositeId(modelId: Fab3DModelId, guid: string): string {
    return `${modelId}${MODEL_SUFFIX}-${guid}`;
  }

  /**
   * Parse a composite id minted by this port. Returns undefined for ids that
   * do not match the `<fileId>.trb-<guid>` shape (best-effort, like the
   * contract itself). File ids may contain '-'; GUIDs never do, so splitting
   * on the LAST '-' is unambiguous.
   */
  parseCompositeId(compositeId: string): { modelId: Fab3DModelId; guid: string } | undefined {
    const sep = compositeId.lastIndexOf('-');
    if (sep <= 0) return undefined;
    const prefix = compositeId.slice(0, sep);
    const guid = compositeId.slice(sep + 1);
    if (!guid || !prefix.endsWith(MODEL_SUFFIX)) return undefined;
    const modelId = prefix.slice(0, -MODEL_SUFFIX.length);
    return modelId ? { modelId, guid } : undefined;
  }

  /**
   * Group composite ids into model-scoped entity refs; malformed ids are
   * skipped. An all-digit token is a LEGACY numeric composite (tarball-era
   * engine entity id, e.g. `m1.trb-379`) and is routed to the ref's
   * `entityIds` - the remote resolves those directly (contract v2), which is
   * what lets pre-migration records reach the federated viewer. IFC GUIDs are
   * 22-char base64, so the all-digit test cannot misfire on a real GUID.
   *
   * For GUID composites, prefer the numeric runtime id when we have learned
   * it (via getLegacyAliases/selection reports). This avoids sending both
   * identities for the same entity in one ref, which can duplicate engine
   * operations in some command paths.
   */
  toRefs(compositeIds: readonly string[]): Fab3DEntityRef[] {
    const byModel = new Map<Fab3DModelId, { guids: string[]; entityIds: number[] }>();
    for (const compositeId of compositeIds) {
      const parsed = this.parseCompositeId(compositeId);
      if (!parsed) continue;
      const entry = byModel.get(parsed.modelId) ?? { guids: [], entityIds: [] };
      if (/^\d+$/.test(parsed.guid)) {
        entry.entityIds.push(Number(parsed.guid));
      } else {
        const runtimeId = this.guidToEntityIdMap.get(compositeId);
        if (runtimeId !== undefined) {
          entry.entityIds.push(runtimeId);
        } else {
          entry.guids.push(parsed.guid);
        }
      }
      byModel.set(parsed.modelId, entry);
    }
    return [...byModel.entries()].map(([modelId, { guids, entityIds }]) => ({
      modelId,
      ...(guids.length > 0 ? { guids } : {}),
      ...(entityIds.length > 0 ? { entityIds } : {}),
    }));
  }

  /**
   * GUID composite for a legacy numeric composite, if the entity has appeared
   * in a selection report this session (see legacyAliasMap); undefined
   * otherwise. Consumers use this to lazily re-key numeric-era records
   * (assemblies / work packages) to canonical GUID composites (§8.3).
   */
  resolveLegacyId(legacyCompositeId: string): string | undefined {
    return this.legacyAliasMap.get(legacyCompositeId);
  }

  /**
   * The COMPLETE numeric-composite -> GUID-composite alias set of a loaded
   * model, from one `getEntities` call (§8.3 eager migration). Called after a
   * model load so seed/persisted records re-key wholesale instead of waiting
   * for their entities to be clicked. Also seeds legacyAliasMap, so the lazy
   * selection-report path stops re-announcing these pairs. Resolves [] while
   * the model is not indexed yet (best-effort; the lazy path remains as
   * fallback).
   */
  async getLegacyAliases(modelId: Fab3DModelId): Promise<{ from: string; to: string }[]> {
    const entities = await this.viewerService.getEntities(modelId);
    const aliases = entities.map((entity) => ({
      from: this.toCompositeId(modelId, String(entity.entityId)),
      to: this.toCompositeId(modelId, entity.guid),
    }));
    for (const { from, to } of aliases) {
      this.legacyAliasMap.set(from, to);
      const parsed = this.parseCompositeId(from);
      if (parsed && /^\d+$/.test(parsed.guid)) {
        this.guidToEntityIdMap.set(to, Number(parsed.guid));
      }
    }
    return aliases;
  }

  /** Selection reports -> app-side composite ids (GUID composites). */
  refsToCompositeIds(refs: readonly Fab3DSelectionRef[]): string[] {
    return refs.flatMap((ref) => ref.entities.map((entity) => this.toCompositeId(ref.modelId, entity.guid)));
  }

  // -------------------------------------------------------------------------
  // Project context
  // -------------------------------------------------------------------------

  /** projectId supplied by the last ensureInitialized() call. */
  private initializedProjectId: string | undefined;

  /**
   * Force the next `ensureInitialized()` to re-send `initialize` regardless
   * of the projectId. Called by `Viewer3dComponent.ngOnInit` so that a fresh
   * viewer instance (after route transition) always receives project context —
   * NgRx may batch intermediate `ready$ = false` emissions, preventing the
   * constructor subscription from clearing `initializedProjectId` in time.
   */
  resetProjectContext(): void {
    this.initializedProjectId = undefined;
  }

  /**
   * Initialize the viewer's project context if it is not already on this
   * project. Idempotent per projectId: the contract's initialize() clears the
   * remote's pending-load queues, so calling it before EVERY load would cancel
   * still-queued loads - only project CHANGES may re-initialize.
   */
  ensureInitialized(params: Fab3DInitParams): void {
    if (this.initializedProjectId === params.projectId) return;
    this.initializedProjectId = params.projectId;
    this.viewerService.initialize(params);
  }

  // -------------------------------------------------------------------------
  // Models
  // -------------------------------------------------------------------------

  loadModel(modelId: Fab3DModelId, opts?: { fitToView?: boolean }): void {
    this.facade.loadModel(modelId, opts);
  }

  unloadModel(modelId: Fab3DModelId): void {
    this.facade.unloadModel(modelId);
  }

  // -------------------------------------------------------------------------
  // Entities & properties
  // -------------------------------------------------------------------------

  /**
   * Composite ids of every GUID-identified entity in a loaded model. Cached per
   * model until the model unloads; an empty result is NOT cached (it usually
   * means the model has not finished indexing yet).
   */
  async getEntityIds(modelId: Fab3DModelId): Promise<string[]> {
    const cached = this.entityIdCache.get(modelId);
    if (cached) return cached;
    const entities = await this.viewerService.getEntities(modelId);
    const compositeIds = entities.map((entity) => this.toCompositeId(modelId, entity.guid));
    if (compositeIds.length > 0) {
      this.entityIdCache.set(modelId, compositeIds);
    }
    return compositeIds;
  }

  /** Engine property set for one entity; undefined for malformed ids. */
  getProperties(compositeId: string): Promise<unknown> | undefined {
    const parsed = this.parseCompositeId(compositeId);
    if (!parsed) return undefined;
    return this.viewerService.getProperties(parsed.modelId, parsed.guid);
  }

  // -------------------------------------------------------------------------
  // Selection
  // -------------------------------------------------------------------------

  setSelection(compositeIds: readonly string[]): void {
    this.facade.setSelection(this.toRefs(compositeIds));
  }

  addToSelection(compositeIds: readonly string[]): void {
    this.facade.addToSelection(this.toRefs(compositeIds));
  }

  clearSelection(): void {
    this.facade.clearSelection();
  }

  // -------------------------------------------------------------------------
  // Appearance & visibility
  // -------------------------------------------------------------------------

  colorize(compositeIds: readonly string[], material: Fab3DMaterial): void {
    this.facade.colorize(this.toRefs(compositeIds), material);
  }

  resetColors(compositeIds: readonly string[]): void {
    this.facade.resetColors(this.toRefs(compositeIds));
  }

  resetAllColors(): void {
    this.facade.resetAllColors();
  }

  setVisibility(compositeIds: readonly string[], visible: boolean): void {
    this.facade.setVisibility(this.toRefs(compositeIds), visible);
  }

  setModelOpacity(modelId: Fab3DModelId, opacity: number): void {
    this.facade.setModelOpacity(modelId, opacity);
  }

  /** Per-model opacity and/or selectability (see the contract's Fab3DModelConfig). */
  setModelConfig(modelId: Fab3DModelId, config: Fab3DModelConfig): void {
    this.facade.setModelConfig(modelId, config);
  }

  /** Viewer theme / background (see the contract's Fab3DDisplayOptions). */
  setDisplayOptions(options: Fab3DDisplayOptions): void {
    this.facade.setDisplayOptions(options);
  }

  // -------------------------------------------------------------------------
  // Camera
  // -------------------------------------------------------------------------

  /**
   * Fit the camera to a whole model (pass a model file id), a set of entities
   * (pass composite ids), or everything loaded (pass nothing).
   * `opts.tightness` scales the fit padding (remote default 1.15; larger =
   * closer); ignored by the fit-everything form.
   */
  fitToView(target?: Fab3DModelId | readonly string[], opts?: { tightness?: number }): void {
    if (typeof target === 'string') {
      this.facade.fitToView(target, opts);
      return;
    }
    if (target && target.length > 0) {
      this.facade.fitToView(this.toRefs(target), opts);
      return;
    }
    this.facade.fitToView();
  }

  fitToSelection(): void {
    this.facade.fitToSelection();
  }
}
