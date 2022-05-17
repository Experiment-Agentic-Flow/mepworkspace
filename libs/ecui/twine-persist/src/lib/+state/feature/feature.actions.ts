import { Action } from '@ngrx/store';
import { FeatureToggleData } from '../../feature/models/FeatureToggleData';

//TODO: commented not used elsewhere. we can uncomment in future
export enum FeatureActionTypes {
  FeatureFlagSuccess = "[Feature] FeatureFlagSuccess",
}

export class FeatureFlagSuccess implements Action {
  readonly type = FeatureActionTypes.FeatureFlagSuccess;
  constructor(public payload: FeatureToggleData) { }
}


export type FeatureAction =   FeatureFlagSuccess;

export const fromFeatureActions = {
  FeatureFlagSuccess,
};
