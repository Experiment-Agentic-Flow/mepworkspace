import { Action } from '@ngrx/store';
import { Estimate, DuplicateEstimateViewModel } from './estimates.reducer';

export enum EstimatesActionTypes {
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
  EstimatesSaved = 'Estimates] Estimates Saved',
  EstimatesSavedError = 'Estimates] Estimates Saved Error',
  EditEstimate = '[Estimates] Edit Estimate',
  EditEstimateError = '[Estimates] Edit Estimate Error',
  EstimateEdited = '[Estimates] Estimate Edited',
  EstimateEditedError = '[Estimates] Estimate Edited Error',
  DuplicateEstimate = "[Estimates] Duplicate Estimate",
  DuplicateEstimateError = "[Estimates] Duplicate Estimate Error",
  EstimateDuplicated = "[Estimates] Estimate Duplicated"
}

export class LoadEstimates implements Action {
  readonly type = EstimatesActionTypes.LoadEstimates;
}

export class EstimatesLoaded implements Action {
  readonly type = EstimatesActionTypes.EstimatesLoaded;
  constructor(public payload: Estimate[]) {}
}

export class EstimateFirstDrawingLoaded implements Action {
  readonly type = EstimatesActionTypes.EstimateFirstDrawingLoaded;
  constructor(public drawing: { estimateId: string, thumbnailPath: string }) {}  
}

export class EstimatesLoadError implements Action {
  readonly type = EstimatesActionTypes.EstimatesLoadError;
  constructor(public payload: any) {}
}

export class CreateEstimate implements Action {
  readonly type = EstimatesActionTypes.CreateEstimate;
  constructor(public payload: Estimate) {}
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
  constructor(public id: string) {}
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

// export class SaveEstimates implements Action {
//   readonly type = EstimatesActionTypes.SaveEstimates;
//   constructor(public payload: Estimate[]) {}
// }

// export class SaveEstimatesError implements Action {
//   readonly type = EstimatesActionTypes.SaveEstimatesError;
//   constructor(public payload: any) {}
// }


export class EstimatesSaved implements Action {
  readonly type = EstimatesActionTypes.EstimatesSaved;
}

export class EstimatesSavedError implements Action {
  readonly type = EstimatesActionTypes.EstimatesSavedError;
  constructor(public payload: any) {}
}

export class EditEstimate implements Action {
  readonly type = EstimatesActionTypes.EditEstimate;
  constructor(public payload: Estimate) {}
}

export class EditEstimateError implements Action {
  readonly type = EstimatesActionTypes.EditEstimateError;
  constructor(public payload: any) {}
}


export class EstimateEdited implements Action {
  readonly type = EstimatesActionTypes.EstimateEdited;
}

export class EstimateEditedError implements Action {
  readonly type = EstimatesActionTypes.EstimateEditedError;
  constructor(public payload: any) {}
}

export class DuplicateEstimate implements Action {
  readonly type = EstimatesActionTypes.DuplicateEstimate;
  constructor(public payload: DuplicateEstimateViewModel) {}
}

export class EstimateDuplicated implements Action {
  readonly type = EstimatesActionTypes.EstimateDuplicated;
  constructor(public payload: DuplicateEstimateViewModel, public duplicateEstimate: Estimate) {}
}
export class DuplicateEstimateError implements Action {
  readonly type = EstimatesActionTypes.DuplicateEstimateError;
  constructor(public payload: any) {}
}

export type EstimatesAction =
  | LoadEstimates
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
  // | SaveEstimates
  // | SaveEstimatesError
  | EstimatesSaved
  | EstimatesSavedError
  | EditEstimate
  | EditEstimateError 
  | EstimateEdited
  | EstimateEditedError
  | DuplicateEstimate
  | DuplicateEstimateError
  | EstimateDuplicated
   ;

export const fromEstimatesActions = {
  LoadEstimates,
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
  // SaveEstimates,
  // SaveEstimatesError,
  EstimatesSaved,
  EstimatesSavedError,
  EditEstimate,
  EditEstimateError,
  EstimateEdited,
  EstimateEditedError,
  DuplicateEstimate,
  DuplicateEstimateError,
  EstimateDuplicated
};
