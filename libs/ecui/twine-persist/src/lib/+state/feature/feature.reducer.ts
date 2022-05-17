import { FeatureAction, FeatureActionTypes } from './feature.actions';
import { FeatureToggleData } from '../../feature/models/FeatureToggleData';

export const FEATURE_FEATURE_KEY = 'feature';

/**
 * Interface for the 'Feature' data used in
 *  - FeatureState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */
export interface Entity {}

export interface FeatureState {
  featureData: FeatureToggleData; // list of Feature; analogous to a sql normalized table
  flagsLoaded: boolean; // has the Feature list been loaded
  error?: any; // last none error (if any)
}

export interface FeaturePartialState {
  readonly [FEATURE_FEATURE_KEY]: FeatureState;
}

export const featureInitialState: FeatureState = {
  featureData: undefined,
  flagsLoaded: false
};

export function featureReducer(state: FeatureState = featureInitialState, action: FeatureAction): FeatureState {
  switch (action.type) {
    case FeatureActionTypes.FeatureFlagSuccess: {
      let identical = false;

      if (state.featureData) {
        identical = JSON.stringify(state.featureData) === JSON.stringify(action.payload);
      }

      if (!identical) {
        state = {
          ...state,
          flagsLoaded: true,
          featureData: action.payload
        }
      }
      break;
    }
  }
  return state;
}
