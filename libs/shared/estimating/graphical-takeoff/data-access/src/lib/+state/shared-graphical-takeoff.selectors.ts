import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  sharedGraphicalTakeoffAdapter,
  SharedGraphicalTakeoffState,
  SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY,
} from './shared-graphical-takeoff.reducer';

// Lookup the 'SharedGraphicalTakeoff' feature state managed by NgRx
export const getSharedGraphicalTakeoffState = createFeatureSelector<SharedGraphicalTakeoffState>(
  SHARED_GRAPHICAL_TAKEOFF_FEATURE_KEY
);

const { selectAll } = sharedGraphicalTakeoffAdapter.getSelectors();

/** @deprecated generated code //TODO: replace or remove */
export const getSharedGraphicalTakeoffLoaded = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.loaded
);

/** @deprecated generated code //TODO: replace or remove */
export const getSharedGraphicalTakeoffError = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => state.error
);

/** @deprecated generated code //TODO: replace or remove */
export const getAllSharedGraphicalTakeoff = createSelector(
  getSharedGraphicalTakeoffState,
  (state: SharedGraphicalTakeoffState) => selectAll(state)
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
