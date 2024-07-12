import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingsSelection,
  Legend,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';

/**
 * This action is dispatched by ngrx on bootstrap
 */
export const EffectsInit = createAction('@ngrx/effects/init');

export const DrawingEffectsInit = createAction('[Drawings] Init');

export const LoadDrawings = createAction('[Drawings] Load Drawings', props<{ estimateId: string }>());

export const BeginConversion = createAction(
  '[Drawings] Begin Conversion',
  props<{ originalFileName: string; estimateId: string; drawingId: string }>()
);

export const BeginConversionSuccess = createAction(
  '[Drawings] Begin Conversion Success',
  props<{ drawingId: string }>()
);

export const BeginConversionError = createAction(
  '[Drawings] Begin Conversion Error',
  props<{ error; drawingId: string }>()
);

export const SaveDocumentToConvert = createAction(
  '[Drawings] Save Document To Convert',
  props<{ fileName: string; documentToConvert: DocumentToConvert }>()
);

export const SaveDocumentToConvertError = createAction(
  '[Drawings] Save Document To Convert Error',
  props<{ error; fileName: string; estimateId: string; drawingId: string }>()
);

export const ConvertDrawingError = createAction(
  '[Drawings] Convert Drawing Error',
  props<{ error; convertId; filename }>()
);

export const ConvertDrawingSuccess = createAction('[Drawings] Convert Drawing Success', props<{ convertId: string }>());

export const DrawingCreated = createAction(
  '[Drawings] Convert Page Success',
  props<{ drawingId: string; estimateId: string; isFileConverted: boolean }>()
);

export const DrawingsLoadError = createAction('[Drawings] Drawings Load Error', props<{ error: any }>());

export const DrawingsLoaded = createAction('[Drawings] Drawings Loaded', props<{ drawings: Drawing[] }>());

export const GetDrawingsWithAnnotations = createAction(
  '[Drawings] Get Drawings With Annotations',
  props<{ estimateId: string }>()
);

export const GetDrawingsWithAnnotationsSuccess = createAction(
  '[Drawings] Get Drawings With Annotations Success',
  props<{ drawingIds: string[] }>()
);

export const SetDrawingHasAnnotations = createAction(
  '[Drawings] Set Drawing Has Annotations',
  props<{ drawingId: string }>()
);

export const SetDrawingHasNoAnnotations = createAction(
  '[Drawings] Set Drawing Has No Annotations',
  props<{ drawingId: string }>()
);

export const GetDrawingsWithAnnotationsError = createAction('[Drawings] Get Drawings With Annotations Error');

export const SelectDrawing = createAction('[Drawings] Select Drawing', props<{ drawingId: string }>());

export const ClearSelectedDrawing = createAction('[Drawings] Clear Selected Drawing');

export const ClearDrawings = createAction('[Drawings] Clear Drawings');

export const DeleteDrawing = createAction('[Drawings] Delete Drawing', props<{ drawingId: string }>());

export const DeleteDrawingSuccess = createAction('[Drawings] Delete Drawing Success', props<{ drawingId: string }>());

export const DeleteDrawings = createAction('[Drawings] Delete Drawings', props<{ drawingIds: string[] }>());

export const DeleteDrawingsError = createAction('[Drawings] Delete Drawings Error');

export const DeleteDrawingsSuccess = createAction(
  '[Drawings] Delete Drawings Success',
  props<{ drawingIds: string[] }>()
);

export const NextDrawing = createAction('[Drawings] Display Next Drawing');

export const NextDrawingSuccess = createAction(
  '[Drawings] Display Next Drawing Success',
  props<{ drawingId: string }>()
);

export const PreviousDrawing = createAction('[Drawings] Display Previous Drawing');

export const PreviousDrawingSuccess = createAction(
  '[Drawings] Display Previous Drawing Success',
  props<{ drawingId: string }>()
);

export const SelectPreviouslySelectedDrawing = createAction('[Drawings] Select Previously Selected Drawing');

export const SelectNextSelectedDrawing = createAction('[Drawings] Select Next Selected Drawing');

export const UpdateCustomerForDrawingsOfEstimate = createAction(
  '[Drawings] Update Customer for Drawings of Estimate',
  props<{ estimateId: string }>()
);

export const UpdateCustomerForDrawingsOfEstimateSuccess = createAction(
  '[Drawings] Update Customer for Drawings of Estimate Success',
  props<{ estimateId: string; drawingsUpdatedCount: number }>()
);

export const UpdateCustomerForDrawingsOfEstimateError = createAction(
  '[Drawings] Update Customer for Drawings of Estimate Error',
  props<{ error: any; estimateId: string }>()
);

export const EditDrawingName = createAction(
  '[Drawings] Edit Drawing Name',
  props<{ drawingId: string; newName: string; oldName: string }>()
);

export const EditDrawingNameSuccess = createAction('[Drawings] Edit Drawing Name Success');

export const EditDrawingNameError = createAction(
  '[Drawings] Edit Drawing Name Error',
  props<{ drawingId: string; oldName: string }>()
);

export const EditDrawingVersionText = createAction(
  '[Drawings] Edit Drawing Version Text',
  props<{ drawingId: string; newVersionText: string; oldVersionText: string }>()
);

export const EditDrawingVersionTextSuccess = createAction('[Drawings] Edit Drawing Version Text Success');

export const EditDrawingVersionTextError = createAction(
  '[Drawings] Edit Drawing Version Text Error',
  props<{ drawingId: string; oldVersionText: string }>()
);

export const CreateDrawingVersion = createAction(
  '[Drawings] Create Drawing Version',
  props<{ originalDrawingId: string; revisedDrawingId: string; revisedDrawingMatrix: TransformMatrix }>()
);

export const CreateDrawingVersionSuccess = createAction('[Drawings] Create Drawing Version Success');

export const CreateDrawingVersionError = createAction('[Drawings] Create Drawing Version Error');

export const EditDrawingStatus = createAction(
  '[Drawings] Edit Drawing Status',
  props<{ drawingId: string; newStatus: number; oldStatus: number }>()
);

export const OrchestrateCopyAnnotationsToNewDrawingSuccess = createAction(
  '[Drawings] [Drawings] Orchestrate Copy Annotations Success'
);

export const OrchestrateCopyAnnotationsToNewDrawingError = createAction(
  '[Drawings] [Drawings] Orchestrate Copy Annotations Error'
);

export const OrchestrateCopyAnnotationsToNewDrawing = createAction(
  '[Drawings] Orchestrate Copy Annotations',
  props<{ originalDrawingId: string; revisedDrawingId: string; matrix: TransformMatrix }>()
);

export const EditDrawingStatusSuccess = createAction('[Drawings] Edit Drawing Status Success');

export const EditDrawingStatusError = createAction(
  '[Drawings] Edit Drawing Status Error',
  props<{ drawingId: string; oldStatus: number }>()
);

export const EditDrawingOrder = createAction(
  '[Drawings] Edit Drawing Order',
  props<{ id: string; newValue: number; oldValue: number }>()
);

export const EditDrawingOrderSuccess = createAction('[Drawings] Edit Drawing Order Success');

export const EditDrawingOrderError = createAction(
  '[Drawings] Edit Drawing Order Error',
  props<{ id: string; oldValue: number }>()
);

export const EditDrawingRotation = createAction(
  '[Drawings] Edit Drawing Rotation',
  props<{ drawingId: string; newRotation: any; oldRotation: any }>()
);

export const EditDrawingRotationSuccess = createAction('[Drawings] Edit Drawing Rotation Success');

export const EditDrawingRotationError = createAction(
  '[Drawings] Revert Drawing Scale Rotation',
  props<{ drawingId: string; oldRotation: any }>()
);

//TODO verify that drawing scales should be included with drawings or placed somewhere else...
export const EditDrawingScale = createAction(
  '[Drawings] Edit Drawing Scale',
  props<{ drawingId: string; newScale: Scale; oldScaleId: string }>()
);

export const EditDrawingScaleSuccess = createAction('[Drawings] Edit Drawing Scale Success');

export const EditDrawingScaleError = createAction(
  '[Drawings] Edit Drawing Scale Error',
  props<{ drawingId: string; oldScaleId: string }>()
);

export const EditMultipleDrawingsScale = createAction(
  '[Drawings] Edit Multiple Drawings Scale',
  props<{ drawingIds: string[]; newScale: Scale }>()
);

export const EditMultipleDrawingsScaleSuccess = createAction('[Drawings] Edit Multiple Drawings Scale Success');

export const EditMultipleDrawingsScaleError = createAction('[Drawings] Edit Multiple Drawings Scale Error');

export const SaveCalibratedDrawingScale = createAction(
  '[Drawing Scales] Save Calibrated Drawing Scale',
  props<{ calibratedScale: Scale }>()
);

export const CalibratedScaleSaved = createAction(
  '[Drawing Scales] Calibrated Scale Saved',
  props<{ calibratedScale: Scale }>()
);

export const SaveCalibratedDrawingScaleError = createAction(
  '[Drawing Scales] Revert Calibrated Drawing Scale Error',
  props<{ error: any }>()
);

export const SaveLegend = createAction('[Drawings] Save Legend', props<{ drawingId: string; legend: Legend }>());

export const SaveLegendSuccess = createAction(
  '[Drawings] Save Legend Success',
  props<{ drawingId: string; legend: Legend }>()
);

export const SaveLegendError = createAction(
  '[Drawings] Save Legend Error',
  props<{ error: any; drawingId: string; legend: Legend }>()
);

export const RestoreDrawing = createAction('[Drawings] Restore Drawing', props<{ drawingId: string }>());

export const RestoreDrawingSuccess = createAction('[Drawings] Restore Drawing Success', props<{ drawingId: string }>());

export const RestoreDrawingError = createAction(
  '[Drawings] Restore Drawing Error',
  props<{ error: any; drawingId: string }>()
);

export const SelectDrawingIds = createAction(
  '[Drawings] Select Multiple Drawing Ids',
  props<{ drawingIds: string[] }>()
);

export const ClearSelectedDrawingIds = createAction('[Drawings] Clear Selected Drawing Ids');

export const SetCurrentDrawingsSelection = createAction(
  '[Drawing] Set Current Drawings Selection',
  props<{ currentDrawingsSelection: DrawingsSelection }>()
);

export const RefreshDrawings = createAction('[Drawings] Refresh Drawings', props<{ estimateId: string }>());

export const LowPriorityRefreshDrawings = createAction(
  '[Drawings] Low Priority Refresh Drawings',
  props<{ estimateId: string }>()
);

export const RefreshDrawingsSuccess = createAction(
  '[Drawings] Refresh Drawings Success',
  props<{ drawings: Drawing[] }>()
);

export const SortDrawings = createAction(
  '[Drawings] Sort Drawings',
  props<{ sortName: keyof Drawing; sortOrder: 'asc' | 'desc' }>()
);

export const SetDrawingsListFilterText = createAction(
  '[Drawings] Set Drawing List Filter Text',
  props<{ text: string }>()
);

export const SaveDrawingOverlay = createAction('[Drawings] Save Drawing Overlay', props<{ overlay: DrawingOverlay }>());

export const SaveDrawingOverlaySuccess = createAction(
  '[Drawings] Save Drawing Overlay Success',
  props<{ overlay: DrawingOverlay }>()
);

export const SaveDrawingOverlayError = createAction('[Drawings] Save Drawing Overlay Error', props<{ error }>());

export const ReplaceDrawingOverlay = createAction(
  '[Drawings] Replace Drawing Overlay',
  props<{ overlay: DrawingOverlay }>()
);

export const ReplaceDrawingOverlaySuccess = createAction(
  '[Drawings] Replace Drawing Overlay Success',
  props<{ overlay: DrawingOverlay }>()
);

export const ReplaceDrawingOverlayError = createAction('[Drawings] Replace Drawing Overlay Error', props<{ error }>());

export const UpdateDrawingOverlay = createAction(
  '[Drawings] Update Drawing Overlay',
  props<{ overlay: DrawingOverlay }>()
);

export const UpdateDrawingOverlaySuccess = createAction(
  '[Drawings] Update Drawing Overlay Success',
  props<{ overlay: DrawingOverlay }>()
);

export const UpdateDrawingOverlayError = createAction('[Drawings] Update Drawing Overlay Error', props<{ error }>());

export const SaveAndSwapDrawingOverlay = createAction(
  '[Drawings] Copy Annotations Save Drawing Overlay',
  props<{ overlay: DrawingOverlay }>()
);

export const SaveAndSwapDrawingOverlaySuccess = createAction(
  '[Drawings] Copy Annotations Save Drawing Overlay Success',
  props<{ overlays: DrawingOverlay[] }>()
);

export const SaveAndSwapDrawingOverlayError = createAction(
  '[Drawings] Copy Annotations Save Drawing Overlay Error',
  props<{ error }>()
);

export const GetDrawingOverlays = createAction('[Drawings] Get Drawing Overlays', props<{ estimateId: string }>());

export const GetDrawingOverlaysSuccess = createAction(
  '[Drawings] Get Drawing Overlays Success',
  props<{ overlays: DrawingOverlay[] }>()
);

export const GetDrawingOverlaysError = createAction('[Drawings] Get Drawing Overlays Error', props<{ error }>());

export const DeleteDrawingOverlay = createAction(
  '[Drawings] Delete Drawing Overlay',
  props<{ drawingOverlayId: string }>()
);

export const DeleteDrawingOverlaySuccess = createAction(
  '[Drawings] Delete Drawing Overlay Success',
  props<{ drawingOverlayId: string }>()
);

export const DeleteDrawingOverlayError = createAction(
  '[Drawings] Delete Drawing Overlay Error',
  props<{ error: any }>()
);
