import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { createAction } from '@ngrx/store';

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

export const cancelTakeoff = createAction(
  '[Split Primary Drawing] Cancel Takeoff'
);

export const deleteLineItemsByAnnotations = createAction(
  '[Split Primary Drawing] Delete LineItems By Annotations',
  (payload: {
    itemIds: string[];
    annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
  }) => ({ payload })
);

export const updateLineItemByChangingAnnotationGroup = createAction(
  '[Split Primary Drawing] Update Line Item By Changing Annotation Group',
  (payload: {
    itemIds: string[];
    annotationDetails: { annotationGroup: AnnotationGroup; countedCount: number; countedLength: number };
  }) => ({ payload })
);
