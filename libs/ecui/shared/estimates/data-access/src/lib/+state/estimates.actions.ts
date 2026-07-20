import { Action } from '@ngrx/store';
import { MEPEstimateDto } from '../models/dto/mep-estimate-dto';
import { CreateMEPEstimateDto } from '../models/dto/create-mep-estimate-dto';

export enum EstimatesActionTypes {
  LoadEstimates = '[Estimates] Load Estimates',
  EstimatesLoaded = '[Estimates] Estimates Loaded',
  EstimatesLoadError = '[Estimates] Estimates Load Error',
  ClearEstimatesState = '[Estimates] Clear Estimates State',

  SelectEstimate = '[Estimate] Select Estimate',
  EstimateSelected = '[Estimate] Estimate Selected',
  SelectEstimateError = '[Estimate] Select Estimate Error',
  CreateEstimate = '[Estimate] Create Estimate',
  EstimateCreated = '[Estimate] Estimate Created',
  CreateEstimateError = '[Estimate] Create Estimate Error',
  UpdateEstimate = '[Estimate] Update Estimate',
  EstimateUpdated = '[Estimate] Estimate Updated',
  UpdateEstimateError = '[Estimate] Update Estimate Error',
  DeleteEstimate = '[Estimate] Delete Estimate',
  EstimateDeleted = '[Estimate] Estimate Deleted',
  ClearDeletedEstimate = '[Estimate] Clear Deleted Estimate',
  DeleteEstimateError = '[Estimate] Delete Estimate Error',
  ClearUpdatedEstimate = '[Estimate] Clear Updated Estimate',
  ClearCreatedEstimate = '[Estimate] Clear Created Estimate',

  OpeningCanvasTab = '[Estimate] Opening Canvas Tab',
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
  constructor(public payload: MEPEstimateDto[]) {}
}

export class SelectEstimate implements Action {
  readonly type = EstimatesActionTypes.SelectEstimate;
  constructor(public payload: string) {}
}

export class SelectEstimateError implements Action {
  readonly type = EstimatesActionTypes.SelectEstimateError;
  constructor(public payload: any) {}
}

export class EstimateSelected implements Action {
  readonly type = EstimatesActionTypes.EstimateSelected;
  constructor(public payload: MEPEstimateDto) {}
}

export class CreateEstimate implements Action {
  readonly type = EstimatesActionTypes.CreateEstimate;
  constructor(public payload: CreateMEPEstimateDto) {}
}

export class EstimateCreated implements Action {
  readonly type = EstimatesActionTypes.EstimateCreated;
  constructor(public payload: MEPEstimateDto) {}
}

export class CreateEstimateError implements Action {
  readonly type = EstimatesActionTypes.CreateEstimateError;
  constructor(public payload: any) {}
}

export class UpdateEstimate implements Action {
  readonly type = EstimatesActionTypes.UpdateEstimate;
  constructor(public payload: MEPEstimateDto) {}
}

export class EstimateUpdated implements Action {
  readonly type = EstimatesActionTypes.EstimateUpdated;
  constructor(public payload: MEPEstimateDto) {}
}

export class UpdateEstimateError implements Action {
  readonly type = EstimatesActionTypes.UpdateEstimateError;
  constructor(public payload: any) {}
}

export class DeleteEstimate implements Action {
  readonly type = EstimatesActionTypes.DeleteEstimate;
  constructor(public payload: string) {}
}

export class EstimateDeleted implements Action {
  readonly type = EstimatesActionTypes.EstimateDeleted;
  constructor(public payload: string) {}
}

export class ClearDeletedEstimate implements Action {
  readonly type = EstimatesActionTypes.ClearDeletedEstimate;
}

export class ClearUpdatedEstimate implements Action {
  readonly type = EstimatesActionTypes.ClearUpdatedEstimate;
}

export class DeleteEstimateError implements Action {
  readonly type = EstimatesActionTypes.DeleteEstimateError;
  constructor(public payload: any) {}
}

export class ClearEstimatesState implements Action {
  readonly type = EstimatesActionTypes.ClearEstimatesState;
}

export class ClearCreatedEstimate implements Action {
  readonly type = EstimatesActionTypes.ClearCreatedEstimate;
}

export class OpeningCanvasTab implements Action {
  readonly type = EstimatesActionTypes.OpeningCanvasTab;
  constructor(public payload: boolean) {}
}

export type EstimatesAction =
  | LoadEstimates
  | EstimatesLoaded
  | EstimatesLoadError
  | SelectEstimate
  | EstimateSelected
  | SelectEstimateError
  | CreateEstimate
  | EstimateCreated
  | CreateEstimateError
  | UpdateEstimate
  | EstimateUpdated
  | UpdateEstimateError
  | DeleteEstimate
  | EstimateDeleted
  | DeleteEstimateError
  | ClearEstimatesState
  | ClearUpdatedEstimate
  | ClearDeletedEstimate
  | ClearCreatedEstimate
  | OpeningCanvasTab;

export const fromEstimatesActions = {
  LoadEstimates,
  EstimatesLoaded,
  EstimatesLoadError,
  SelectEstimate,
  EstimateSelected,
  SelectEstimateError,
  CreateEstimate,
  EstimateCreated,
  CreateEstimateError,
  UpdateEstimate,
  EstimateUpdated,
  UpdateEstimateError,
  DeleteEstimate,
  EstimateDeleted,
  DeleteEstimateError,
  ClearDeletedEstimate,
  ClearEstimatesState,
  ClearUpdatedEstimate,
  ClearCreatedEstimate,
  OpeningCanvasTab,
};
