import { createReducer, on } from '@ngrx/store';
import { Fab3DSelectionRef } from '../fab-3d-viewer-contract';
import { Viewer3DActions } from './viewer-3d.actions';

export const VIEWER_3D_FEATURE_KEY = 'fabuiViewer3d';

export interface Viewer3DState {
  ready: boolean;
  apiVersion: string | null;
  /** Mirror of the viewer's selection (the viewer is the source of truth). */
  selection: Fab3DSelectionRef[];
  loadedModelIds: string[];
  lastError: { modelId: string; error: string } | null;
  /** Set when the strict contract handshake fails; the controller was not bound. */
  incompatible: { hostVersion: string; remoteVersion: string } | null;
}

export const initialViewer3DState: Viewer3DState = {
  ready: false,
  apiVersion: null,
  selection: [],
  loadedModelIds: [],
  lastError: null,
  incompatible: null,
};

export const viewer3DReducer = createReducer(
  initialViewer3DState,
  on(Viewer3DActions.viewerReady, (state, { apiVersion }) => ({
    ...state,
    ready: true,
    apiVersion,
  })),
  // Only the viewer-originated notification writes selection - never the command,
  // which keeps the host<->viewer round-trip from looping.
  on(Viewer3DActions.viewerSelectionChanged, (state, { refs }) => ({
    ...state,
    selection: refs,
  })),
  on(Viewer3DActions.modelLoaded, (state, { modelId }) => ({
    ...state,
    loadedModelIds: state.loadedModelIds.includes(modelId)
      ? state.loadedModelIds
      : [...state.loadedModelIds, modelId],
  })),
  // Written on the viewer-originated NOTIFICATION (fab3d:model-unloaded), never
  // on the unloadModel command - the viewer is the source of truth for what is
  // actually loaded (contract v2).
  on(Viewer3DActions.modelUnloaded, (state, { modelId }) => ({
    ...state,
    loadedModelIds: state.loadedModelIds.filter((id) => id !== modelId),
  })),
  on(Viewer3DActions.modelError, (state, { modelId, error }) => ({
    ...state,
    lastError: { modelId, error },
  })),
  // Controller gone (remote teardown) or host detached (component destroyed):
  // everything mirrored from the viewer is stale - reset wholesale.
  on(Viewer3DActions.viewerDisposed, () => initialViewer3DState),
  on(Viewer3DActions.viewerDetached, () => initialViewer3DState),
  on(Viewer3DActions.viewerIncompatible, (state, { hostVersion, remoteVersion }) => ({
    ...initialViewer3DState,
    incompatible: { hostVersion, remoteVersion },
  })),
);
