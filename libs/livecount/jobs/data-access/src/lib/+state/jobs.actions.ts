import { createAction, props } from '@ngrx/store';
import { CopyJobRequest } from '../models/copy-job-request';
import { CopyJobResult } from '../models/copy-job-result';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';

export enum JobsActionTypes {
  CopyJob = '[Jobs] Copy Job',
  CopyJobSuccess = '[Jobs] Copy Job Success',
  CopyJobFailure = '[Jobs] Copy Job Failure',
  setIsOnEditJob = '[Jobs] Set Is On Edit Job',
  manageJobWithNewProject = '[Job] Manage Job With New Project',
}

export const copyJob = createAction(JobsActionTypes.CopyJob, props<{ payload: CopyJobRequest }>());

export const copyJobSuccess = createAction(JobsActionTypes.CopyJobSuccess, props<{ payload: CopyJobResult }>());

export const copyJobFailure = createAction(JobsActionTypes.CopyJobFailure, props<{ error: any }>());

export const setIsOnEditJob = createAction(JobsActionTypes.setIsOnEditJob, props<{ isOnEditJob: boolean }>());

export const manageJobWithNewProject = createAction(
  JobsActionTypes.manageJobWithNewProject,
  props<{ pendingJob: Estimate }>()
);

export const failedProjectCreationFromManageJob = createAction('[Estimates] Failed Project Creation From Manage Job');
