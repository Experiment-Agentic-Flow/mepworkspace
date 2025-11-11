import { FeatureToggleData, initialFeatureData } from "@hcworkspace/shared/feature-flags/model";
import { Action, createReducer, on } from "@ngrx/store";
import * as FeatureFlagsActions from './feature-flags.actions';

export const FEATURE_FLAGS_FEATURE_KEY = 'feature-flags';

export interface FeatureFlagsPartialState {
  readonly [FEATURE_FLAGS_FEATURE_KEY]: FeatureFlagsState;
}

export interface FeatureFlagsState {
  flagsLoaded: boolean;
  flagsByGroupLoaded: boolean;
  featureFlagsData: FeatureToggleData;
  flagEMS4: boolean;
}

export const initialState: FeatureFlagsState = {
  flagsLoaded: false,
  flagsByGroupLoaded: false,
  featureFlagsData: { ...initialFeatureData }, // Start with default flags
  flagEMS4: false
};

const featureFlagsReducer = createReducer(
  initialState,
  on(FeatureFlagsActions.loadInitialFeatureFlagsSuccess, (state, action) => ({
    ...state,
    flagsLoaded: true,
    featureFlagsData: { ...action.flags },
  })),
  on(FeatureFlagsActions.loadFeatureFlagsByGroupSuccess, (state, action) => ({
    ...state,
    flagsByGroupLoaded: true,
    featureFlagsData: { ...action.flags },
  })),
  on(FeatureFlagsActions.checkFlagAvailabilitySuccess, (state, action) => ({
    ...state,
    flagEMS4: action.isAvailable,
  })),
  on(FeatureFlagsActions.loadFeatureFlagsFailure, (state) => ({
    ...state,
    flagsLoaded: true,
    flagsByGroupLoaded: true,
    featureFlagsData: { ...initialFeatureData }, // Use default feature flags on failure
  })),
);

export function reducer(state: FeatureFlagsState | undefined, action: Action) {
  return featureFlagsReducer(state, action);
}
