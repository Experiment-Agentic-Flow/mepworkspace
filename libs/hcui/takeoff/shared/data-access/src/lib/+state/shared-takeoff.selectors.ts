import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SharedTakeoffState, SHARED_TAKEOFF_FEATURE_KEY } from './shared-takeoff.reducer';


export const getSharedTakeoffState = createFeatureSelector<SharedTakeoffState>(SHARED_TAKEOFF_FEATURE_KEY);
export const getIsTakeoffPanelOpen = createSelector(getSharedTakeoffState, (state: SharedTakeoffState) => state.isTakeoffPanelOpen);

export const estimateTakeoffQuery = {
  getSharedTakeoffState,
  getIsTakeoffPanelOpen
};
