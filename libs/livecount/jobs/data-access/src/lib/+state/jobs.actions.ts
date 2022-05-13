
import { createAction, props } from '@ngrx/store';
import { CopyJobRequest } from '../model/copy-job-request';
import { CopyJobResult } from '../model/copy-job-result';

export const copyJob = createAction(
  '[Jobs] Copy Job',
  props<{ copyJobRequest: CopyJobRequest }>()
);

export const copyJobSuccess = createAction(
  '[Jobs] Copy Job Success',
  props<{ data: CopyJobResult }>()
);

export const copyJobFailure = createAction(
  '[Jobs] Copy Job Failure'  
);
