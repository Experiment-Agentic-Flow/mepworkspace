import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { createAction, props } from '@ngrx/store';

export const splitWindowDrawing = createAction('[Split Window Drawing] Split Window Drawing');

export const combineWindowDrawing = createAction('[Split Window Drawing] Combine Window Drawing');

export const setIsWindowDrawingDetached = createAction('[Split Window Drawing] Set Is Window Drawing Detached');

export const linkLineItemAnnotation = createAction(
  '[Split Window Drawing] Link LineItem Annotation',
  (payload: {
    linkItem: {
      measurementId: string;
      count: number;
      estimateId: string;
      estimateLineItemId: string;
      length: number;
      itemDescription: string;
      annotationSourceName: string;
      drawingId: string;
      annotationGroupToSave?: AnnotationGroup;
    };
  }) => ({ payload })
);

export const linkLineItemAnnotationCompleted = createAction(
  '[Split Window Drawing] Link LineItem Annotation Completed'
);

export const startDeleteTakeoff = createAction(
  '[Split Window Drawing] Start DeleteTakeoff',
  (payload: { estimateLineItemIdList: string[]; annotationGroupIdList: string[]; estimateId: string }) => ({ payload })
);

export const deleteTakeoffCompleted = createAction('[Split Window Drawing] Delete Takeoff Completed');

export const setTakeoffInProgressQty = createAction(
  '[Split Window Drawing] Set Takeoff In Progress Qty',
  (payload: { qty: Quantities }) => payload
);

export const commitTakeoff = createAction(
  '[Split Window Drawing] Commit Takeoff',
  (payload: { annotationGroupPersistenceData: AnnotationGroupPersistenceData }) => ({ payload })
);

export const cancelTakeoff = createAction('[Split Window Drawing] Cancel Takeoff');

export const updateLineItemsByChangingAnnotationGroups = createAction(
  '[Split Window Drawing] Update Line Items By Changing Annotation Groups',
  (payload: {
    batchToSend: {
      annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
    }[];
  }) => ({ payload })
);

export const updateTakeoffWithSaga = createAction(
  '[Split Window Drawing] Update Takeoff With Saga',
  props<{
    updateTakeoffInformation: UpdateTakeoffSagaRequest;
  }>()
);

export const cancelLinkAnnotation = createAction('[Split Window Drawing] Cancel Link Annotation');

export const toggleTakeoffOnDrawingCompare = createAction(
  '[Split Window Drawing] Toggle Takeoff on Drawing Compare',
  (payload: { toggleTakeoff: boolean }) => ({ payload })
);

export const setIsWindowDrawingLoaded = createAction(
  '[Split Window Drawing] Set Is Window Drawing Loaded',
  props<{ isWindowDrawingLoaded: boolean }>()
);

export const setIsWindowDrawingDisabled = createAction(
  '[Split Window Drawing] Set Is Window Drawing Disabled',
  props<{ isWindowDrawingDisabled: boolean }>()
);

export const selectAnnotationByEstimateLineItemId = createAction(
  '[Split Window Drawing] Select Annotation By Estimate Line Item Id',
  props<{ selectedLineItemId: string }>()
);

export const updateTakeoffByScaleChange = createAction(
  '[Split Window Drawing] Update Takeoff By Scale Change',
  props<{ estimateId: string; scale: Scale; drawingId: string; scaleMultiplier: number }>()
);

export const commitGraphicalTakeoff = createAction('[Split Window Drawing] Commit Graphical Takeoff');

export const selectDrawing = createAction('[Split Window Drawing] Select Drawing', props<{ drawingId: string }>());

export const SplitWindowActions = {
  splitWindowDrawing,
  combineWindowDrawing,
  setIsWindowDrawingDetached,
  linkLineItemAnnotation,
  linkLineItemAnnotationCompleted,
  startDeleteTakeoff,
  deleteTakeoffCompleted,
  setTakeoffInProgressQty,
  commitTakeoff,
  cancelTakeoff,
  updateLineItemsByChangingAnnotationGroups,
  cancelLinkAnnotation,
  toggleTakeoffOnDrawingCompare,
  setIsWindowDrawingLoaded,
  setIsWindowDrawingDisabled,
  selectAnnotationByEstimateLineItemId,
  updateTakeoffByScaleChange,
  commitGraphicalTakeoff,
  selectDrawing,
  updateTakeoffWithSaga,
};
