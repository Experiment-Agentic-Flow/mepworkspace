import { createAction } from '@ngrx/store';
import { CanvasCommand } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

export const splitPrimaryDrawing = createAction('[Split Primary Drawing] Split Primary Drawing');

export const combinePrimaryDrawing = createAction('[Split Primary Drawing] Combine Primary Drawing');

export const setIsPrimaryDrawingDetached = createAction('[Split Primary Drawing] Set Is Primary Drawing Detached');

export const showSnackbarToLinkAnnotation = createAction(
  '[Split Primary Drawing] Show Snackbar To Link Annotation',
  (payload: { selectedLineItemId: string; itemDescription: string; takeoffTool: CanvasCommand }) => ({ payload })
);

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
    };
  }) => ({ payload })
);

export const linkLineItemAnnotationCompleted = createAction(
  '[Split Primary Drawing] Link LineItem Annotation Completed'
);

export const linkLineItemAnnotationFailed = createAction('[Split Primary Drawing] Link LineItem Annotation Failed');
