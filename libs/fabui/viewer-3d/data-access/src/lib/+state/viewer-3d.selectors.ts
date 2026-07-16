import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  VIEWER_3D_FEATURE_KEY,
  Viewer3DState,
} from './viewer-3d.reducer';

export const selectViewer3DState =
  createFeatureSelector<Viewer3DState>(VIEWER_3D_FEATURE_KEY);

export const selectViewer3DReady = createSelector(
  selectViewer3DState,
  (state) => state.ready,
);

export const selectViewer3DApiVersion = createSelector(
  selectViewer3DState,
  (state) => state.apiVersion,
);

export const selectViewer3DSelection = createSelector(
  selectViewer3DState,
  (state) => state.selection,
);

export const selectViewer3DLoadedModelIds = createSelector(
  selectViewer3DState,
  (state) => state.loadedModelIds,
);

export const selectViewer3DLastError = createSelector(
  selectViewer3DState,
  (state) => state.lastError,
);

export const selectViewer3DIncompatible = createSelector(
  selectViewer3DState,
  (state) => state.incompatible,
);
