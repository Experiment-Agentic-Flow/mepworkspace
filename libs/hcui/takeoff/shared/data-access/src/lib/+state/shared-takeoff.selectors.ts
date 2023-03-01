import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SharedTakeoffState, SHARED_TAKEOFF_FEATURE_KEY } from './shared-takeoff.reducer';

export const getSharedTakeoffState = createFeatureSelector<SharedTakeoffState>(SHARED_TAKEOFF_FEATURE_KEY);

export const getActiveTakeoff = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => state.activeTakeoff
);

export const getIsTakeoffMeasureTypeReadOnly = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => state.isTakeoffMeasureTypeReadOnly
);

export const getTakeoffCount = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => state.activeTakeoff?.count
);

export const getTakeoffLength = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => state.activeTakeoff?.length
);

export const getIsTakeoffPanelOpen = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => state.isTakeoffPanelOpen
);

export const getIsTakeoffActive = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => !!state.activeTakeoff
);

export const getIsTakeoffLoaded = createSelector(getSharedTakeoffState, (state: SharedTakeoffState) => state.isLoaded);
