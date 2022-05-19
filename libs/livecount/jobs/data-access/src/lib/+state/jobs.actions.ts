
import { createAction, props } from '@ngrx/store';
import { CopyJobRequest } from '../models/copy-job-request';
import { CopyJobResult } from '../models/copy-job-result';

export enum JobsActionTypes {
  CopyJob = '[Jobs] Copy Job',
  CopyJobSuccess = '[Jobs] Copy Job Success',
  CopyJobFailure = '[Jobs] Copy Job Failure',
}

export const copyJob = createAction(JobsActionTypes.CopyJob, props<{payload: CopyJobRequest}>());

export const copyJobSuccess = createAction(JobsActionTypes.CopyJobSuccess, props<{ payload: CopyJobResult }>());

export const copyJobFailure = createAction(JobsActionTypes.CopyJobFailure, props<{ error: any }>());
