import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, filter, firstValueFrom } from 'rxjs';
import { Viewer3DActions } from './+state/viewer-3d.actions';
import {
  CONTRACT_VERSION,
  FAB3D_EVENTS,
  Fab3DGuid,
  Fab3DGuidRef,
  Fab3DInitParams,
  Fab3DMaterial,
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
 * The host stays entity-id-free: everything here is model-scoped GUID refs.
 * Commands are best-effort no-ops until the controller is ready.
 */
@Injectable({ providedIn: 'root' })
export class Viewer3DService {
  private readonly store = inject(Store);

  private controller?: Fab3DViewerController;
  private element?: Fab3DViewerElement;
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
          Viewer3DActions.viewerIncompatible({
            hostVersion: CONTRACT_VERSION,
            remoteVersion: controller.apiVersion,
          })
        );
        return;
      }
      this.controller = controller;
      this.logEvent('ready', { apiVersion: controller.apiVersion });
      this.ready$.next(controller);
      this.store.dispatch(Viewer3DActions.viewerReady({ apiVersion: controller.apiVersion }));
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
        guids: selection.flatMap((ref) => ref.guids),
        selection,
      });
      this.store.dispatch(Viewer3DActions.viewerSelectionChanged({ refs: selection }));
    });
    this.addListener(FAB3D_EVENTS.modelLoaded, (event) => {
      const { modelId } = (event as CustomEvent<Fab3DModelLoadedDetail>).detail;
      this.logEvent('model-loaded', { modelId });
      this.store.dispatch(Viewer3DActions.modelLoaded({ modelId }));
    });
    this.addListener(FAB3D_EVENTS.modelError, (event) => {
      const { modelId, error } = (event as CustomEvent<Fab3DModelErrorDetail>).detail;
      this.logEvent('model-error', { modelId, error });
      this.store.dispatch(Viewer3DActions.modelError({ modelId, error }));
    });
    this.addListener(FAB3D_EVENTS.modelUnloaded, (event) => {
      const { modelId } = (event as CustomEvent<Fab3DModelUnloadedDetail>).detail;
      this.logEvent('model-unloaded', { modelId });
      this.store.dispatch(Viewer3DActions.modelUnloaded({ modelId }));
    });
    this.addListener(FAB3D_EVENTS.disposed, () => {
      // The remote tore down its controller; drop it and go not-ready until the
      // next fab3d:ready (the ready listener stays registered on the element).
      this.logEvent('disposed');
      this.controller = undefined;
      this.ready$.next(undefined);
      this.store.dispatch(Viewer3DActions.viewerDisposed());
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
    this.controller = undefined;
    this.ready$.next(undefined);
    if (el) {
      // Only a real detach (was attached) resets state - detach() is also called
      // as a safety no-op before the first attach.
      this.store.dispatch(Viewer3DActions.viewerDetached());
    }
  }

  /** Resolves with the controller once the current remote instance signals ready. */
  whenReady(): Promise<Fab3DViewerController> {
    return firstValueFrom(
      this.ready$.pipe(filter((controller): controller is Fab3DViewerController => controller !== undefined))
    );
  }

  // -- command pass-throughs (no-op until ready); each logs the send --
  initialize(params: Fab3DInitParams): void {
    this.logCmd('initialize', params);
    this.controller?.initialize(params);
  }

  setSelection(refs: Fab3DGuidRef[]): void {
    this.logCmd('setSelection', refs);
    this.controller?.setSelection(refs);
  }
  addToSelection(refs: Fab3DGuidRef[]): void {
    this.logCmd('addToSelection', refs);
    this.controller?.addToSelection(refs);
  }
  clearSelection(): void {
    this.logCmd('clearSelection');
    this.controller?.clearSelection();
  }
  colorize(refs: Fab3DGuidRef[], material: Fab3DMaterial): void {
    this.logCmd('colorize', refs, material);
    void this.controller?.colorize(refs, material);
  }
  resetColors(refs: Fab3DGuidRef[]): void {
    this.logCmd('resetColors', refs);
    void this.controller?.resetColors(refs);
  }
  resetAllColors(): void {
    this.logCmd('resetAllColors');
    void this.controller?.resetAllColors();
  }
  setVisibility(refs: Fab3DGuidRef[], visible: boolean): void {
    this.logCmd('setVisibility', refs, visible);
    void this.controller?.setVisibility(refs, visible);
  }
  setModelOpacity(modelId: Fab3DModelId, opacity: number): void {
    this.logCmd('setModelOpacity', modelId, opacity);
    void this.controller?.setModelOpacity(modelId, opacity);
  }
  loadModel(modelId: Fab3DModelId): void {
    this.logCmd('loadModel', modelId);
    void this.controller?.loadModel(modelId);
  }
  unloadModel(modelId: Fab3DModelId): void {
    this.logCmd('unloadModel', modelId);
    void this.controller?.unloadModel(modelId);
  }
  fitToView(target?: Fab3DModelId | Fab3DGuidRef[]): void {
    this.logCmd('fitToView', target);
    void this.controller?.fitToView(target);
  }
  fitToSelection(): void {
    this.logCmd('fitToSelection');
    void this.controller?.fitToSelection();
  }
  getProperties(modelId: Fab3DModelId, guid: Fab3DGuid): Promise<unknown> | undefined {
    this.logCmd('getProperties', modelId, guid);
    return this.controller?.getProperties(modelId, guid);
  }

  // -- dev instrumentation --
  private logCmd(name: string, ...args: unknown[]): void {
    console.log(`[fab3d] cmd ${name} ->`, ...args);
  }

  private logEvent(name: string, detail?: unknown): void {
    console.log(`[fab3d] event ${name} received`, detail);
  }

  private addListener(type: string, listener: EventListener): void {
    // Use the standard DOM signature (cast away the contract's typed overloads).
    (this.element as HTMLElement | undefined)?.addEventListener(type, listener);
    this.listeners.push([type, listener]);
  }
}
