import { createReducer, on } from '@ngrx/store';
import { Fab3DGuidRef } from '../fab-3d-viewer-contract';
import { Viewer3DActions } from './viewer-3d.actions';

export const VIEWER_3D_FEATURE_KEY = 'fabuiViewer3d';

export interface Viewer3DState {
  ready: boolean;
  apiVersion: string | null;
  /** Mirror of the viewer's selection (the viewer is the source of truth). */
  selection: Fab3DGuidRef[];
  loadedModelIds: string[];
  lastError: { modelId: string; error: string } | null;
}

export const initialViewer3DState: Viewer3DState = {
  ready: false,
  apiVersion: null,
  selection: [],
  loadedModelIds: [],
  lastError: null,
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
  on(Viewer3DActions.unloadModel, (state, { modelId }) => ({
    ...state,
    loadedModelIds: state.loadedModelIds.filter((id) => id !== modelId),
  })),
  on(Viewer3DActions.modelError, (state, { modelId, error }) => ({
    ...state,
    lastError: { modelId, error },
  })),
);
