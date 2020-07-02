import { Action } from '@ngrx/store';
import { Estimate, DuplicateEstimateViewModel, estimateStatus } from '../models';
import { DrawingView, UniqueTakeoffs } from '@hcworkspace/data-models/estimate-models';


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
  EstimatesSaved = 'Estimates] Estimates Saved',
  EstimatesSavedError = 'Estimates] Estimates Saved Error',
  EditEstimate = '[Estimates] Edit Estimate',
  EditEstimateError = '[Estimates] Edit Estimate Error',
  EstimateEdited = '[Estimates] Estimate Edited',
  EstimateEditedError = '[Estimates] Estimate Edited Error',
  DuplicateEstimate = "[Estimates] Duplicate Estimate",
  DuplicateEstimateError = "[Estimates] Duplicate Estimate Error",
  EstimateDuplicated = "[Estimates] Estimate Duplicated",
  LoadEstimate = '[Estimates] Load Estimate',
  LoadEstimateSuccess = '[Estimates] Load Estimate Success',
  LoadEstimateError = '[Estimates] Load Estimate Error',
  EstimateLaborUpdated = '[Estimates] Estimate Labor Updated',
  CreateEstimateLaborUpdated = "CreateEstimateLaborUpdated",
  SelectPhysicalDrawing = '[Estimates] Select Physical Drawing',
  FetchThumbNails = "[Estimates]  FetchThumbNails",
  ThumbNailsLoaded = "[Estimates] ThumbNailsLoaded",
  LoadUniqueLuckinsTakeoffItems = "[Estimates] Load Unique Luckins Takeoff Items",
  UniqueLuckinsTakeoffItemsLoaded = "[Estimates] Unique Luckins Takeoff Items Loaded",
  AddNewLuckinsTakeoffItem = "[Estimates] Add New Luckins Takeoff Item",
  NewLuckinsTakeoffItemAdded = "[Estimates] New Luckins Takeoff Item Added",
  TransferWonEstimate = "[Estimates] TransferWonEstimate",
  EstimateTransferError = "[Estimates] EstimateTransferError",
  ReloadEstimate = "[Estimates] ReloadEstimate",
  EditEstimateStatus = "[Estimates] EditEstimateStatus",
  LoadEstimateFinalPricing = '[Estimates] Load Estimate Final Pricing',
  EstimateFinalPricingLoaded = '[Estimates] Estimate Final Pricing Loaded'
}
export class ApiErrorEstimates implements Action {
  readonly type = EstimatesActionTypes.ApiErrorEstimates;
  constructor(public payload: any) { }
}

export class LoadEstimates implements Action {
  readonly type = EstimatesActionTypes.LoadEstimates;
}

export class FetchThumbNails implements Action {
  readonly type = EstimatesActionTypes.FetchThumbNails;
  constructor(public payload: string[]) { }
}

export class ThumbNailsLoaded implements Action {
  readonly type = EstimatesActionTypes.ThumbNailsLoaded;
  constructor(public payload: DrawingView[]) { }
}

export class LoadUniqueLuckinsTakeoffItems implements Action {
  readonly type = EstimatesActionTypes.LoadUniqueLuckinsTakeoffItems;
  constructor(public estimateId: string) { }
}

export class UniqueLuckinsTakeoffItemsLoaded implements Action {
  readonly type = EstimatesActionTypes.UniqueLuckinsTakeoffItemsLoaded;
  constructor(public uniqueLuckinsTakeoffItems: UniqueTakeoffs[]) { }
}

export class AddNewLuckinsTakeoffItem implements Action {
  readonly type = EstimatesActionTypes.AddNewLuckinsTakeoffItem;
  constructor(public takeoffItem: UniqueTakeoffs) { }
}

export class EstimateLaborUpdated implements Action {
  readonly type = EstimatesActionTypes.EstimateLaborUpdated;
}

export class EstimatesLoaded implements Action {
  readonly type = EstimatesActionTypes.EstimatesLoaded;
  constructor(public payload: Estimate[]) { }
}

export class EstimateFirstDrawingLoaded implements Action {
  readonly type = EstimatesActionTypes.EstimateFirstDrawingLoaded;
  constructor(public drawing: { estimateId: string, thumbnailPath: string, rotation: number }) { }
}

export class EstimatesLoadError implements Action {
  readonly type = EstimatesActionTypes.EstimatesLoadError;
  constructor(public payload: any) { }
}

export class CreateEstimate implements Action {
  readonly type = EstimatesActionTypes.CreateEstimate;
  constructor(public payload: Estimate) { }
}

export class EstimateCreateError implements Action {
  readonly type = EstimatesActionTypes.EstimateCreateError;
  constructor(public payload: any) { }
}

export class EstimateCreated implements Action {
  readonly type = EstimatesActionTypes.EstimateCreated;
  constructor(public payload: Estimate) { }
}

export class EstimateSelected implements Action {
  readonly type = EstimatesActionTypes.EstimateSelected;
  constructor(public id: string) { } //id is the guid of the estimate record vs estimate.estimateId
}

export class EstimateDelete implements Action {
  readonly type = EstimatesActionTypes.EstimateDelete;
  constructor(public id: string) { }
}

export class EstimateDeleted implements Action {
  readonly type = EstimatesActionTypes.EstimateDeleted;
  constructor(public id: string) { }
}

export class EstimateSelectedError implements Action {
  readonly type = EstimatesActionTypes.EstimateSelectedError;
  constructor(public payload: any) { }
}

export class EstimateDeleteError implements Action {
  readonly type = EstimatesActionTypes.EstimateDeleteError;
  constructor(public payload: any) { }
}

export class EstimatesSaved implements Action {
  readonly type = EstimatesActionTypes.EstimatesSaved;
}

export class EstimatesSavedError implements Action {
  readonly type = EstimatesActionTypes.EstimatesSavedError;
  constructor(public payload: any) { }
}

export class EditEstimate implements Action {
  readonly type = EstimatesActionTypes.EditEstimate;
  constructor(public payload: Estimate) { }
}

export class EditEstimateError implements Action {
  readonly type = EstimatesActionTypes.EditEstimateError;
  constructor(public payload: any) { }
}

export class EstimateEdited implements Action {
  readonly type = EstimatesActionTypes.EstimateEdited;
  constructor(public payload: Estimate) { }
}

export class EstimateEditedError implements Action {
  readonly type = EstimatesActionTypes.EstimateEditedError;
  constructor(public payload: any) { }
}

export class DuplicateEstimate implements Action {
  readonly type = EstimatesActionTypes.DuplicateEstimate;
  constructor(public payload: DuplicateEstimateViewModel) { }
}

export class EstimateDuplicated implements Action {
  readonly type = EstimatesActionTypes.EstimateDuplicated;
  constructor(public payload: DuplicateEstimateViewModel, public duplicateEstimate: Estimate) { }
}
export class DuplicateEstimateError implements Action {
  readonly type = EstimatesActionTypes.DuplicateEstimateError;
  constructor(public payload: any) { }
}

export class LoadEstimate implements Action {
  readonly type = EstimatesActionTypes.LoadEstimate;
  constructor(public payload: string) { }
}

export class LoadEstimateSuccess implements Action {
  readonly type = EstimatesActionTypes.LoadEstimateSuccess;
  constructor(public payload: Estimate) { }
}

export class LoadEstimateError implements Action {
  readonly type = EstimatesActionTypes.LoadEstimateError;
  constructor(public payload: any) { }
}

export class SelectPhysicalDrawing implements Action {
  readonly type = EstimatesActionTypes.SelectPhysicalDrawing;
  constructor(public drawingId: string) {}
}

export class NewLuckinsTakeoffItemAdded implements Action {
  readonly type = EstimatesActionTypes.NewLuckinsTakeoffItemAdded;
  constructor(public takeoffItem: UniqueTakeoffs) {}
}

export class TransferWonEstimate implements Action {
  readonly type = EstimatesActionTypes.TransferWonEstimate;
  constructor(public estimate: Estimate, public previousStatus: estimateStatus) {}
}

export class EstimateTransferError implements Action {
  readonly type = EstimatesActionTypes.EstimateTransferError;
  constructor(public payload: any, public estimate: Estimate) {}
}

export class ReloadEstimate implements Action {
  readonly type = EstimatesActionTypes.ReloadEstimate;
  constructor(public estimate: Estimate) {}
}

export class EditEstimateStatus implements Action {
  readonly type = EstimatesActionTypes.EditEstimateStatus;
  constructor(public payload: Estimate) { }
}

export class LoadEstimateFinalPricing implements Action {
  readonly type = EstimatesActionTypes.LoadEstimateFinalPricing;
  constructor(public payload: any) { }
}

export class EstimateFinalPricingLoaded implements Action {
  readonly type = EstimatesActionTypes.EstimateFinalPricingLoaded;
  constructor(public payload: boolean, public estimateId: any) { }
}
export type EstimatesAction =
  ApiErrorEstimates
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
  | EditEstimate
  | EditEstimateError
  | EstimateEdited
  | EstimateEditedError
  | DuplicateEstimate
  | DuplicateEstimateError
  | EstimateDuplicated
  | LoadEstimateSuccess
  | EstimateLaborUpdated
  | SelectPhysicalDrawing
  | FetchThumbNails
  | ThumbNailsLoaded
  | LoadUniqueLuckinsTakeoffItems
  | UniqueLuckinsTakeoffItemsLoaded
  | AddNewLuckinsTakeoffItem
  | NewLuckinsTakeoffItemAdded
  | TransferWonEstimate
  | EstimateTransferError
  | ReloadEstimate
  | EditEstimateStatus
  | LoadEstimateFinalPricing
  | EstimateFinalPricingLoaded;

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
  EditEstimate,
  EditEstimateError,
  EstimateEdited,
  EstimateEditedError,
  DuplicateEstimate,
  DuplicateEstimateError,
  EstimateDuplicated,
  LoadEstimateSuccess,
  EstimateLaborUpdated,
  FetchThumbNails,
  ThumbNailsLoaded,
  LoadUniqueLuckinsTakeoffItems,
  UniqueLuckinsTakeoffItemsLoaded,
  AddNewLuckinsTakeoffItem,
  NewLuckinsTakeoffItemAdded,
  TransferWonEstimate,
  EstimateTransferError,
  ReloadEstimate,
  EditEstimateStatus,
  LoadEstimateFinalPricing,
  EstimateFinalPricingLoaded
};
