import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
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

export const updateTakeoff = createAction(
  '[GraphicalTakeoff] Update Takeoff',
  props<{
    updateTakeoffInformation: {
      estimateId: string;
      estimateLineItemQuantityUpdates: { estimateLineItemId: string; lenght: number; count: number }[];
      //annotationsUpdates: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
    };
  }>()
);

export const updateTakeoffSuccess = createAction('[GraphicalTakeoff] Update Takeoff Success');

export const updateTakeoffFailed = createAction('[GraphicalTakeoff] Update Takeoff Failed');
