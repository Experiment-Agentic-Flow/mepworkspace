import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  DrawingPatch,
  DrawingsSelection,
  Legend,
  RenameDrawingContext,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { createAction, props } from '@ngrx/store';

/**
 * This action is dispatched by ngrx on bootstrap
 */
export const effectsInit = createAction('@ngrx/effects/init');

export const drawingEffectsInit = createAction('[Drawings] Init');

export const loadDrawings = createAction('[Drawings] Load Drawings', props<{ estimateId: string }>());

export const beginConversion = createAction(
  '[Drawings] Begin Conversion',
  props<{ originalFileName: string; estimateId: string; drawingId: string }>()
);

export const beginConversionSuccess = createAction(
  '[Drawings] Begin Conversion Success',
  props<{ drawingId: string }>()
);

export const beginConversionError = createAction(
  '[Drawings] Begin Conversion Error',
  props<{ error; drawingId: string }>()
);

export const saveDocumentToConvert = createAction(
  '[Drawings] Save Document To Convert',
  props<{ fileName: string; documentToConvert: DocumentToConvert }>()
);

export const saveDocumentToConvertError = createAction(
  '[Drawings] Save Document To Convert Error',
  props<{ error; fileName: string; estimateId: string; drawingId: string }>()
);

export const convertDrawingError = createAction(
  '[Drawings] Convert Drawing Error',
  props<{ error; convertId; filename }>()
);

export const convertDrawingSuccess = createAction('[Drawings] Convert Drawing Success', props<{ convertId: string }>());

export const drawingCreated = createAction(
  '[Drawings] Convert Page Success',
  props<{ documentId: string; drawingId: string; estimateId: string; isFileConverted: boolean }>()
);

export const drawingsLoadError = createAction('[Drawings] Drawings Load Error', props<{ error: any }>());

export const drawingsLoaded = createAction('[Drawings] Drawings Loaded', props<{ drawings: Drawing[] }>());

export const getDrawingsWithAnnotations = createAction(
  '[Drawings] Get Drawings With Annotations',
  props<{ estimateId: string }>()
);

export const getDrawingsWithAnnotationsSuccess = createAction(
  '[Drawings] Get Drawings With Annotations Success',
  props<{ drawingIds: string[] }>()
);

export const setDrawingHasAnnotations = createAction(
  '[Drawings] Set Drawing Has Annotations',
  props<{ drawingId: string }>()
);

export const setDrawingHasNoAnnotations = createAction(
  '[Drawings] Set Drawing Has No Annotations',
  props<{ drawingId: string }>()
);

export const getDrawingsWithAnnotationsError = createAction('[Drawings] Get Drawings With Annotations Error');

export const selectDrawing = createAction('[Drawings] Select Drawing', props<{ drawingId: string }>());

export const clearSelectedDrawing = createAction('[Drawings] Clear Selected Drawing');

export const clearDrawings = createAction('[Drawings] Clear Drawings');

export const deleteDrawing = createAction('[Drawings] Delete Drawing', props<{ drawingId: string }>());

export const deleteDrawingSuccess = createAction('[Drawings] Delete Drawing Success', props<{ drawingId: string }>());

export const deleteDrawings = createAction('[Drawings] Delete Drawings', props<{ drawingIds: string[] }>());

export const deleteDrawingsError = createAction('[Drawings] Delete Drawings Error');

export const deleteDrawingsSuccess = createAction(
  '[Drawings] Delete Drawings Success',
  props<{ drawingIds: string[] }>()
);

export const nextDrawing = createAction('[Drawings] Display Next Drawing');

export const nextDrawingSuccess = createAction(
  '[Drawings] Display Next Drawing Success',
  props<{ drawingId: string }>()
);

export const previousDrawing = createAction('[Drawings] Display Previous Drawing');

export const previousDrawingSuccess = createAction(
  '[Drawings] Display Previous Drawing Success',
  props<{ drawingId: string }>()
);

export const selectPreviouslySelectedDrawing = createAction('[Drawings] Select Previously Selected Drawing');

export const selectNextSelectedDrawing = createAction('[Drawings] Select Next Selected Drawing');

export const updateCustomerForDrawingsOfEstimate = createAction(
  '[Drawings] Update Customer for Drawings of Estimate',
  props<{ estimateId: string }>()
);

export const updateCustomerForDrawingsOfEstimateSuccess = createAction(
  '[Drawings] Update Customer for Drawings of Estimate Success',
  props<{ estimateId: string; drawingsUpdatedCount: number }>()
);

export const updateCustomerForDrawingsOfEstimateError = createAction(
  '[Drawings] Update Customer for Drawings of Estimate Error',
  props<{ error: any; estimateId: string }>()
);

export const editDrawingNameAndNumber = createAction(
  '[Drawings] Edit Drawing Name And Number',
  props<{ drawingId: string; newName: string; oldName: string; newNumberText: string; oldNumberText: string }>()
);

export const editDrawingNameAndNumberSuccess = createAction(
  '[Drawings] Edit Drawing Name And Number Success',
  props<{ drawingId: string; newName: string; newNumberText: string }>()
);

export const editDrawingNameAndNumberError = createAction(
  '[Drawings] Edit Drawing Name And Number Error',
  props<{ drawingId: string; oldName: string; oldNumberText: string }>()
);

export const editDrawingVersionText = createAction(
  '[Drawings] Edit Drawing Version Text',
  props<{ drawingId: string; newVersionText: string; oldVersionText: string }>()
);

export const editDrawingVersionTextSuccess = createAction('[Drawings] Edit Drawing Version Text Success');

export const editDrawingVersionTextError = createAction(
  '[Drawings] Edit Drawing Version Text Error',
  props<{ drawingId: string; oldVersionText: string }>()
);

export const convertDrawings = createAction('[Drawings] Convert Drawings', props<{ totalDrawingsToConvert: number }>());

export const resetTotalDrawingsToConvert = createAction('[Drawings] Reset Total Drawings to Convert');

export const resetDrawingsConverted = createAction('[Drawings] Reset Drawings Converted');

export const dismissFailedConversionSummary = createAction('[Drawings] Dismiss Failed Conversion Summary');

export const createDrawingVersionSuccess = createAction(
  '[Drawings] Create Drawing Version Success',
  props<{ activeVersionId: string; inactiveVersionId: string }>()
);

export const editDrawingStatus = createAction(
  '[Drawings] Edit Drawing Status',
  props<{ drawingId: string; newStatus: number; oldStatus: number }>()
);

export const editDrawingStatusSuccess = createAction('[Drawings] Edit Drawing Status Success');

export const editDrawingStatusError = createAction(
  '[Drawings] Edit Drawing Status Error',
  props<{ drawingId: string; oldStatus: number }>()
);

export const editDrawingOrder = createAction(
  '[Drawings] Edit Drawing Order',
  props<{ id: string; newValue: number; oldValue: number }>()
);

export const editDrawingOrderSuccess = createAction('[Drawings] Edit Drawing Order Success');

export const editDrawingOrderError = createAction(
  '[Drawings] Edit Drawing Order Error',
  props<{ id: string; oldValue: number }>()
);

export const editDrawingRotation = createAction(
  '[Drawings] Edit Drawing Rotation',
  props<{ drawingId: string; newRotation: any; oldRotation: any }>()
);

export const editDrawingRotationSuccess = createAction('[Drawings] Edit Drawing Rotation Success');

export const editDrawingRotationError = createAction(
  '[Drawings] Revert Drawing Scale Rotation',
  props<{ drawingId: string; oldRotation: any }>()
);

//TODO verify that drawing scales should be included with drawings or placed somewhere else...
export const editDrawingScale = createAction(
  '[Drawings] Edit Drawing Scale',
  props<{ drawingId: string; newScale: Scale; oldScaleId: string }>()
);

export const editDrawingScaleSuccess = createAction('[Drawings] Edit Drawing Scale Success');

export const editDrawingScaleError = createAction(
  '[Drawings] Edit Drawing Scale Error',
  props<{ drawingId: string; oldScaleId: string }>()
);

export const setScaleDetectionVerified = createAction(
  '[Drawings] Set Scale Detection Verified',
  props<{ drawingId: string; status: boolean }>()
);

export const setScaleDetectionVerifiedSuccess = createAction('[Drawings] Set Scale Detection Verified Success');

export const setScaleDetectionVerifiedError = createAction('[Drawings] Set Scale Detection Verified Error');

export const editMultipleDrawingsScale = createAction(
  '[Drawings] Edit Multiple Drawings Scale',
  props<{ drawingIds: string[]; newScale: Scale }>()
);

export const editMultipleDrawingsScaleSuccess = createAction('[Drawings] Edit Multiple Drawings Scale Success');

export const editMultipleDrawingsScaleError = createAction('[Drawings] Edit Multiple Drawings Scale Error');

export const patchDrawing = createAction(
  '[Drawings] Patch Drawing',
  props<{ drawingId: string; patch: DrawingPatch }>()
);
export const patchDrawingSuccess = createAction('[Drawings] Patch Drawing Success');
export const patchDrawingError = createAction('[Drawings] Patch Drawing Error');

export const editDrawingMatrix = createAction(
  '[Drawings] Edit Drawing Matrix',
  props<{ drawingId: string; matrix: TransformMatrix }>()
);

export const editDrawingMatrixSuccess = createAction(
  '[Drawings] Edit Drawing Matrix Success',
  props<{ drawingId: string; matrix: TransformMatrix }>()
);

export const editDrawingMatrixError = createAction('[Drawings] Edit Drawing Matrix Error', props<{ error: any }>());

export const saveCalibratedDrawingScale = createAction(
  '[Drawing Scales] Save Calibrated Drawing Scale',
  props<{ calibratedScale: Scale }>()
);

export const calibratedScaleSaved = createAction(
  '[Drawing Scales] Calibrated Scale Saved',
  props<{ calibratedScale: Scale }>()
);

export const saveCalibratedDrawingScaleError = createAction(
  '[Drawing Scales] Revert Calibrated Drawing Scale Error',
  props<{ error: any }>()
);

export const saveLegend = createAction('[Drawings] Save Legend', props<{ drawingId: string; legend: Legend }>());

export const saveLegendSuccess = createAction(
  '[Drawings] Save Legend Success',
  props<{ drawingId: string; legend: Legend }>()
);

export const saveLegendError = createAction(
  '[Drawings] Save Legend Error',
  props<{ error: any; drawingId: string; legend: Legend }>()
);

export const restoreDrawing = createAction(
  '[Drawings] Restore Drawing',
  props<{ drawingId: string; warningMessage?: string }>()
);

export const restoreDrawingSuccess = createAction('[Drawings] Restore Drawing Success', props<{ drawingId: string }>());

export const restoreDrawingError = createAction(
  '[Drawings] Restore Drawing Error',
  props<{ error: any; drawingId: string }>()
);

export const selectDrawingIds = createAction(
  '[Drawings] Select Multiple Drawing Ids',
  props<{ drawingIds: string[] }>()
);

export const clearSelectedDrawingIds = createAction('[Drawings] Clear Selected Drawing Ids');

export const setCurrentDrawingsSelection = createAction(
  '[Drawing] Set Current Drawings Selection',
  props<{ currentDrawingsSelection: DrawingsSelection }>()
);

export const refreshDrawings = createAction('[Drawings] Refresh Drawings', props<{ estimateId: string }>());

export const lowPriorityRefreshDrawings = createAction(
  '[Drawings] Low Priority Refresh Drawings',
  props<{ estimateId: string }>()
);

export const refreshDrawingsSuccess = createAction(
  '[Drawings] Refresh Drawings Success',
  props<{ drawings: Drawing[] }>()
);

export const sortDrawings = createAction(
  '[Drawings] Sort Drawings',
  props<{ sortOptions: { sortBy: keyof Drawing; sortOrder: 'asc' | 'desc' }[] }>()
);

export const setDrawingsListFilterText = createAction(
  '[Drawings] Set Drawing List Filter Text',
  props<{ text: string }>()
);

export const setRenameDrawingContext = createAction(
  '[Drawings] Set Rename Drawing Context',
  props<{ context: RenameDrawingContext }>()
);

export const saveDrawingOverlay = createAction('[Drawings] Save Drawing Overlay', props<{ overlay: DrawingOverlay }>());

export const saveDrawingOverlaySuccess = createAction(
  '[Drawings] Save Drawing Overlay Success',
  props<{ overlay: DrawingOverlay }>()
);

export const saveDrawingOverlayError = createAction('[Drawings] Save Drawing Overlay Error', props<{ error }>());

export const realignDrawingOverlay = createAction(
  '[Drawings] Realign Drawing Overlay',
  props<{ overlay: Partial<DrawingOverlay> }>()
);

export const realignDrawingOverlaySuccess = createAction(
  '[Drawings] Realign Drawing Overlay Success',
  props<{ overlay: DrawingOverlay }>()
);

export const realignDrawingOverlayError = createAction('[Drawings] Realign Drawing Overlay Error', props<{ error }>());

export const replaceDrawingOverlay = createAction(
  '[Drawings] Replace Drawing Overlay',
  props<{ overlay: DrawingOverlay }>()
);

export const replaceDrawingOverlaySuccess = createAction(
  '[Drawings] Replace Drawing Overlay Success',
  props<{ overlay: DrawingOverlay }>()
);

export const replaceDrawingOverlayError = createAction('[Drawings] Replace Drawing Overlay Error', props<{ error }>());

export const updateDrawingOverlay = createAction(
  '[Drawings] Update Drawing Overlay',
  props<{ overlay: DrawingOverlay }>()
);

export const updateDrawingOverlaySuccess = createAction(
  '[Drawings] Update Drawing Overlay Success',
  props<{ overlay: DrawingOverlay }>()
);

export const updateDrawingOverlayError = createAction('[Drawings] Update Drawing Overlay Error', props<{ error }>());

export const saveAndSwapDrawingOverlay = createAction(
  '[Drawings] Copy Annotations Save Drawing Overlay',
  props<{ overlay: DrawingOverlay }>()
);

export const saveAndSwapDrawingOverlaySuccess = createAction(
  '[Drawings] Copy Annotations Save Drawing Overlay Success',
  props<{ overlays: DrawingOverlay[] }>()
);

export const saveAndSwapDrawingOverlayError = createAction(
  '[Drawings] Copy Annotations Save Drawing Overlay Error',
  props<{ error }>()
);

export const getDrawingOverlays = createAction('[Drawings] Get Drawing Overlays', props<{ estimateId: string }>());

export const getDrawingOverlaysSuccess = createAction(
  '[Drawings] Get Drawing Overlays Success',
  props<{ overlays: DrawingOverlay[] }>()
);

export const getDrawingOverlaysError = createAction('[Drawings] Get Drawing Overlays Error', props<{ error: any }>());

export const deleteDrawingOverlay = createAction(
  '[Drawings] Delete Drawing Overlay',
  props<{ drawingOverlayId: string }>()
);

export const deleteDrawingOverlaySuccess = createAction(
  '[Drawings] Delete Drawing Overlay Success',
  props<{ drawingOverlayId: string }>()
);

export const deleteDrawingOverlayError = createAction(
  '[Drawings] Delete Drawing Overlay Error',
  props<{ error: any }>()
);

export const scaleChange = createAction(
  '[Drawings] Scale Change',
  props<{ newScale: Scale; drawing: Drawing; scaleMultiplier: number }>()
);

export const scaleChangeFailed = createAction('[Drawings] Scale Change Failed', props<{ drawingId: any }>());

export const scaleChangeSuccess = createAction(
  '[Drawings] Scale Change Success',
  props<{ drawingId: any; newScale: Scale }>()
);

export const setDrawingsAutoRenameCheckbox = createAction(
  '[Drawings] Set Drawings Auto Rename Checkbox',
  props<{ isAutoRenameEnabled: boolean }>()
);
