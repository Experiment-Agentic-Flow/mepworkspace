import { Injectable, inject, isDevMode } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, filter, firstValueFrom } from 'rxjs';
import { BillOfMaterialsActions } from './+state/bill-of-materials.actions';
import {
  CONTRACT_VERSION,
  FAB3D_EVENTS,
  Fab3DDisplayOptions,
  Fab3DEntityInfo,
  Fab3DEntityRef,
  Fab3DGuid,
  Fab3DInitParams,
  Fab3DMaterial,
  Fab3DModelConfig,
  Fab3DModelErrorDetail,
  Fab3DModelId,
  Fab3DModelLoadedDetail,
  Fab3DModelUnloadedDetail,
  Fab3DSelectionChangedDetail,
  Fab3DViewerController,
  Fab3DViewerElement,
} from './fab-3d-viewer-contract';

/**
 * Runtime bridge between fabui and the federated fab-3d-viewer remote.
 *
 * Responsibilities:
 *  - acquire the remote's imperative controller from `element.fab3dApi`
 *    (awaiting the `fab3d:ready` event),
 *  - forward the remote's element events into NgRx as NOTIFICATION actions,
 *  - expose COMMAND pass-throughs (called by the effects) onto the controller.
 *
 * Entity identity follows the contract's dual-id model (v2): commands carry
 * model-scoped refs of GUIDs (canonical) and/or engine entityIds (legacy
 * records); selection notifications report both ids per entity.
 * Commands are best-effort no-ops until the controller is ready.
 */
@Injectable({ providedIn: 'root' })
export class BillOfMaterialsService {
  private readonly store = inject(Store);

  private controller?: Fab3DViewerController;
  private element?: Fab3DViewerElement;
  private visibilityQueue: Array<{ controller: Fab3DViewerController; refs: Fab3DEntityRef[]; visible: boolean }> = [];
  private visibilityInFlight = false;
  /**
   * Current controller, or undefined between mounts. A BehaviorSubject (not a
   * ReplaySubject) so detach() can clear it — otherwise a re-mounted host would
   * replay the previous mount's disposed controller from whenReady().
   */
  private readonly ready$ = new BehaviorSubject<Fab3DViewerController | undefined>(undefined);
  private readonly listeners: Array<[string, EventListener]> = [];

  /** Bind to the rendered <trb-fab-3d-viewer> element. Idempotent per element. */
  attach(element: Fab3DViewerElement): void {
    if (this.element === element) return;
    this.detach();
    this.element = element;

    const bind = (): void => {
      const controller = element.fab3dApi;
      if (!controller) return;
      // Strict handshake (contract v2): any version mismatch fails initialization.
      // The controller is NOT bound, ready$ never emits, and the mismatch is
      // surfaced as a Viewer Incompatible notification.
      if (controller.apiVersion !== CONTRACT_VERSION) {
        console.error(
          `[Viewer3D] contract version mismatch - host ${CONTRACT_VERSION}, remote ${controller.apiVersion}; refusing to bind`
        );
        this.store.dispatch(
          BillOfMaterialsActions.viewerIncompatible({
            hostVersion: CONTRACT_VERSION,
            remoteVersion: controller.apiVersion,
          })
        );
        return;
      }
      this.controller = controller;
      this.logEvent('ready', { apiVersion: controller.apiVersion });
      this.ready$.next(controller);
      this.store.dispatch(BillOfMaterialsActions.viewerReady({ apiVersion: controller.apiVersion }));
    };

    // ALWAYS listen for `fab3d:ready`: the remote can replace its controller on the
    // same element (any internal re-initialization) and signals it with a new ready
    // event. bind() is safe to re-run — it re-emits ready$ and re-dispatches
    // viewerReady for the replacement controller.
    this.addListener(FAB3D_EVENTS.ready, bind);
    // The controller may already be attached if `fab3d:ready` fired before attach().
    if (element.fab3dApi) {
      bind();
    }

    this.addListener(FAB3D_EVENTS.selectionChanged, (event) => {
      const { selection } = (event as CustomEvent<Fab3DSelectionChangedDetail>).detail;
      this.logEvent('selection-changed', {
        guids: selection.flatMap((ref) => ref.entities.map((entity) => entity.guid)),
        selection,
      });
      this.store.dispatch(BillOfMaterialsActions.viewerSelectionChanged({ refs: selection }));
    });
    this.addListener(FAB3D_EVENTS.modelLoaded, (event) => {
      const { modelId } = (event as CustomEvent<Fab3DModelLoadedDetail>).detail;
      this.logEvent('model-loaded', { modelId });
      this.store.dispatch(BillOfMaterialsActions.modelLoaded({ modelId }));
    });
    this.addListener(FAB3D_EVENTS.modelError, (event) => {
      const { modelId, error } = (event as CustomEvent<Fab3DModelErrorDetail>).detail;
      this.logEvent('model-error', { modelId, error });
      this.store.dispatch(BillOfMaterialsActions.modelError({ modelId, error }));
    });
    this.addListener(FAB3D_EVENTS.modelUnloaded, (event) => {
      const { modelId } = (event as CustomEvent<Fab3DModelUnloadedDetail>).detail;
      this.logEvent('model-unloaded', { modelId });
      this.store.dispatch(BillOfMaterialsActions.modelUnloaded({ modelId }));
    });
    this.addListener(FAB3D_EVENTS.disposed, () => {
      // The remote tore down its controller; drop it and go not-ready until the
      // next fab3d:ready (the ready listener stays registered on the element).
      this.logEvent('disposed');
      this.resetVisibilityQueue();
      this.controller = undefined;
      this.ready$.next(undefined);
      this.store.dispatch(BillOfMaterialsActions.viewerDisposed());
    });
  }

  /** Remove all listeners, drop the controller reference, and reset viewer state. */
  detach(): void {
    const el = this.element;
    if (el) {
      for (const [type, listener] of this.listeners) {
        el.removeEventListener(type, listener);
      }
    }
    this.listeners.length = 0;
    this.element = undefined;
    this.resetVisibilityQueue();
    this.controller = undefined;
    this.ready$.next(undefined);
    if (el) {
      // Only a real detach (was attached) resets state - detach() is also called
      // as a safety no-op before the first attach.
      this.store.dispatch(BillOfMaterialsActions.viewerDetached());
    }
  }

  /** Resolves with the controller once the current remote instance signals ready. */
  whenReady(): Promise<Fab3DViewerController> {
    return firstValueFrom(
      this.ready$.pipe(filter((controller): controller is Fab3DViewerController => controller !== undefined))
    );
  }

  // -- command pass-throughs --

  /**
   * Send a command to the bound controller.
   *
   * Commands issued while no controller is bound - before the remote signals
   * ready, or after detach() / fab3d:disposed - are DROPPED by design (logged in
   * dev builds); consumers must gate command dispatches on BillOfMaterialsFacade.ready$.
   *
   * Failures are logged, never thrown: the contract's best-effort semantics
   * already swallow unknown refs, so a rejection here is an engine-level problem
   * worth a console warning but not a host crash.
   */
  private send(name: string, args: unknown[], invoke: (controller: Fab3DViewerController) => unknown): void {
    this.logCmd(name, ...args);
    const controller = this.controller;
    if (!controller) return;
    try {
      void Promise.resolve(invoke(controller)).catch((error: unknown) => {
        console.warn(`[Viewer3D] command ${name} failed`, error);
      });
    } catch (error) {
      console.warn(`[Viewer3D] command ${name} failed`, error);
    }
  }

  initialize(params: Fab3DInitParams): void {
    this.send('initialize', [params], (c) => c.initialize(params));
  }
  setDisplayOptions(options: Fab3DDisplayOptions): void {
    this.send('setDisplayOptions', [options], (c) => c.setDisplayOptions(options));
  }
  setSelection(refs: Fab3DEntityRef[]): void {
    this.send('setSelection', [refs], (c) => c.setSelection(refs));
  }
  addToSelection(refs: Fab3DEntityRef[]): void {
    this.send('addToSelection', [refs], (c) => c.addToSelection(refs));
  }
  clearSelection(): void {
    this.send('clearSelection', [], (c) => c.clearSelection());
  }
  colorize(refs: Fab3DEntityRef[], material: Fab3DMaterial): void {
    this.send('colorize', [refs, material], (c) => c.colorize(refs, material));
  }
  resetColors(refs: Fab3DEntityRef[]): void {
    this.send('resetColors', [refs], (c) => c.resetColors(refs));
  }
  resetAllColors(): void {
    this.send('resetAllColors', [], (c) => c.resetAllColors());
  }
  setVisibility(refs: Fab3DEntityRef[], visible: boolean): void {
    this.logCmd('setVisibility', refs, visible);
    const controller = this.controller;
    if (!controller) return;

    this.visibilityQueue.push({ controller, refs, visible });
    if (!this.visibilityInFlight) {
      this.visibilityInFlight = true;
      void this.flushVisibilityQueue();
    }
  }
  setModelOpacity(modelId: Fab3DModelId, opacity: number): void {
    this.send('setModelOpacity', [modelId, opacity], (c) => c.setModelOpacity(modelId, opacity));
  }
  setModelConfig(modelId: Fab3DModelId, config: Fab3DModelConfig): void {
    this.send('setModelConfig', [modelId, config], (c) => c.setModelConfig(modelId, config));
  }
  loadModel(modelId: Fab3DModelId, opts?: { fitToView?: boolean }): void {
    this.send('loadModel', [modelId, opts], (c) => c.loadModel(modelId, opts));
  }
  unloadModel(modelId: Fab3DModelId): void {
    this.send('unloadModel', [modelId], (c) => c.unloadModel(modelId));
  }
  fitToView(target?: Fab3DModelId | Fab3DEntityRef[], opts?: { tightness?: number }): void {
    this.send('fitToView', [target, opts], (c) => c.fitToView(target, opts));
  }
  fitToSelection(): void {
    this.send('fitToSelection', [], (c) => c.fitToSelection());
  }
  getProperties(modelId: Fab3DModelId, guid: Fab3DGuid): Promise<unknown> | undefined {
    this.logCmd('getProperties', modelId, guid);
    return this.controller?.getProperties(modelId, guid);
  }
  /** Resolves [] while no controller is bound (matches the contract's best-effort semantics). */
  getEntities(modelId: Fab3DModelId, opts?: { includeProperties?: boolean }): Promise<Fab3DEntityInfo[]> {
    this.logCmd('getEntities', modelId, opts);
    return this.controller?.getEntities(modelId, opts) ?? Promise.resolve([]);
  }

  // -- dev instrumentation (silent in production builds) --
  private logCmd(name: string, ...args: unknown[]): void {
    if (isDevMode()) console.log(`[fab3d] cmd ${name} ->`, ...args);
  }

  private logEvent(name: string, detail?: unknown): void {
    if (isDevMode()) console.log(`[fab3d] event ${name} received`, detail);
  }

  private addListener(type: string, listener: EventListener): void {
    // Use the standard DOM signature (cast away the contract's typed overloads).
    (this.element as HTMLElement | undefined)?.addEventListener(type, listener);
    this.listeners.push([type, listener]);
  }

  private async flushVisibilityQueue(): Promise<void> {
    try {
      while (this.visibilityQueue.length > 0) {
        const next = this.visibilityQueue.shift();
        if (!next) break;

        // If the viewer remounted/replaced controllers, skip stale work.
        if (next.controller !== this.controller) continue;

        try {
          await next.controller.setVisibility(next.refs, next.visible);
        } catch (error) {
          console.warn('[Viewer3D] command setVisibility failed', error);
        }
      }
    } finally {
      this.visibilityInFlight = false;
      if (this.visibilityQueue.length > 0 && this.controller) {
        this.visibilityInFlight = true;
        void this.flushVisibilityQueue();
      }
    }
  }

  private resetVisibilityQueue(): void {
    this.visibilityQueue = [];
    this.visibilityInFlight = false;
  }
}
