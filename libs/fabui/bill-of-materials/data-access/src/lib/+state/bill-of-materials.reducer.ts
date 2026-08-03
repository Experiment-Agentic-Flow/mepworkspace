import { createReducer, on } from '@ngrx/store';
import { Fab3DSelectionRef } from '../fab-3d-viewer-contract';
import { BillOfMaterialsActions } from './bill-of-materials.actions';

export const BILL_OF_MATERIALS_FEATURE_KEY = 'fabuiBillOfMaterials';

export interface BillOfMaterialsState {
  ready: boolean;
  apiVersion: string | null;
  /** Mirror of the viewer's selection (the viewer is the source of truth). */
  selection: Fab3DSelectionRef[];
  loadedModelIds: string[];
  lastError: { modelId: string; error: string } | null;
  /** Set when the strict contract handshake fails; the controller was not bound. */
  incompatible: { hostVersion: string; remoteVersion: string } | null;
}

export const initialBillOfMaterialsState: BillOfMaterialsState = {
  ready: false,
  apiVersion: null,
  selection: [],
  loadedModelIds: [],
  lastError: null,
  incompatible: null,
};

export const billOfMaterialsReducer = createReducer(
  initialBillOfMaterialsState,
  on(BillOfMaterialsActions.viewerReady, (state, { apiVersion }) => ({
    ...state,
    ready: true,
    apiVersion,
  })),
  // Only the viewer-originated notification writes selection - never the command,
  // which keeps the host<->viewer round-trip from looping.
  on(BillOfMaterialsActions.viewerSelectionChanged, (state, { refs }) => ({
    ...state,
    selection: refs,
  })),
  on(BillOfMaterialsActions.modelLoaded, (state, { modelId }) => ({
    ...state,
    loadedModelIds: state.loadedModelIds.includes(modelId) ? state.loadedModelIds : [...state.loadedModelIds, modelId],
  })),
  // Written on the viewer-originated NOTIFICATION (fab3d:model-unloaded), never
  // on the unloadModel command - the viewer is the source of truth for what is
  // actually loaded (contract v2).
  on(BillOfMaterialsActions.modelUnloaded, (state, { modelId }) => ({
    ...state,
    loadedModelIds: state.loadedModelIds.filter((id) => id !== modelId),
  })),
  on(BillOfMaterialsActions.modelError, (state, { modelId, error }) => ({
    ...state,
    lastError: { modelId, error },
  })),
  // Controller gone (remote teardown) or host detached (component destroyed):
  // everything mirrored from the viewer is stale - reset wholesale.
  on(BillOfMaterialsActions.viewerDisposed, () => initialBillOfMaterialsState),
  on(BillOfMaterialsActions.viewerDetached, () => initialBillOfMaterialsState),
  on(BillOfMaterialsActions.viewerIncompatible, (state, { hostVersion, remoteVersion }) => ({
    ...initialBillOfMaterialsState,
    incompatible: { hostVersion, remoteVersion },
  }))
);
