import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SPLIT_WINDOW_TAKEOFF_FEATURE_KEY,
  SplitWindowTakeoffState,
} from './split-window-takeoff.reducer';

export const selectSplitWindowTakeoffState =
  createFeatureSelector<SplitWindowTakeoffState>(SPLIT_WINDOW_TAKEOFF_FEATURE_KEY);

export const selectScaleChangeInProgress = createSelector(
  selectSplitWindowTakeoffState,
  (state: SplitWindowTakeoffState) => state.scaleChangeInProgress
);

export const selectUpdateTakeoffInProgress = createSelector(
  selectSplitWindowTakeoffState,
  (state: SplitWindowTakeoffState) => state.updateTakeoffInProgress
);

export const SplitWindowTakeoffSelectors = {
  selectScaleChangeInProgress,
  selectUpdateTakeoffInProgress,
};
