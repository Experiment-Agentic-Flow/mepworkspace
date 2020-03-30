import { Action } from '@ngrx/store';
import { FeatureToggleData } from '../../feature/models/FeatureToggleData';

//TODO: commented not used elsewhere. we can uncomment in future
export enum FeatureActionTypes {
  //RequestFeatureFlags = "[Feature] RequestFeatureFlags",
  FeatureFlagSuccess = "[Feature] FeatureFlagSuccess",
  //FeatureFlagError = "[Feature] FeatureFlagError"
}

// export class RequestFeatureFlags implements Action {
//   readonly type = FeatureActionTypes.RequestFeatureFlags;
// }

export class FeatureFlagSuccess implements Action {
  readonly type = FeatureActionTypes.FeatureFlagSuccess;
  constructor(public payload: FeatureToggleData) { }
}

// export class FeatureFlagError implements Action {
//   readonly type = FeatureActionTypes.FeatureFlagError;
// }

//export type FeatureAction =  RequestFeatureFlags | FeatureFlagSuccess | FeatureFlagError;
export type FeatureAction =   FeatureFlagSuccess;

export const fromFeatureActions = {
  //RequestFeatureFlags,
  FeatureFlagSuccess,
  //FeatureFlagError
};
