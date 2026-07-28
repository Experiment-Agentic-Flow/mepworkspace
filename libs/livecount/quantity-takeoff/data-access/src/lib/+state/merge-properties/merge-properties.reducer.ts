import { createReducer, on } from '@ngrx/store';
import * as MergePropertiesActions from './merge-properties.actions';
import { MergePropertiesDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

export const MERGE_PROPERTIES_FEATURE_KEY = 'mergeProperties';

export interface MergePropertiesState {
  mergedProperties: MergePropertiesDetail[];
}

export const initialMergePropertiesState: MergePropertiesState = {
  mergedProperties: [],
};

export const mergePropertiesReducer = createReducer<MergePropertiesState>(
  initialMergePropertiesState,
  on(MergePropertiesActions.loadMergedPropertiesSuccess, (state, { mergedProperties }) => ({
    ...state,
    mergedProperties,
  })),
  on(MergePropertiesActions.loadMergedPropertiesFailure, (state) => ({
    ...state,
    mergedProperties: [],
  })),
  on(MergePropertiesActions.saveMergedPropertySuccess, (state, { mergedProperty }) => ({
    ...state,
    mergedProperties: [...state.mergedProperties, mergedProperty],
  }))
);
