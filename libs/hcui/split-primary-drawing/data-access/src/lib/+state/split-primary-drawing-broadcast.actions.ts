import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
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

export const broadcastDeleteAnnotationFailed = createAction(
  '[Split Primary Drawing Broadcast] Delete Annotation Failed'
);

export const broadcastDeleteAnnotationSuccess = createAction(
  '[Split Primary Drawing Broadcast] Delete Annotation Success'
);

export const broadcastDeleteTakeoffFailed = createAction(
  '[Split Primary Drawing Broadcast] Delete Takeoff Failed',
  (payload:{ annotationGroupId: string }) => ({ payload })
);


