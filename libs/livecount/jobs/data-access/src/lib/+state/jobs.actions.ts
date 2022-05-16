
import { createAction, props } from '@ngrx/store';
import { CopyJobRequest } from '../models/copy-job-request';
import { CopyJobResult } from '../models/copy-job-result';

export const copyJob = createAction(
  '[Jobs] Copy Job', props<{payload: CopyJobRequest}>());

export const copyJobSuccess = createAction(
  '[Jobs] Copy Job Success',
  props<{ payload: CopyJobResult }>()
);

export const copyJobFailure = createAction(
  '[Jobs] Copy Job Failure'  
);
