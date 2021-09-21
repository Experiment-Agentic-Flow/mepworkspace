import { Action } from '@ngrx/store';
import { Estimate, DuplicateEstimateViewModel } from '../models';
import { DrawingView, LaborUnits } from '@hcworkspace/data-models/estimate-models';

export enum EstimatesActionTypes {
  ApiErrorEstimates = 'API Error Estimates',
  LoadEstimates = '[Estimates] Load Estimates',
  EstimatesLoaded = '[Estimates] Estimates Loaded',
  EstimatesLoadError = '[Estimates] Estimates Load Error',
  CreateEstimate = '[Estimates] Create Estimate',
  EstimateCreated = '[Estimates] Estimate Created',
  EstimateCreateError = '[Estimates] Estimate Create Error',
  EstimateFirstDrawingLoaded = '[Estimates] Estimate First Drawing Loaded',
  EstimateSelected = '[Estimates] Estimate Selected',
  EstimateSelectedError = '[Estimates] Estimate Select Error',
  EstimateDelete = '[Estimates] Estimate Delete',
  EstimateDeleted = '[Estimates] Estimate Deleted',
  EstimateDeleteError = '[Estimates] Estimate Delete Error',
  SaveEstimates = '[Estimates] Save Estimates',
  SaveEstimatesError = '[Estimates] Save Estimates Error',
  EstimatesSaved = '[Estimates] Estimates Saved',
  EstimatesSavedError = '[Estimates] Estimates Saved Error',
  EstimatesUpdated = '[Estimates] Estimates Updated',
  EditEstimate = '[Estimates] Edit Estimate',
  EditEstimateError = '[Estimates] Edit Estimate Error',
  EstimateEdited = '[Estimates] Estimate Edited',
  EstimateEditedError = '[Estimates] Estimate Edited Error',
  DuplicateEstimate = '[Estimates] Duplicate Estimate',
  DuplicateEstimateError = '[Estimates] Duplicate Estimate Error',
  EstimateDuplicated = '[Estimates] Estimate Duplicated',
  LoadEstimate = '[Estimates] Load Estimate',
  LoadEstimateSuccess = '[Estimates] Load Estimate Success',
  LoadEstimateError = '[Estimates] Load Estimate Error',
  EstimateLaborUpdated = '[Estimates] Estimate Labor Updated',
  CreateEstimateLaborUpdated = 'CreateEstimateLaborUpdated',
  SelectPhysicalDrawing = '[Estimates] Select Physical Drawing',
  FetchThumbNails = '[Estimates]  FetchThumbNails',
  ThumbNailsLoaded = '[Estimates] ThumbNailsLoaded',
  EditEstimateStatus = '[Estimates] EditEstimateStatus',
  ClearSelectedEstimate = '[Estimates] Clear Selected Estimate',
  ChangeLaborSavingStatus = '[Estimates] Change Labor Saving Status',
  LaborUnitsChanged = '[Estimates] Labor Units Changed',
  RevertEditedEstimateLaborUnits = '[Estimates] Revert Edited Estimate Labor Units',
  DeleteAllEstimatesForProject = '[Estimates] Delete All Estimates for Project',
  DeleteAllEstimatesForProjectSuccess = '[Estimates] Delete All Estimates for Project Success',
  DeleteAllEstimatesForProjectError = '[Estimates] Delete All Estimates for Project Error'
}
export class ApiErrorEstimates implements Action {
  readonly type = EstimatesActionTypes.ApiErrorEstimates;
  constructor(public payload: any) {}
}

export class LoadEstimates implements Action {
  readonly type = EstimatesActionTypes.LoadEstimates;
  constructor(public isNewEstimatesFeatureEnabled: boolean) {}
}

export class FetchThumbNails implements Action {
  readonly type = EstimatesActionTypes.FetchThumbNails;
  constructor(public payload: string[]) {}
}

export class ThumbNailsLoaded implements Action {
  readonly type = EstimatesActionTypes.ThumbNailsLoaded;
  constructor(public payload: DrawingView[]) {}
}

export class EstimatesLoaded implements Action {
  readonly type = EstimatesActionTypes.EstimatesLoaded;
  constructor(public payload: Estimate[]) {}
}

export class EstimateFirstDrawingLoaded implements Action {
  readonly type = EstimatesActionTypes.EstimateFirstDrawingLoaded;
  constructor(public drawing: { estimateId: string; thumbnailPath: string; rotation: number }) {}
}

export class EstimatesLoadError implements Action {
  readonly type = EstimatesActionTypes.EstimatesLoadError;
  constructor(public payload: any) {}
}

export class CreateEstimate implements Action {
  readonly type = EstimatesActionTypes.CreateEstimate;
  constructor(
    public estimate: Estimate,
    public featureScheduleItems: boolean,
    public isNewEstimatesFeatureEnabled: boolean
  ) {}
}

export class EstimateCreateError implements Action {
  readonly type = EstimatesActionTypes.EstimateCreateError;
  constructor(public payload: any) {}
}

export class EstimateCreated implements Action {
  readonly type = EstimatesActionTypes.EstimateCreated;
  constructor(public payload: Estimate) {}
}

export class EstimateSelected implements Action {
  readonly type = EstimatesActionTypes.EstimateSelected;
  constructor(public id: string) {} //id is the guid of the estimate record vs estimate.estimateId
}

export class EstimateDelete implements Action {
  readonly type = EstimatesActionTypes.EstimateDelete;
  constructor(public id: string, public isNewEstimatesFeatureEnabled: boolean) {}
}

export class EstimateDeleted implements Action {
  readonly type = EstimatesActionTypes.EstimateDeleted;
  constructor(public id: string) {}
}

export class EstimateSelectedError implements Action {
  readonly type = EstimatesActionTypes.EstimateSelectedError;
  constructor(public payload: any) {}
}

export class EstimateDeleteError implements Action {
  readonly type = EstimatesActionTypes.EstimateDeleteError;
  constructor(public payload: any) {}
}

export class EstimatesSaved implements Action {
  readonly type = EstimatesActionTypes.EstimatesSaved;
}

export class EstimatesSavedError implements Action {
  readonly type = EstimatesActionTypes.EstimatesSavedError;
  constructor(public payload: any) {}
}

export class EstimatesUpdated implements Action {
  readonly type = EstimatesActionTypes.EstimatesUpdated;
  constructor(public updatedEstimates: Estimate[]) {}
}

export class EditEstimate implements Action {
  readonly type = EstimatesActionTypes.EditEstimate;
  constructor(public payload: Estimate, public featureScheduleItems: boolean, public isNewEstimatesFeatureEnabled: boolean) {}
}

export class EditEstimateError implements Action {
  readonly type = EstimatesActionTypes.EditEstimateError;
  constructor(public payload: any) {}
}

export class EstimateEdited implements Action {
  readonly type = EstimatesActionTypes.EstimateEdited;
  constructor(public payload: Estimate) {}
}

export class DuplicateEstimate implements Action {
  readonly type = EstimatesActionTypes.DuplicateEstimate;
  constructor(public payload: DuplicateEstimateViewModel, public isNewEstimatesFeatureEnabled: boolean) {}
}

export class EstimateDuplicated implements Action {
  readonly type = EstimatesActionTypes.EstimateDuplicated;
  constructor(public payload: DuplicateEstimateViewModel, public duplicateEstimate: Estimate) {}
}
export class DuplicateEstimateError implements Action {
  readonly type = EstimatesActionTypes.DuplicateEstimateError;
  constructor(public payload: any) {}
}

export class LoadEstimate implements Action {
  readonly type = EstimatesActionTypes.LoadEstimate;
  constructor(public payload: string) {}
}

export class LoadEstimateSuccess implements Action {
  readonly type = EstimatesActionTypes.LoadEstimateSuccess;
  constructor(public payload: Estimate) {}
}

export class LoadEstimateError implements Action {
  readonly type = EstimatesActionTypes.LoadEstimateError;
  constructor(public payload: any) {}
}

export class SelectPhysicalDrawing implements Action {
  readonly type = EstimatesActionTypes.SelectPhysicalDrawing;
  constructor(public drawingId: string) {}
}

export class EditEstimateStatus implements Action {
  readonly type = EstimatesActionTypes.EditEstimateStatus;
  constructor(public payload: Estimate, public featureScheduleItems: boolean, public isNewEstimatesFeatureEnabled: boolean) {}
}

export class ClearSelectedEstimate implements Action {
  readonly type = EstimatesActionTypes.ClearSelectedEstimate;
  constructor() {}
}
export class ChangeLaborSavingStatus implements Action {
  readonly type = EstimatesActionTypes.ChangeLaborSavingStatus;
  constructor(public payload: boolean) {}
}

export class LaborUnitsChanged implements Action {
  readonly type = EstimatesActionTypes.LaborUnitsChanged;
  constructor(public payload: Estimate, public oldLaborUnits: LaborUnits) {}
}

export class RevertEditedEstimateLaborUnits implements Action {
  readonly type = EstimatesActionTypes.RevertEditedEstimateLaborUnits;
  constructor(public payload: Estimate, public featureScheduleItems: boolean, public isNewEstimatesFeatureEnabled: boolean) {}
}

export class DeleteAllEstimatesForProject implements Action {
  readonly type = EstimatesActionTypes.DeleteAllEstimatesForProject;
  constructor(public projectId: string) {}
}

export class DeleteAllEstimatesForProjectSuccess implements Action {
  readonly type = EstimatesActionTypes.DeleteAllEstimatesForProjectSuccess;
  constructor(public projectId: string) {}
}

export class DeleteAllEstimatesForProjectError implements Action {
  readonly type = EstimatesActionTypes.DeleteAllEstimatesForProjectError;
  constructor(public payload: any) {}
}

export type EstimatesAction =
  | ApiErrorEstimates
  | LoadEstimates
  | LoadEstimate
  | CreateEstimate
  | EstimateCreated
  | EstimateSelected
  | EstimateDelete
  | EstimateDeleted
  | EstimatesLoaded
  | EstimateFirstDrawingLoaded
  | EstimatesLoadError
  | EstimateCreateError
  | EstimateSelectedError
  | EstimatesSaved
  | EstimatesSavedError
  | EstimatesUpdated
  | EditEstimate
  | EditEstimateError
  | EstimateEdited
  | DuplicateEstimate
  | DuplicateEstimateError
  | EstimateDuplicated
  | LoadEstimateSuccess
  | SelectPhysicalDrawing
  | FetchThumbNails
  | ThumbNailsLoaded
  | EditEstimateStatus
  | ClearSelectedEstimate
  | ChangeLaborSavingStatus
  | LaborUnitsChanged
  | RevertEditedEstimateLaborUnits
  | DeleteAllEstimatesForProject
  | DeleteAllEstimatesForProjectSuccess
  | DeleteAllEstimatesForProjectError;

export const fromEstimatesActions = {
  ApiErrorEstimates,
  LoadEstimates,
  LoadEstimate,
  CreateEstimate,
  EstimateCreated,
  EstimateSelected,
  EstimateDelete,
  EstimateDeleted,
  EstimatesLoaded,
  EstimateFirstDrawingLoaded,
  EstimatesLoadError,
  EstimateCreateError,
  EstimateSelectedError,
  EstimatesSaved,
  EstimatesSavedError,
  EstimatesUpdated,
  EditEstimate,
  EditEstimateError,
  EstimateEdited,
  DuplicateEstimate,
  DuplicateEstimateError,
  EstimateDuplicated,
  LoadEstimateSuccess,
  FetchThumbNails,
  ThumbNailsLoaded,
  EditEstimateStatus,
  ClearSelectedEstimate,
  ChangeLaborSavingStatus,
  LaborUnitsChanged,
  RevertEditedEstimateLaborUnits,
  DeleteAllEstimatesForProject,
  DeleteAllEstimatesForProjectSuccess,
  DeleteAllEstimatesForProjectError
};
