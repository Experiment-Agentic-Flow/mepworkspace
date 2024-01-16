import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { createAction } from '@ngrx/store';

export const broadcastCombinePrimaryDrawing = createAction('[Split Primary Drawing Broadcast] Combine Primary Drawing');

export const broadcastShowSnackbarToLinkAnnotation = createAction(
  '[Split Primary Drawing Broadcast] Show Snackbar To Link Annotation',
  (payload: { selectedLineItemId: string; itemDescription: string; takeoffTool: CanvasCommand }) => ({ payload })
);

export const broadcastLinkLineItemAnnotation = createAction(
  '[Split Primary Drawing Broadcast] Link LineItem Annotation',
  (payload: {
    linkItem: {
      annotationGroupId: string;
      count: number;
      estimateId: string;
      estimateLineItemId: string;
      length: number;
      itemDescription: string;
    };
  }) => ({ payload })
);

export const broadcastLinkLineItemAnnotationFailed = createAction(
  '[Split Primary Drawing Broadcast] Link LineItem Annotation Failed'
);

export const broadcastUnlinkAnnotationFailed = createAction(
  '[Split Primary Drawing Broadcast] Unlink Annotation Failed'
);

export const broadcastUpdateScale = createAction(
  '[Split Primary Drawing Broadcast] Update Scale',
  (payload: { drawingId: string; scaleMultiplier: number }) => ({ payload })
);

export const broadcastSetActiveTakeoff = createAction(
  '[Split Primary Drawing Broadcast] Set Active Takeoff',
  (payload: { estimateLineItemId: string; measureType: ItemMeasureType; itemDescription: string }) => ({ payload })
);

export const broadcastChangeMeasureType = createAction(
  '[Split Primary Drawing Broadcast] Change Measure Type',
  (payload: { measureType: ItemMeasureType }) => ({ payload })
);

export const  broadcastStartDeleteTakeoff = createAction(
  '[Split Primary Drawing Broadcast] Start DeleteTakeoff',
  (payload: { estimateLineItemId: string; annotationGroupId: string, estimateId:string }) => ({ payload })
);

export const broadcastDeleteTakeoffFailed = createAction(
  '[Split Primary Drawing Broadcast] Delete Takeoff Failed',
  (payload:{ annotationGroupId: string }) => ({ payload })
);

export const  broadcastSetCurrentAnnotationGroup = createAction(
  '[Split Primary Drawing Broadcast] Set Current Annotation',
  (payload: { currentAnnotation: AnnotationGroup }) => ({ payload })
);

export const broadcastCountCleared = createAction('[Broadcast Takeoff Measure] Count Cleared');

export const broadcastLengthCleared = createAction('[Broadcast Takeoff Measure] Length Cleared');



