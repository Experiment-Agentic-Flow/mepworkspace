import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY, SharedGraphicalTakeoffState } from './shared-graphical-takeoff.reducer';

export const getSharedGraphicalTakeoffState = createFeatureSelector<SharedGraphicalTakeoffState>(
  SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY
);

export const getMigratingCompanyStylesProgress = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.isMigratingCompanyStylesInProgress
);

export const getShowAddImageNoProjectPopup = createSelector(
  getSharedGraphicalTakeoffState,
  (state) => state.showAddImageNoProjectPopup
);

export const getCanvasMode = createSelector(getSharedGraphicalTakeoffState, (state) => state.canvasMode);

export const getPendingCalibration = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.setPendingCalibration
);

export const getTakeoffEditingDisabled = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.takeoffEditingDisabled
);

export const getPolarMode = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.polarMode
);

export const getIsInitializedCanvasManager = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.isInitializedCanvasManager
);
