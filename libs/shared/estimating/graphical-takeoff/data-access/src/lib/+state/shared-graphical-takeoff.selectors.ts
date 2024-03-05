import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY, SharedGraphicalTakeoffState } from './shared-graphical-takeoff.reducer';

export const getSharedGraphicalTakeoffState = createFeatureSelector<SharedGraphicalTakeoffState>(
  SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY
);

export const getMigratingCompanyStylesProgress = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.isMigratingCompanyStylesInProgress
);

export const getShowRenameCurrentDrawingForm = createSelector(
  getSharedGraphicalTakeoffState,
  (state) => state.showRenameCurrentDrawingForm
);

export const getShowAddImageNoProjectPopup = createSelector(
  getSharedGraphicalTakeoffState,
  (state) => state.showAddImageNoProjectPopup
);
