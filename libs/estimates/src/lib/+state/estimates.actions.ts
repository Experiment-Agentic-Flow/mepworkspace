import { Action } from '@ngrx/store';
import { Estimate } from './estimates.reducer';

export enum EstimatesActionTypes {
  LoadEstimates = '[Estimates] Load Estimates',
  EstimatesLoaded = '[Estimates] Estimates Loaded',
  EstimatesLoadError = '[Estimates] Estimates Load Error'
}

export class LoadEstimates implements Action {
  readonly type = EstimatesActionTypes.LoadEstimates;
}

export class EstimatesLoadError implements Action {
  readonly type = EstimatesActionTypes.EstimatesLoadError;
  constructor(public payload: any) {}
}

export class EstimatesLoaded implements Action {
  readonly type = EstimatesActionTypes.EstimatesLoaded;
  constructor(public payload: Estimate[]) {}
}

export type EstimatesAction =
  | LoadEstimates
  | EstimatesLoaded
  | EstimatesLoadError;

export const fromEstimatesActions = {
  LoadEstimates,
  EstimatesLoaded,
  EstimatesLoadError
};
