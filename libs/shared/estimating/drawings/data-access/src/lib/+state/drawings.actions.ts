import { Scale, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  Drawing,
  DrawingOverlay,
  Legend,
  Page,
  TransformMatrix,
  UploadRequest,
  UploadRequestResponse,
} from '@hcworkspace/shared/estimating/drawings/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Action } from '@ngrx/store';

export enum DrawingsActionTypes {
  // This action is dispatched by ngrx on boostrap
  EffectsInit = '@ngrx/effects/init',
  DrawingEffectsInit = '[Drawings] Init',
  LoadDrawings = '[Drawings] Load Drawings',
  BeginConversion = '[Drawings] Begin Conversion',
  BeginConversionError = '[Drawings] Begin Conversion Error',
  BeginConversionSuccess = '[Drawings] Begin Conversion Success',
  SaveDocumentToConvert = '[Drawings] Save Document To Convert',
  SaveDocumentToConvertError = '[Drawings] Save Document To Convert Error',
  ConvertDrawingError = '[Drawings] Convert Drawing Error',
  ConvertDrawingSuccess = '[Drawings] Convert Drawing Success',
  DrawingCreated = '[Drawings] Convert Page Success',
  DrawingLoaded = '[Drawings] Drawing Loaded',
  DrawingsLoaded = '[Drawings] Drawings Loaded',
  DrawingsLoadError = '[Drawings] Drawings Load Error',
  SelectDrawing = '[Drawings] Select Drawing',
  ClearSelectedDrawing = '[Drawings] Clear Selected Drawing',
  ClearDrawings = '[Drawings] Clear Drawings',
  DeleteDrawing = '[Drawings] Delete Drawing',
  DrawingDeleted = '[Drawings] Drawing Deleted',
  DeleteDrawingError = '[Drawings] Delete Drawing Error',
  DeleteDrawingSuccess = '[Drawings] Delete Drawing Success',
  DeleteDrawings = '[Drawings] Delete Drawings',
  DeleteDrawingsError = '[Drawings] Delete Drawings Error',
  DeleteDrawingsSuccess = '[Drawings] Delete Drawings Success',

  NextDrawing = '[Drawings] Display Next Drawing',
  NextDrawingSuccess = '[Drawings] Display Next Drawing Success',
  PreviousDrawing = '[Drawings] Display Previous Drawing',
  PreviousDrawingSuccess = '[Drawings] Display Previous Drawing Success',
  SelectPreviouslySelectedDrawing = '[Drawings] Select Previously Selected Drawing',
  SelectNextSelectedDrawing = '[Drawings] Select Next Selected Drawing',

  UpdateCustomerForDrawingsOfEstimate = '[Drawings] Update Customer for Drawings of Estimate',
  UpdateCustomerForDrawingsOfEstimateSuccess = '[Drawings] Update Customer for Drawings of Estimate Success',
  UpdateCustomerForDrawingsOfEstimateError = '[Drawings] Update Customer for Drawings of Estimate Error',

  SwapDrawings = '[Drawings] Swap Drawings',
  SwapDrawingsSuccess = '[Drawings] Swap Drawings Success',
  SwapDrawingsError = '[Drawings] Swap Drawings Error',
  EditDrawingName = '[Drawings] Edit Drawing Name',
  EditDrawingNameSuccess = '[Drawings] Edit Drawing Name Success',
  EditDrawingNameError = '[Drawings] Edit Drawing Name Error',
  EditDrawingScale = '[Drawings] Edit Drawing Scale',
  EditDrawingScaleSuccess = '[Drawings] Edit Drawing Scale Success',
  EditDrawingScaleError = '[Drawings] Edit Drawing Scale Error',
  EditMultipleDrawingsScale = '[Drawings] Edit Multiple Drawings Scale',
  EditMultipleDrawingsScaleSuccess = '[Drawings] Edit Multiple Drawings Scale Success',
  EditMultipleDrawingsScaleError = '[Drawings] Edit Multiple Drawings Scale Error',
  EditDrawingOrder = '[Drawings] Edit Drawing Order',
  EditDrawingOrderSuccess = '[Drawings] Edit Drawing Order Success',
  EditDrawingOrderError = '[Drawings] Edit Drawing Order Error',
  EditDrawingRotation = '[Drawings] Edit Drawing Rotation',
  EditDrawingRotationSuccess = '[Drawings] Edit Drawing Rotation Success',
  EditDrawingRotationError = '[Drawings] Revert Drawing Scale Rotation',
  SelectDrawingIds = '[Drawings] Select Multiple Drawing Ids',
  ClearSelectedDrawingIds = '[Drawings] Clear Selected Drawing Ids',

  // Drawing Scales TODO verify this goes here and not somewhere else
  LoadDrawingScales = '[Drawing Scales] Load Scales',
  DrawingScalesLoaded = '[Drawing Scales] Scales Loaded',
  DrawingScalesLoadError = '[Drawing Scales] Scales Load Error',
  SelectDrawingScale = '[Drawing Scales] Select Drawing Scale',
  SetCalibratedDrawingScale = '[Drawing Scales] Calibrated Drawing Scale Set',
  SaveCalibratedDrawingScale = '[Drawing Scales] Save Calibrated Drawing Scale',
  CalibratedScaleSaved = '[Drawing Scales] Calibrated Scale Saved',
  SaveCalibratedDrawingScaleError = '[Drawing Scales] Revert Calibrated Drawing Scale Error',

  SaveLegend = '[Drawings] Save Legend',
  SaveLegendSuccess = '[Drawings] Save Legend Success',
  SaveLegendError = '[Drawings] Save Legend Error',

  RestoreDrawing = '[Drawings] Restore Drawing',
  RestoreDrawingSuccess = '[Drawings] Restore Drawing Success',
  RestoreDrawingError = '[Drawings] Restore Drawing Error',

  // Drawing Scales TODO verify this goes here and not somewhere else
  UnitsOfMeasurementLoaded = '[Drawing UoM] UoM Loaded',
  ActiveEstimateChanged = '[Drawings] Active Estimate Changed',

  // Serverless Conversion Actions
  RequestUploadDrawingBatch = '[Drawings] Request a batch of upload urls',
  RequestUploadDrawingBatchError = '[Drawings] Error Requesting a batch of upload urls',

  UploadDrawing = '[Drawings] Upload New Drawing',
  UploadDrawingError = '[Drawings] Upload Drawing Error',
  UploadDrawingSuccess = '[Drawings] Upload Drawing Success',

  QueryUploadedDrawings = '[Drawings] Query Uploaded Drawings',
  QueryUploadedDrawingsError = '[Drawings] Query Uploaded Drawings Error',
  QueryUploadedDrawingsSuccess = '[Drawings] Query Uploaded Drawings Success',

  EditDrawingStatus = '[Drawings] Edit Drawing Status',
  EditDrawingStatusSuccess = '[Drawings] Edit Drawing Status Success',
  EditDrawingStatusError = '[Drawings] Edit Drawing Status Error',

  RefreshDrawings = '[Drawings] Refresh Drawings',
  LowPriorityRefreshDrawings = '[Drawings] Low Priority Refresh Drawings',
  RefreshDrawingsSuccess = '[Drawings] Refresh Drawings Success',

  GetDrawingsWithAnnotations = '[Drawings] Get Drawings With Annotations',
  GetDrawingsWithAnnotationsSuccess = '[Drawings] Get Drawings With Annotations Success',
  GetDrawingsWithAnnotationsError = '[Drawings] Get Drawings With Annotations Error',

  SetDrawingHasAnnotations = '[Drawings] Set Drawing Has Annotations',
  SetDrawingHasNoAnnotations = '[Drawings] Set Drawing Has No Annotations',

  DownloadDrawings = '[Drawings] Download Drawings',
  DownloadDrawingsSuccess = '[Drawings] Download Drawings Success',
  DownloadDrawingsError = '[Drawings] Download Drawings Error',
  SortDrawings = '[Drawings] Sort Drawings',

  DownloadDrawingWithAnnotations = '[Drawings] Download Drawing With Annotations',
  DownloadDrawingWithAnnotationsSuccess = '[Drawings] Download Drawing With Annotations Success',
  DownloadActiveDrawingError = '[Drawings] Download Drawing With Annotations Error',

  SetDrawingsListFilterText = '[Drawings] Set Drawing List Filter Text',

  SaveDrawingOverlay = '[Drawings] Save Drawing Overlay',
  SaveDrawingOverlaySuccess = '[Drawings] Save Drawing Overlay Success',
  SaveDrawingOverlayError = '[Drawings] Save Drawing Overlay Error',

  ReplaceDrawingOverlay = '[Drawings] Replace Drawing Overlay',
  ReplaceDrawingOverlaySuccess = '[Drawings] Replace Drawing Overlay Success',
  ReplaceDrawingOverlayError = '[Drawings] Replace Drawing Overlay Error',

  UpdateDrawingOverlay = '[Drawings] Update Drawing Overlay',
  UpdateDrawingOverlaySuccess = '[Drawings] Update Drawing Overlay Success',
  UpdateDrawingOverlayError = '[Drawings] Update Drawing Overlay Error',

  SaveAndSwapDrawingOverlay = '[Drawings] Copy Annotations Save Drawing Overlay',
  SaveAndSwapDrawingOverlaySuccess = '[Drawings] Copy Annotations Save Drawing Overlay Success',
  SaveAndSwapDrawingOverlayError = '[Drawings] Copy Annotations Save Drawing Overlay Error',

  GetDrawingOverlays = '[Drawings] Get Drawing Overlays',
  GetDrawingOverlaysSuccess = '[Drawings] Get Drawing Overlays Success',
  GetDrawingOverlaysError = '[Drawings] Get Drawing Overlays Error',

  DeleteDrawingOverlay = '[Drawings] Delete Drawing Overlay',
  DeleteDrawingOverlaySuccess = '[Drawings] Delete Drawing Overlay Success',
  DeleteDrawingOverlayError = '[Drawings] Delete Drawing Overlay Error',

  DownloadDrawingOverlay = '[Drawings] Download Drawing Overlay',
  DownloadDrawingOverlaySuccess = '[Drawings] Download Drawing Overlay Success',
  DownloadDrawingOverlayError = '[Drawings] Download Drawing Overlay Error',

  DownloadMultipleDrawingOverlays = '[Drawings] Download Multiple Drawing Overlays',
  DownloadMultipleDrawingOverlaysSuccess = '[Drawings] Download Multiple Drawing Overlays Success',
  DownloadMultipleDrawingOverlaysError = '[Drawings] Download Multiple Drawing Overlays Error'
}

// This action is dispatched by ngrx on boostrap
export class EffectsInit implements Action {
  readonly type = DrawingsActionTypes.EffectsInit;
}

export class LoadDrawings implements Action {
  readonly type = DrawingsActionTypes.LoadDrawings;
  constructor(public estimateId: string) {}
}

export class BeginConversion implements Action {
  readonly type = DrawingsActionTypes.BeginConversion;
  constructor(public originalFileName: string, public estimateId: string, public drawingId: string) {}
}

export class BeginConversionSuccess implements Action {
  readonly type = DrawingsActionTypes.BeginConversionSuccess;
  constructor(public drawingId: string) {}
}

export class BeginConversionError implements Action {
  readonly type = DrawingsActionTypes.BeginConversionError;
  constructor(public error, public drawingId: string) {}
}

export class SaveDocumentToConvert implements Action {
  readonly type = DrawingsActionTypes.SaveDocumentToConvert;
  constructor(public fileName: string, public estimateId: string, public drawingId: string) {}
}

export class SaveDocumentToConvertError implements Action {
  readonly type = DrawingsActionTypes.SaveDocumentToConvertError;
  constructor(public error, public fileName: string, public estimateId: string, public drawingId: string) {}
}

export class ConvertDrawingError implements Action {
  readonly type = DrawingsActionTypes.ConvertDrawingError;
  constructor(public error, public convertId, public filename) {}
}

export class ConvertDrawingSuccess implements Action {
  readonly type = DrawingsActionTypes.ConvertDrawingSuccess;

  constructor(public convertId: string) {}
}

export class DrawingCreated implements Action {
  readonly type = DrawingsActionTypes.DrawingCreated;
  constructor(public drawingId: string, public estimateId: string, public isFileConverted: boolean) {}
}

export class DrawingsLoadError implements Action {
  readonly type = DrawingsActionTypes.DrawingsLoadError;
  constructor(public payload: any) {}
}

export class DrawingsLoaded implements Action {
  readonly type = DrawingsActionTypes.DrawingsLoaded;
  constructor(public payload: Drawing[]) {}
}
export class GetDrawingsWithAnnotations implements Action {
  readonly type = DrawingsActionTypes.GetDrawingsWithAnnotations;
  constructor(public payload: string) {}
}
export class GetDrawingsWithAnnotationsSuccess implements Action {
  readonly type = DrawingsActionTypes.GetDrawingsWithAnnotationsSuccess;
  constructor(public drawingIds: string[]) {}
}

export class SetDrawingHasAnnotations implements Action {
  readonly type = DrawingsActionTypes.SetDrawingHasAnnotations;
  constructor(public drawingId: string) {}
}

export class SetDrawingHasNoAnnotations implements Action {
  readonly type = DrawingsActionTypes.SetDrawingHasNoAnnotations;
  constructor(public drawingId: string) {}
}

export class GetDrawingsWithAnnotationsError implements Action {
  readonly type = DrawingsActionTypes.GetDrawingsWithAnnotationsError;
  constructor() {}
}

export class SelectDrawing implements Action {
  readonly type = DrawingsActionTypes.SelectDrawing;
  constructor(public drawingId: string) {}
}

export class ClearSelectedDrawing implements Action {
  readonly type = DrawingsActionTypes.ClearSelectedDrawing;
  constructor() {}
}

export class ClearDrawings implements Action {
  readonly type = DrawingsActionTypes.ClearDrawings;
  constructor() {}
}

export class DeleteDrawing implements Action {
  readonly type = DrawingsActionTypes.DeleteDrawing;
  constructor(public drawingId: string) {}
}

export class DeleteDrawingSuccess implements Action {
  readonly type = DrawingsActionTypes.DeleteDrawingSuccess;
  constructor(public drawingId: string) {}
}
export class DeleteDrawings implements Action {
  readonly type = DrawingsActionTypes.DeleteDrawings;
  constructor(public drawingIds: string[]) {}
}
export class DeleteDrawingsError implements Action {
  readonly type = DrawingsActionTypes.DeleteDrawingsError;
  constructor() {}
}

export class DeleteDrawingsSuccess implements Action {
  readonly type = DrawingsActionTypes.DeleteDrawingsSuccess;
  constructor(public drawingIds: string[]) {}
}

export class NextDrawing implements Action {
  readonly type = DrawingsActionTypes.NextDrawing;
  constructor() {}
}

export class NextDrawingSuccess implements Action {
  readonly type = DrawingsActionTypes.NextDrawingSuccess;
  constructor(public drawingId: string) {}
}

export class PreviousDrawing implements Action {
  readonly type = DrawingsActionTypes.PreviousDrawing;
}
export class SelectPreviouslySelectedDrawing implements Action {
  readonly type = DrawingsActionTypes.SelectPreviouslySelectedDrawing;
  constructor() {}
}

export class SelectNextSelectedDrawing implements Action {
  readonly type = DrawingsActionTypes.SelectNextSelectedDrawing;
  constructor() {}
}

export class PreviousDrawingSuccess implements Action {
  readonly type = DrawingsActionTypes.PreviousDrawingSuccess;
  constructor(public drawingId: string) {}
}

export class UpdateCustomerForDrawingsOfEstimate implements Action {
  readonly type = DrawingsActionTypes.UpdateCustomerForDrawingsOfEstimate;
  constructor(public estimateId: string) {}
}

export class UpdateCustomerForDrawingsOfEstimateSuccess implements Action {
  readonly type = DrawingsActionTypes.UpdateCustomerForDrawingsOfEstimateSuccess;
  constructor(public estimateId: string, public drawingsUpdatedCount: number) {}
}

export class UpdateCustomerForDrawingsOfEstimateError implements Action {
  readonly type = DrawingsActionTypes.UpdateCustomerForDrawingsOfEstimateError;
  constructor(public error: any, public estimateId: string) {}
}

export class EditDrawingName implements Action {
  readonly type = DrawingsActionTypes.EditDrawingName;
  constructor(public drawingId: string, public newName: string, public oldName: string) {}
}

export class EditDrawingNameSuccess implements Action {
  readonly type = DrawingsActionTypes.EditDrawingNameSuccess;
  constructor() {}
}

export class EditDrawingNameError implements Action {
  readonly type = DrawingsActionTypes.EditDrawingNameError;
  constructor(public drawingId: string, public oldName: string) {}
}

export class SwapDrawings implements Action {
  readonly type = DrawingsActionTypes.SwapDrawings;
  constructor(
    public originalDrawingId: string,
    public revisedDrawingId: string,
    public originalDrawingNewName,
    public revisedDrawingMatrix: TransformMatrix
  ) {}
}

export class SwapDrawingsSuccess implements Action {
  readonly type = DrawingsActionTypes.SwapDrawingsSuccess;
  constructor() {}
}

export class SwapDrawingsError implements Action {
  readonly type = DrawingsActionTypes.SwapDrawingsError;
  constructor() {}
}

export class EditDrawingStatus implements Action {
  readonly type = DrawingsActionTypes.EditDrawingStatus;
  constructor(public drawingId: string, public newStatus: number, public oldStatus: number) {}
}

export class EditDrawingStatusSuccess implements Action {
  readonly type = DrawingsActionTypes.EditDrawingStatusSuccess;
  constructor() {}
}
export class EditDrawingStatusError implements Action {
  readonly type = DrawingsActionTypes.EditDrawingStatusError;
  constructor(public drawingId: string, public oldStatus: number) {}
}

export class EditDrawingOrder implements Action {
  readonly type = DrawingsActionTypes.EditDrawingOrder;
  constructor(public id: string, public newValue: number, public oldValue: number) {}
}
export class EditDrawingOrderSuccess implements Action {
  readonly type = DrawingsActionTypes.EditDrawingOrderSuccess;
  constructor() {}
}

export class EditDrawingOrderError implements Action {
  readonly type = DrawingsActionTypes.EditDrawingOrderError;
  constructor(public id: string, public oldValue: number) {}
}

export class EditDrawingRotation implements Action {
  readonly type = DrawingsActionTypes.EditDrawingRotation;
  constructor(public drawingId: string, public newRotation: any, public oldRotation: any) {}
}

export class EditDrawingRotationSuccess implements Action {
  readonly type = DrawingsActionTypes.EditDrawingRotationSuccess;
  constructor() {}
}

export class EditDrawingRotationError implements Action {
  readonly type = DrawingsActionTypes.EditDrawingRotationError;
  constructor(public drawingId: string, public oldRotation: any) {}
}

//TODO verify that drawing scales should be included with drawings or placed somewhere else...
export class EditDrawingScale implements Action {
  readonly type = DrawingsActionTypes.EditDrawingScale;
  constructor(public drawingId: string, public newScale: Scale, public oldScaleId: string) {}
}

export class EditDrawingScaleSuccess implements Action {
  readonly type = DrawingsActionTypes.EditDrawingScaleSuccess;
  constructor() {}
}

export class EditDrawingScaleError implements Action {
  readonly type = DrawingsActionTypes.EditDrawingScaleError;
  constructor(public drawingId: string, public oldScaleId: string) {}
}

export class EditMultipleDrawingsScale implements Action {
  readonly type = DrawingsActionTypes.EditMultipleDrawingsScale;
  constructor(public drawingIds: string[], public newScale: Scale) {}
}

export class EditMultipleDrawingsScaleSuccess implements Action {
  readonly type = DrawingsActionTypes.EditMultipleDrawingsScaleSuccess;
  constructor() {}
}

export class EditMultipleDrawingsScaleError implements Action {
  readonly type = DrawingsActionTypes.EditMultipleDrawingsScaleError;
  constructor() {}
}

export class LoadDrawingScales implements Action {
  readonly type = DrawingsActionTypes.LoadDrawingScales;
  constructor() {}
}

export class DrawingScalesLoaded implements Action {
  readonly type = DrawingsActionTypes.DrawingScalesLoaded;
  constructor(public payload: Scale[]) {}
}

export class DrawingScalesLoadError implements Action {
  readonly type = DrawingsActionTypes.DrawingScalesLoadError;
  constructor(public payload: any) {}
}

export class SelectDrawingScale implements Action {
  readonly type = DrawingsActionTypes.SelectDrawingScale;
  constructor(public scaleId: string) {}
}

export class SetCalibratedDrawingScale implements Action {
  readonly type = DrawingsActionTypes.SetCalibratedDrawingScale;
  constructor(public calibratedScale: Scale) {}
}

export class SaveCalibratedDrawingScale implements Action {
  readonly type = DrawingsActionTypes.SaveCalibratedDrawingScale;
  constructor(public calibratedScale: Scale) {}
}

export class CalibratedScaleSaved implements Action {
  readonly type = DrawingsActionTypes.CalibratedScaleSaved;
  constructor(public calibratedScale: Scale) {}
}

export class SaveCalibratedDrawingScaleError implements Action {
  readonly type = DrawingsActionTypes.SaveCalibratedDrawingScaleError;
  constructor(public payload: any) {}
}

export class SaveLegend implements Action {
  readonly type = DrawingsActionTypes.SaveLegend;
  constructor(public drawingId: string, public legend: Legend) {}
}

export class SaveLegendSuccess implements Action {
  readonly type = DrawingsActionTypes.SaveLegendSuccess;
  constructor(public drawingId: string, public legend: Legend) {}
}

export class SaveLegendError implements Action {
  readonly type = DrawingsActionTypes.SaveLegendError;
  constructor(public error: any, public drawingId: string, public legend: Legend) {}
}

export class RestoreDrawing implements Action {
  readonly type = DrawingsActionTypes.RestoreDrawing;
  constructor(public drawingId: string) {}
}

export class RestoreDrawingSuccess implements Action {
  readonly type = DrawingsActionTypes.RestoreDrawingSuccess;
  constructor(public drawingId: string) {}
}

export class RestoreDrawingError implements Action {
  readonly type = DrawingsActionTypes.RestoreDrawingError;
  constructor(public error: any, public drawingId: string) {}
}

export class UnitsOfMeasurementLoaded implements Action {
  readonly type = DrawingsActionTypes.UnitsOfMeasurementLoaded;
  constructor(public payload: UnitOfMeasure[]) {}
}

// Conversion Serverless
export class RequestUploadDrawingBatch implements Action {
  readonly type = DrawingsActionTypes.RequestUploadDrawingBatch;
  constructor(public requests: UploadRequest) {}
}

export class RequestUploadDrawingBatchError implements Action {
  readonly type = DrawingsActionTypes.RequestUploadDrawingBatchError;
  constructor(public error) {}
}

export class UploadDrawing implements Action {
  readonly type = DrawingsActionTypes.UploadDrawing;
  constructor(public response: UploadRequestResponse[], public files: File[]) {}
}

export class UploadDrawingError implements Action {
  readonly type = DrawingsActionTypes.UploadDrawingError;
  constructor(public error) {}
}

export class UploadDrawingSuccess implements Action {
  readonly type = DrawingsActionTypes.UploadDrawingSuccess;

  constructor(public uploadedList: any[]) {}
}

export class QueryUploadedDrawings implements Action {
  readonly type = DrawingsActionTypes.QueryUploadedDrawings;
  constructor(public conversionId: string, public estimateId: string) {}
}

export class QueryUploadedDrawingsError implements Action {
  readonly type = DrawingsActionTypes.QueryUploadedDrawingsError;
  constructor(public error) {}
}

export class QueryUploadedDrawingsSuccess implements Action {
  readonly type = DrawingsActionTypes.QueryUploadedDrawingsSuccess;

  constructor(public drawingUploadStatus: Page[]) {}
}

export class SelectDrawingIds implements Action {
  readonly type = DrawingsActionTypes.SelectDrawingIds;
  constructor(public drawingIds: string[]) {}
}

export class ClearSelectedDrawingIds implements Action {
  readonly type = DrawingsActionTypes.ClearSelectedDrawingIds;
  constructor() {}
}

export class RefreshDrawings implements Action {
  readonly type = DrawingsActionTypes.RefreshDrawings;
  constructor(public estimateId: string) {}
}

export class LowPriorityRefreshDrawings implements Action {
  readonly type = DrawingsActionTypes.LowPriorityRefreshDrawings;
  constructor(public estimateId: string) {}
}

export class RefreshDrawingsSuccess implements Action {
  readonly type = DrawingsActionTypes.RefreshDrawingsSuccess;
  constructor(public payload: Drawing[]) {}
}

export class DownloadDrawings implements Action {
  readonly type = DrawingsActionTypes.DownloadDrawings;
  constructor(public drawingIds: string[], public estimateName: string = undefined) {}
}

export class DownloadDrawingsSuccess implements Action {
  readonly type = DrawingsActionTypes.DownloadDrawingsSuccess;
}

export class DownloadDrawingsError implements Action {
  readonly type = DrawingsActionTypes.DownloadDrawingsError;
}

export class DownloadDrawingWithAnnotations implements Action {
  readonly type = DrawingsActionTypes.DownloadDrawingWithAnnotations;
  constructor(public drawingId: string, public annotationGroups: AnnotationGroup[]) {}
}

export class DownloadDrawingWithAnnotationsSuccess implements Action {
  readonly type = DrawingsActionTypes.DownloadDrawingWithAnnotationsSuccess;
}

export class DownloadDrawingWithAnnotationsError implements Action {
  readonly type = DrawingsActionTypes.DownloadActiveDrawingError;
}

export class SortDrawings implements Action {
  readonly type = DrawingsActionTypes.SortDrawings;
  constructor(public sortName: keyof Drawing, public sortOrder: 'asc' | 'desc') {}
}

export class SetDrawingsListFilterText implements Action {
  readonly type = DrawingsActionTypes.SetDrawingsListFilterText;
  constructor(public text: string) {}
}

export class SaveDrawingOverlay implements Action {
  readonly type = DrawingsActionTypes.SaveDrawingOverlay;
  constructor(public overlay: DrawingOverlay) {}
}

export class SaveDrawingOverlaySuccess implements Action {
  readonly type = DrawingsActionTypes.SaveDrawingOverlaySuccess;
  constructor(public overlay: DrawingOverlay) {}
}

export class SaveDrawingOverlayError implements Action {
  readonly type = DrawingsActionTypes.SaveDrawingOverlayError;
  constructor(public error) {}
}

export class ReplaceDrawingOverlay implements Action {
  readonly type = DrawingsActionTypes.ReplaceDrawingOverlay;
  constructor(public overlay: DrawingOverlay) {}
}

export class ReplaceDrawingOverlaySuccess implements Action {
  readonly type = DrawingsActionTypes.ReplaceDrawingOverlaySuccess;
  constructor(public overlay: DrawingOverlay) {}
}

export class ReplaceDrawingOverlayError implements Action {
  readonly type = DrawingsActionTypes.ReplaceDrawingOverlayError;
  constructor(public error) {}
}

export class UpdateDrawingOverlay implements Action {
  readonly type = DrawingsActionTypes.UpdateDrawingOverlay;
  constructor(public overlay: DrawingOverlay) {}
}

export class UpdateDrawingOverlaySuccess implements Action {
  readonly type = DrawingsActionTypes.UpdateDrawingOverlaySuccess;
  constructor(public overlay: DrawingOverlay) {}
}

export class UpdateDrawingOverlayError implements Action {
  readonly type = DrawingsActionTypes.UpdateDrawingOverlayError;
  constructor(public error) {}
}

export class SaveAndSwapDrawingOverlay implements Action {
  readonly type = DrawingsActionTypes.SaveAndSwapDrawingOverlay;
  constructor(public overlay: DrawingOverlay) {}
}

export class SaveAndSwapDrawingOverlaySuccess implements Action {
  readonly type = DrawingsActionTypes.SaveAndSwapDrawingOverlaySuccess;
  constructor(public overlays: DrawingOverlay[]) {}
}

export class SaveAndSwapDrawingOverlayError implements Action {
  readonly type = DrawingsActionTypes.SaveAndSwapDrawingOverlayError;
  constructor(public error) {}
}

export class GetDrawingOverlays implements Action {
  readonly type = DrawingsActionTypes.GetDrawingOverlays;
  constructor(public estimateId: string) {}
}

export class GetDrawingOverlaysSuccess implements Action {
  readonly type = DrawingsActionTypes.GetDrawingOverlaysSuccess;
  constructor(public overlays: DrawingOverlay[]) {}
}

export class GetDrawingOverlaysError implements Action {
  readonly type = DrawingsActionTypes.GetDrawingOverlaysError;
  constructor(public error) {}
}

export class DeleteDrawingOverlay implements Action {
  readonly type = DrawingsActionTypes.DeleteDrawingOverlay;
  constructor(public drawingOverlayId: string) {}
}
export class DeleteDrawingOverlaySuccess implements Action {
  readonly type = DrawingsActionTypes.DeleteDrawingOverlaySuccess;
  constructor(public drawingOverlayId: string) {}
}

export class DeleteDrawingOverlayError implements Action {
  readonly type = DrawingsActionTypes.DeleteDrawingOverlayError;
  constructor(public error) {}
}

export class DownloadDrawingOverlay implements Action {
  readonly type = DrawingsActionTypes.DownloadDrawingOverlay;
  constructor(public drawingOverlay: DrawingOverlay) {}
}

export class DownloadDrawingOverlaySuccess implements Action {
  readonly type = DrawingsActionTypes.DownloadDrawingOverlaySuccess;
}

export class DownloadDrawingOverlayError implements Action {
  readonly type = DrawingsActionTypes.DownloadDrawingOverlayError;
  constructor(public error) {}
}

export class DownloadMultipleDrawingOverlays implements Action {
  readonly type = DrawingsActionTypes.DownloadMultipleDrawingOverlays;
  constructor(public drawingOverlays: DrawingOverlay[]) {}
}

export class DownloadMultipleDrawingOverlaysSuccess implements Action {
  readonly type = DrawingsActionTypes.DownloadMultipleDrawingOverlaysSuccess;
}

export class DownloadMultipleDrawingOverlaysError implements Action {
  readonly type = DrawingsActionTypes.DownloadMultipleDrawingOverlaysError;
  constructor(public error) {}
}

export type DrawingsAction =
  | EffectsInit
  | LoadDrawings
  | DrawingsLoaded
  | DrawingsLoadError
  | BeginConversion
  | BeginConversionError
  | SaveDocumentToConvert
  | SaveDocumentToConvertError
  | ConvertDrawingError
  | ConvertDrawingSuccess
  | DrawingCreated
  | SelectDrawing
  | ClearSelectedDrawing
  | ClearDrawings
  | DeleteDrawing
  | DeleteDrawingSuccess
  | DeleteDrawings
  | DeleteDrawingsSuccess
  | DeleteDrawingsError
  | NextDrawing
  | NextDrawingSuccess
  | PreviousDrawing
  | PreviousDrawingSuccess
  | SelectPreviouslySelectedDrawing
  | SelectNextSelectedDrawing
  | SwapDrawings
  | SwapDrawingsSuccess
  | SwapDrawingsError
  | EditDrawingName
  | EditDrawingNameSuccess
  | EditDrawingNameError
  | EditDrawingStatus
  | EditDrawingStatusSuccess
  | EditDrawingStatusError
  | EditDrawingOrder
  | EditDrawingOrderSuccess
  | EditDrawingOrderError
  | EditDrawingScale
  | EditDrawingScaleSuccess
  | EditDrawingScaleError
  | EditDrawingRotation
  | EditDrawingRotationSuccess
  | EditDrawingRotationError
  | EditMultipleDrawingsScale
  | EditMultipleDrawingsScaleSuccess
  | EditMultipleDrawingsScaleError
  | LoadDrawingScales
  | DrawingScalesLoaded
  | DrawingScalesLoadError
  | SelectDrawingScale
  | UnitsOfMeasurementLoaded
  // Conversion Serverless
  | RequestUploadDrawingBatch
  | RequestUploadDrawingBatchError
  | UploadDrawing
  | UploadDrawingError
  | UploadDrawingSuccess
  | GetDrawingsWithAnnotations
  | GetDrawingsWithAnnotationsSuccess
  | GetDrawingsWithAnnotationsError
  | SetDrawingHasAnnotations
  | SetDrawingHasNoAnnotations
  | QueryUploadedDrawings
  | QueryUploadedDrawingsError
  | QueryUploadedDrawingsSuccess
  | SetCalibratedDrawingScale
  | SaveCalibratedDrawingScale
  | CalibratedScaleSaved
  | SaveCalibratedDrawingScaleError
  | SelectDrawingIds
  | ClearSelectedDrawingIds
  | SaveLegend
  | SaveLegendSuccess
  | SaveLegendError
  | RefreshDrawings
  | LowPriorityRefreshDrawings
  | RefreshDrawingsSuccess
  | DownloadDrawings
  | DownloadDrawingsSuccess
  | DownloadDrawingsError
  | SortDrawings
  | RestoreDrawing
  | RestoreDrawingSuccess
  | RestoreDrawingError
  | DownloadDrawings
  | DownloadDrawingsSuccess
  | DownloadDrawingsError
  | DownloadDrawingWithAnnotations
  | DownloadDrawingWithAnnotationsSuccess
  | DownloadDrawingWithAnnotationsError
  | SetDrawingsListFilterText
  | SaveDrawingOverlay
  | SaveDrawingOverlaySuccess
  | SaveDrawingOverlayError
  | ReplaceDrawingOverlay
  | ReplaceDrawingOverlaySuccess
  | ReplaceDrawingOverlayError
  | UpdateDrawingOverlay
  | UpdateDrawingOverlaySuccess
  | UpdateDrawingOverlayError
  | SaveAndSwapDrawingOverlay
  | SaveAndSwapDrawingOverlaySuccess
  | SaveAndSwapDrawingOverlayError
  | GetDrawingOverlays
  | GetDrawingOverlaysSuccess
  | GetDrawingOverlaysError
  | DeleteDrawingOverlay
  | DeleteDrawingOverlaySuccess
  | DeleteDrawingOverlayError
  | DownloadDrawingOverlay
  | DownloadDrawingOverlaySuccess
  | DownloadDrawingOverlayError
  | DownloadMultipleDrawingOverlays
  | DownloadMultipleDrawingOverlaysSuccess
  | DownloadMultipleDrawingOverlaysError

export const fromDrawingsActions = {
  LoadDrawings,

  ConvertDrawingError,
  ConvertDrawingSuccess,

  DrawingsLoaded,
  DrawingsLoadError,

  SelectDrawing,
  SelectDrawingIds,
  ClearSelectedDrawing,
  ClearDrawings,

  DeleteDrawing,
  DeleteDrawingSuccess,

  NextDrawing,
  NextDrawingSuccess,
  PreviousDrawing,
  PreviousDrawingSuccess,
  SelectPreviouslySelectedDrawing,
  SelectNextSelectedDrawing,

  EditDrawingName,
  EditDrawingNameSuccess,
  EditDrawingNameError,

  SwapDrawings,
  SwapDrawingsSuccess,
  SwapDrawingsError,

  EditDrawingStatus,
  EditDrawingStatusSuccess,
  EditDrawingStatusError,

  EditDrawingOrder,
  EditDrawingOrderSuccess,
  EditDrawingOrderError,

  EditDrawingRotation,
  EditDrawingRotationSuccess,
  EditDrawingRotationError,

  EditDrawingScale,
  EditDrawingScaleError,
  EditMultipleDrawingsScale,
  EditMultipleDrawingsScaleSuccess,
  EditMultipleDrawingsScaleError,
  LoadDrawingScales,
  DrawingScalesLoaded,
  DrawingScalesLoadError,
  SelectDrawingScale,
  SetCalibratedDrawingScale,
  SaveCalibratedDrawingScale,
  CalibratedScaleSaved,
  SaveCalibratedDrawingScaleError,

  UnitsOfMeasurementLoaded,

  // Conversion Serverless
  RequestUploadDrawingBatch,
  RequestUploadDrawingBatchError,

  UploadDrawing,
  UploadDrawingError,
  UploadDrawingSuccess,

  QueryUploadedDrawings,
  QueryUploadedDrawingsError,
  QueryUploadedDrawingsSuccess,

  RefreshDrawings,
  LowPriorityRefreshDrawings,
  RefreshDrawingsSuccess,
  DownloadDrawings,
  DownloadDrawingsSuccess,
  DownloadDrawingsError,
  SortDrawings,

  SetDrawingsListFilterText,

  DownloadDrawingOverlay,
  DownloadDrawingOverlaySuccess,
  DownloadDrawingOverlayError,

  DownloadMultipleDrawingOverlays,
  DownloadMultipleDrawingOverlaysSuccess,
  DownloadMultipleDrawingOverlaysError,
};
