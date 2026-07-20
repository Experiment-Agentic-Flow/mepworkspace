import * as FeatureFlagsData from '@hcworkspace/shared/feature-flags/model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FEATURE_FLAGS_FEATURE_KEY, FeatureFlagsPartialState, FeatureFlagsState } from './feature-flags.reducer';

const getFeatureFlagsState = createFeatureSelector<FeatureFlagsPartialState, FeatureFlagsState>(
  FEATURE_FLAGS_FEATURE_KEY
);

const getFlagsLoaded = createSelector(getFeatureFlagsState, (state: FeatureFlagsState) => state.flagsLoaded);

const getFlagsByGroupLoaded = createSelector(
  getFeatureFlagsState,
  (state: FeatureFlagsState) => state.flagsByGroupLoaded
);

const getFlagsData = createSelector(
  getFlagsLoaded,
  getFlagsByGroupLoaded,
  getFeatureFlagsState,
  (flagsLoaded, flagsByGroupLoaded, state: FeatureFlagsState) =>
    flagsLoaded || flagsByGroupLoaded ? state.featureFlagsData : FeatureFlagsData.initialFeatureData
);

const getEmsV4Flag = createSelector(getFeatureFlagsState, (state: FeatureFlagsState) => state.flagEMS4);

export const featureFlagsQuery = {
  getFlagsLoaded,
  getFlagsByGroupLoaded,
  getFlagsData,
  getEmsV4Flag,
};
