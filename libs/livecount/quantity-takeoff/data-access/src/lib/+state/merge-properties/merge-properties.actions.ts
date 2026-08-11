import { createAction, props } from '@ngrx/store';
import { MergedPropertySourceDetail, MergePropertiesDetail } from '@hcworkspace/livecount/quantity-takeoff/model';

export const loadMergedProperties = createAction(
  '[Merge Properties] Load Merged Properties',
  props<{ jobId: string }>()
);

export const loadMergedPropertiesSuccess = createAction(
  '[Merge Properties] Load Merged Properties Success',
  props<{ mergedProperties: MergePropertiesDetail[] }>()
);

export const loadMergedPropertiesFailure = createAction(
  '[Merge Properties] Load Merged Properties Failure',
  props<{ error: unknown }>()
);

export const saveMergedProperty = createAction(
  '[Merge Properties] Save Merged Properties',
  props<{ mergedProperty: MergePropertiesDetail }>()
);

export const saveMergedPropertySuccess = createAction(
  '[Merge Properties] Save Merged Properties Success',
  props<{ mergedProperty: MergePropertiesDetail }>()
);

export const saveMergedPropertyFailure = createAction(
  '[Merge Properties] Save Merged Properties Failure',
  props<{ error: unknown }>()
);

export const checkMergePropertyConflicts = createAction(
  '[Merge Properties] Check Merge Property Conflicts',
  props<{ sources: MergedPropertySourceDetail[] }>()
);

export const checkMergePropertyConflictsSuccess = createAction(
  '[Merge Properties] Check Merge Property Conflicts Success',
  props<{ hasConflict: boolean }>()
);

export const checkMergePropertyConflictsFailure = createAction(
  '[Merge Properties] Check Merge Property Conflicts Failure',
  props<{ error: unknown }>()
);
