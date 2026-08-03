import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import {
  Fab3DDisplayOptions,
  Fab3DEntityInfo,
  Fab3DEntityRef,
  Fab3DGuid,
  Fab3DMaterial,
  Fab3DModelConfig,
  Fab3DModelId,
} from '../fab-3d-viewer-contract';
import { BillOfMaterialsService } from '../bill-of-materials.service';
import { BillOfMaterialsActions } from './bill-of-materials.actions';
import {
  selectBillOfMaterialsIncompatible,
  selectBillOfMaterialsLastError,
  selectBillOfMaterialsLoadedModelIds,
  selectBillOfMaterialsReady,
  selectBillOfMaterialsSelection,
} from './bill-of-materials.selectors';

/**
 * Public, UI-facing facade for the 3D viewer. Exposes state as observables and
 * commands as dispatch helpers. The rest of fabui (BOM grid, toolbar, etc.) talks
 * to the viewer through this - never to the controller directly.
 *
 * IMPORTANT: commands dispatched while `ready$` is false are DROPPED by the
 * underlying service (logged in dev builds, silent in prod). Consumers must gate
 * command dispatches on `ready$`. Service-level buffering was considered and
 * ABANDONED (integration plan §7.3, 2026-07-09): consumers should re-derive and
 * re-push from their own state when `ready$`/model-loaded fire (the established
 * pattern), and gate user-initiated actions on `ready$` in the UI.
 */
@Injectable({ providedIn: 'root' })
export class BillOfMaterialsFacade {
  private readonly store = inject(Store);
  private readonly viewerService = inject(BillOfMaterialsService);

  readonly ready$ = this.store.select(selectBillOfMaterialsReady);
  readonly selection$ = this.store.select(selectBillOfMaterialsSelection);
  readonly loadedModelIds$ = this.store.select(selectBillOfMaterialsLoadedModelIds);
  readonly lastError$ = this.store.select(selectBillOfMaterialsLastError);
  /** Non-null when the strict contract handshake failed (viewer unusable). */
  readonly incompatible$ = this.store.select(selectBillOfMaterialsIncompatible);

  setSelection(refs: Fab3DEntityRef[]): void {
    this.store.dispatch(BillOfMaterialsActions.setSelection({ refs }));
  }
  addToSelection(refs: Fab3DEntityRef[]): void {
    this.store.dispatch(BillOfMaterialsActions.addToSelection({ refs }));
  }
  clearSelection(): void {
    this.store.dispatch(BillOfMaterialsActions.clearSelection());
  }
  colorize(refs: Fab3DEntityRef[], material: Fab3DMaterial): void {
    this.store.dispatch(BillOfMaterialsActions.colorize({ refs, material }));
  }
  resetColors(refs: Fab3DEntityRef[]): void {
    this.store.dispatch(BillOfMaterialsActions.resetColors({ refs }));
  }
  resetAllColors(): void {
    this.store.dispatch(BillOfMaterialsActions.resetAllColors());
  }
  setVisibility(refs: Fab3DEntityRef[], visible: boolean): void {
    this.store.dispatch(BillOfMaterialsActions.setVisibility({ refs, visible }));
  }
  setModelOpacity(modelId: string, opacity: number): void {
    this.store.dispatch(BillOfMaterialsActions.setModelOpacity({ modelId, opacity }));
  }
  setModelConfig(modelId: string, config: Fab3DModelConfig): void {
    this.store.dispatch(BillOfMaterialsActions.setModelConfig({ modelId, config }));
  }
  setDisplayOptions(options: Fab3DDisplayOptions): void {
    this.store.dispatch(BillOfMaterialsActions.setDisplayOptions({ options }));
  }
  loadModel(modelId: string, opts?: { fitToView?: boolean }): void {
    this.store.dispatch(BillOfMaterialsActions.loadModel({ modelId, opts }));
  }
  unloadModel(modelId: string): void {
    this.store.dispatch(BillOfMaterialsActions.unloadModel({ modelId }));
  }
  fitToView(target?: string | Fab3DEntityRef[], opts?: { tightness?: number }): void {
    this.store.dispatch(BillOfMaterialsActions.fitToView({ target, opts }));
  }
  fitToSelection(): void {
    this.store.dispatch(BillOfMaterialsActions.fitToSelection());
  }

  // -------------------------------------------------------------------------
  // Queries — on-demand reads that return data rather than mutate the viewer.
  // These don't belong in the store (they aren't state), so they delegate to
  // the service directly; consumers still go through the facade, never the
  // controller. `selection$` remains the reactive read for current selection.
  // -------------------------------------------------------------------------
  getEntities(modelId: Fab3DModelId, opts?: { includeProperties?: boolean }): Promise<Fab3DEntityInfo[]> {
    return this.viewerService.getEntities(modelId, opts);
  }
  getProperties(modelId: Fab3DModelId, guid: Fab3DGuid): Promise<unknown> | undefined {
    return this.viewerService.getProperties(modelId, guid);
  }
}
