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

export const broadcastStartDrawingTakeoff = createAction(
  '[Split Primary Drawing Broadcast] Start Drawing Takeoff',
  (payload: { takeoffTool: CanvasCommand, estimateLineItemId: string; }) => ({ payload })
);
