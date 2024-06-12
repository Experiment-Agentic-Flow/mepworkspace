import { AnnotationGroup, AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { createAction, props } from '@ngrx/store';

export const splitPrimaryDrawing = createAction('[Split Primary Drawing] Split Primary Drawing');

export const combinePrimaryDrawing = createAction('[Split Primary Drawing] Combine Primary Drawing');

export const setIsPrimaryDrawingDetached = createAction('[Split Primary Drawing] Set Is Primary Drawing Detached');

export const linkLineItemAnnotation = createAction(
  '[Split Primary Drawing] Link LineItem Annotation',
  (payload: {
    linkItem: {
      annotationGroupId: string;
      count: number;
      estimateId: string;
      estimateLineItemId: string;
      length: number;
      itemDescription: string;
      annotationSourceName: string;
    };
  }) => ({ payload })
);

export const linkLineItemAnnotationCompleted = createAction(
  '[Split Primary Drawing] Link LineItem Annotation Completed'
);

export const updateScale = createAction(
  '[Split Primary Drawing] Update Scale',
  (payload: { drawingId: string; scaleMultiplier: number }) => ({ payload })
);

export const startDeleteTakeoff = createAction(
  '[Split Primary Drawing] Start DeleteTakeoff',
  (payload: { estimateLineItemId: string; annotationGroupId: string; estimateId: string }) => ({ payload })
);

export const deleteTakeoffCompleted = createAction('[Split Primary Drawing] Delete Takeoff Completed');

export const setCurrentAnnotationGroup = createAction(
  '[Split Primary Drawing] Set Current Annotation',
  (payload: { currentAnnotation: AnnotationGroup }) => ({ payload })
);

export const commitTakeoff = createAction('[Split Primary Drawing] Commit Takeoff');

export const cancelTakeoff = createAction('[Split Primary Drawing] Cancel Takeoff');

export const updateLineItemByChangingAnnotationGroup = createAction(
  '[Split Primary Drawing] Update Line Item By Changing Annotation Group',
  (payload: {
    itemIds: string[];
    annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
  }) => ({ payload })
);

export const cancelLinkAnnotation = createAction('[Split Primary Drawing] Cancel Link Annotation');

export const toggleTakeoffOnDrawingCompare = createAction(
  '[Split Primary Drawing] Toggle Takeoff on Drawing Compare',
  (payload: { toggleTakeoff: boolean }) => ({ payload })
);

export const saveAnnotationGroups = createAction(
  '[Split Primary Drawing] Save Annotation Groups',
  (payload: AnnotationGroupSaveObject[]) => ({ payload })
);

export const setIsPrimaryDrawingLoaded = createAction(
  '[Split Primary Drawing] Set Is Primary Drawing Loaded',
  props<{ isPrimaryDrawingLoaded: boolean }>()
);

export const setIsPrimaryDrawingDisabled = createAction(
  '[Split Primary Drawing] Set Is Primary Drawing Disabled',
  props<{ isPrimaryDrawingDisabled: boolean }>()
);

export const selectAnnotationByEstimateLineItemId = createAction(
  '[Split Primary Drawing] Select Annotation By Estimate Line Item Id',
  props<{ selectedLineItemId: string }>()
);

