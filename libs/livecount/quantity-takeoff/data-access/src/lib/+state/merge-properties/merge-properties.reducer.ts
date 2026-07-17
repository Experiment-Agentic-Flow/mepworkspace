import { createReducer, on } from '@ngrx/store';
import * as MergePropertiesActions from './merge-properties.actions';
import { MergePropertiesDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

export const MERGE_PROPERTIES_FEATURE_KEY = 'mergeProperties';

export interface MergePropertiesState {
  mergeProperties: MergePropertiesDetail[];
}

export const initialMergePropertiesState: MergePropertiesState = {
  mergeProperties: [],
};

export const mergePropertiesReducer = createReducer<MergePropertiesState>(
  initialMergePropertiesState,
  on(MergePropertiesActions.loadMergePropertiesSuccess, (state, { mergeProperties }) => ({
    ...state,
    mergeProperties,
  })),
  on(MergePropertiesActions.loadMergePropertiesFailure, (state) => ({
    ...state,
    mergeProperties: [],
  })),
  on(MergePropertiesActions.saveMergePropertySuccess, (state, { mergeProperty }) => ({
    ...state,
    mergeProperties: [...state.mergeProperties, mergeProperty],
  }))
);
