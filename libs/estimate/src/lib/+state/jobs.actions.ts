import { Action } from '@ngrx/store';
//import { Entity } from './jobs.reducer';
import {EstimateCreateModel} from '../create/create.model' 
export enum JobActionTypes {
  LoadJob = '[Job] Load Job',
  LoadAllJobs = '[Job] Load All Jobs',
  JobLoaded = '[Job] Job Loaded',
  JobLoadError = '[Job] Job Load Error'
}

export class LoadJob implements Action {
  readonly type = JobActionTypes.LoadJob;
  constructor(public payload: EstimateCreateModel[]) {}
}

export class LoadAllJobs implements Action {
  readonly type = JobActionTypes.LoadAllJobs;
  //constructor(public payload: EstimateCreateModel[]) {}
}

export class JobLoadError implements Action {
  readonly type = JobActionTypes.JobLoadError;
  constructor(public payload: any) {}
}

export class JobLoaded implements Action {
  readonly type = JobActionTypes.JobLoaded;
  constructor(public payload: EstimateCreateModel[]) {}
}

export type JobAction =
  | LoadJob
  | LoadAllJobs
  | JobLoaded
  | JobLoadError;

export const fromJobActions = {
  LoadJob,
  LoadAllJobs,
  JobLoaded,
  JobLoadError
};
