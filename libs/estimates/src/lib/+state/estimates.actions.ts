import { Action } from '@ngrx/store';
import { Estimate } from './estimates.reducer';

export enum EstimatesActionTypes {
  LoadEstimates = '[Estimates] Load Estimates',
  CreateEstimate = '[Estimates] Create Estimate',
  EstimateCreated = '[Estimates] Estimate Created',
  EstimatesLoaded = '[Estimates] Estimates Loaded',
  EstimateSelected = '[Estimates] Estimate Selected',
  EstimatesLoadError = '[Estimates] Estimates Load Error',
  EstimateCreateError = '[Estimates] Estimate Create Error',
  EstimateSelectedError = '[Estimates] Estimate Select Error',
}

export class LoadEstimates implements Action {
  readonly type = EstimatesActionTypes.LoadEstimates;
}

export class CreateEstimate implements Action {
  readonly type = EstimatesActionTypes.CreateEstimate;
  constructor(public payload: Estimate) {}
}

export class EstimateCreated implements Action {
  readonly type = EstimatesActionTypes.EstimateCreated;
  constructor(public payload: Estimate) {}
}

export class EstimateSelected implements Action {
  readonly type = EstimatesActionTypes.EstimateSelected;
  constructor(public estimateId: string) {}
}
export class EstimatesLoadError implements Action {
  readonly type = EstimatesActionTypes.EstimatesLoadError;
  constructor(public payload: any) {}
}

export class EstimateCreateError implements Action {
  readonly type = EstimatesActionTypes.EstimateCreateError;
  constructor(public payload: any) {}
}

export class EstimatesLoaded implements Action {
  readonly type = EstimatesActionTypes.EstimatesLoaded;
  constructor(public payload: Estimate[]) {}
}

export class EstimateSelectedError implements Action {
  readonly type = EstimatesActionTypes.EstimateCreateError;
  constructor(public payload: any) {}
}

export type EstimatesAction =
  | LoadEstimates
  | CreateEstimate
  | EstimateCreated
  | EstimateSelected
  | EstimatesLoaded
  | EstimatesLoadError
  | EstimateCreateError
  | EstimateSelectedError;

export const fromEstimatesActions = {
  LoadEstimates,
  CreateEstimate,
  EstimateCreated,
  EstimateSelected,
  EstimatesLoaded,
  EstimatesLoadError,
  EstimateCreateError,
  EstimateSelectedError
};
