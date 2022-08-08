import { createAction, props } from '@ngrx/store';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';

export const saveAnnotations = createAction('[GraphicalTakeoff] Save Annotations');

export const saveAnnotationsSuccess = createAction(
  '[GraphicalTakeoff] Save Annotations Success',
  props<{ data: any }>()
);

export const saveAnnotationsFailure = createAction(
  '[GraphicalTakeoff] Save Annotations Failure',
  props<{ error: any }>()
);

export const updateScale = createAction(
  '[GraphicalTakeoff] Update Estimate Line Items Scale',
  props<{ drawingId: string; scaleMultiplierRatio: number }>()
);

export const updateScaleSuccess = createAction(
  '[GraphicalTakeoff] Update Estimate Line Items Scale Success',
  props<{ drawingId: string }>()
);

export const updateScaleFailure = createAction(
  '[GraphicalTakeoff] Update Estimate Line Items Scale Failure',
  props<{ message: any }>()
);

export const auditTrailRefreshed = createAction('[GraphicalTakeoff] Audit Trail Refreshed');

export const updateAnnotationGroup = createAction(
  '[GraphicalTakeoff] Update Annotation Group',
  props<{ annotationGroup: AnnotationGroup; quantity: number }>()
);

export const updateAnnotationGroupSuccess = createAction('[GraphicalTakeoff] Update Annotation Group Success');

export const updateAnnotationGroupFailure = createAction(
  '[GraphicalTakeoff] Update Annotation Group Failure',
  props<{ message: any }>()
);

export const updateLineItemAnnotationGroup = createAction(
  '[GraphicalTakeoff] Update Line Item Annotation Group',
  props<{ annotationGroup: AnnotationGroup; count: number; length: number }>()
);

export const deleteTakeoff = createAction(
  '[GraphicalTakeoff] Delete Takeoff',
  props<{ estimateLineItemId: string; itemDescription: string }>()
);

export const deleteTakeoffSuccess = createAction(
  '[GraphicalTakeoff] Delete Takeoff Success',
  props<{ estimateLineItemId: string }>()
);

export const deleteTakeoffFailure = createAction(
  '[GraphicalTakeoff] Delete Takeoff Failure',
  props<{ message: any }>()
);

export const deleteTakeoffCommandSent = createAction('[GraphicalTakeoff] Delete Takeoff Canvas Command Sent');

export const generateAutomaticFittings = createAction(
  '[GraphicalTakeoff] Generate Automatic Fittings',
  props<{ estimateLineItem: EstimateLineItem }>()
);

export const generateAutomaticFittingsSuccess = createAction(
  '[GraphicalTakeoff] Generate Automatic Fittings Success',
  props<{ estimateLineItem: EstimateLineItem; automaticFittings: EstimateLineItem[] }>()
);

export const generateAutomaticFittingsFailure = createAction(
  '[GraphicalTakeoff] Generate Automatic Fittings Failure',
  props<{ error: any }>()
);

export const deleteLineItemsByAnnotationGroup = createAction(
  '[GraphicalTakeoff] Delete Line Items By Annotation Group',
  props<{ itemIds: string[]; fittingId: string }>()
);

export const deleteLineItemsByAnnotations = createAction(
  '[GraphicalTakeoff] Delete Line Items By Annotations',
  props<{
    itemIds: string[];
    annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
  }>()
);

export const saveTakeoffBySagaCompleted = createAction(
  '[GraphicalTakeoff] Save Takeoff By Saga Completed'
);

export const initializeStateForSagaTakeoff = createAction(
  '[GraphicalTakeoff] Initialize State For Saga Takeoff'
);
