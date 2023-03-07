import { createAction, props } from '@ngrx/store';
import { JobAnalysisEntity } from './job-analysis.models';

export const initJobAnalysis = createAction('[JobAnalysis Page] Init');

export const loadJobAnalysisSuccess = createAction(
  '[JobAnalysis/API] Load JobAnalysis Success',
  props<{ jobAnalysis: JobAnalysisEntity[] }>()
);

export const loadJobAnalysisFailure = createAction(
  '[JobAnalysis/API] Load JobAnalysis Failure',
  props<{ error: any }>()
);
