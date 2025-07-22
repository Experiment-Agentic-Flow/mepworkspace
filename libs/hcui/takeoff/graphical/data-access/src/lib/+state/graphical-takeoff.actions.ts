import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/takeoff/orchestrator/data-access';
import { createAction, props } from '@ngrx/store';

export const saveAnnotationsFailure = createAction(
  '[GraphicalTakeoff] Save Annotations Failure',
  props<{ error: any }>()
);

export const updateAnnotationGroupsSuccess = createAction(
  '[GraphicalTakeoff] Update Annotation Groups Success',
  props<{ annotationGroups: AnnotationGroup[] }>()
);

export const updateAnnotationGroupsFailure = createAction(
  '[GraphicalTakeoff] Update Annotation Groups Failure',
  props<{ message: any }>()
);

export const updateLineItemsAnnotationGroups = createAction(
  '[GraphicalTakeoff] Update Line Items Annotation Groups',
  props<{
    updateLineItemsBatch: {
      annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
    }[];
  }>()
);

export const deleteLineItemsByAnnotationGroup = createAction(
  '[GraphicalTakeoff] Delete Line Items By Annotation Group',
  props<{ itemIds: string[]; fittingId: string }>()
);

export const deleteLineItemsByAnnotations = createAction(
  '[GraphicalTakeoff] Delete Line Items By Annotations',
  props<{
    itemIds: string[];
    annotationsDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number } [];
  }>()
);

export const updateLineItemsByChangingAnnotationGroups = createAction(
  '[GraphicalTakeoff] Update Line Items By Changing Annotation Groups',
  props<{
    updateLineItemsBatch: {
      itemIds: string[];
      annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
    }[];
  }>()
);

export const saveTakeoffCompleted = createAction('[GraphicalTakeoff] Save Takeoff Completed');

export const initializeStateForCreateLineItemsAnnotation = createAction(
  '[GraphicalTakeoff] Initialize State For Create Line Items Annotation'
);

export const updateTakeoff = createAction(
  '[GraphicalTakeoff] Update Takeoff',
  props<{
    updateTakeoffInformation: UpdateTakeoffSagaRequest;
    actionType: ActionType;
  }>()
);

export const updateTakeoffSuccess = createAction(
  '[GraphicalTakeoff] Update Takeoff Success',
  props<{ annotationGroupSaveObjects: AnnotationGroupSaveObject[] }>()
);

export const updateTakeoffFailed = createAction('[GraphicalTakeoff] Update Takeoff Failed');

export const updateTakeoffByScaleChangeSuccess = createAction(
  '[GraphicalTakeoff] Update Takeoff By Scale Change Success',
  props<{ drawingId: string; newScale: Scale }>()
);
