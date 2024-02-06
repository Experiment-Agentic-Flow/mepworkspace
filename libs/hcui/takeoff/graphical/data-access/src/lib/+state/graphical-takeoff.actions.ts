import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { createAction, props } from '@ngrx/store';

export const saveAnnotationsFailure = createAction(
  '[GraphicalTakeoff] Save Annotations Failure',
  props<{ error: any }>()
);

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

export const updateLineItemByChangingAnnotationGroup = createAction(
  '[GraphicalTakeoff] Update Line Item By Changing Annotation Group',
  props<{
    itemIds: string[];
    annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
  }>()
);

export const saveTakeoffCompleted = createAction('[GraphicalTakeoff] Save Takeoff Completed');

export const initializeStateForCreateLineItemsAnnotation = createAction(
  '[GraphicalTakeoff] Initialize State For Create Line Items Annotation'
);
