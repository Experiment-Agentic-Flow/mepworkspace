import { createAction, props } from '@ngrx/store';
import { MergePropertiesDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

export const loadMergeProperties = createAction(
  '[Merge Properties] Load Merge Properties',
  props<{ jobId: string }>()
);

export const loadMergePropertiesSuccess = createAction(
  '[Merge Properties] Load Merge Properties Success',
  props<{ mergeProperties: MergePropertiesDetail[] }>()
);

export const loadMergePropertiesFailure = createAction(
  '[Merge Properties] Load Merge Properties Failure',
  props<{ error: unknown }>()
);

export const saveMergeProperty = createAction(
  '[Merge Properties] Save Merge Property',
  props<{ mergeProperty: MergePropertiesDetail }>()
);

export const saveMergePropertySuccess = createAction(
  '[Merge Properties] Save Merge Property Success',
  props<{ mergeProperty: MergePropertiesDetail }>()
);

export const saveMergePropertyFailure = createAction(
  '[Merge Properties] Save Merge Property Failure',
  props<{ error: unknown }>()
);
