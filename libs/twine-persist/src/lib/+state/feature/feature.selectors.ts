import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FEATURE_FEATURE_KEY, FeatureState } from './feature.reducer';
import { initialFeatureData } from '../../feature/models/FeatureToggleData';

// Lookup the 'Feature' feature state managed by NgRx
const getFeatureState = createFeatureSelector<FeatureState>(FEATURE_FEATURE_KEY);

const featureFlagsAcquired = createSelector(
  getFeatureState,
  (state: FeatureState) => !state.featureData ? false : true
);

const featureFlagData = createSelector(
  getFeatureState,
  featureFlagsAcquired,
  (state: FeatureState, acquired) => {
    return acquired ? state.featureData: initialFeatureData;
  }
);

export const featureQuery = {
  featureFlagsAcquired,
  featureFlagData
};
