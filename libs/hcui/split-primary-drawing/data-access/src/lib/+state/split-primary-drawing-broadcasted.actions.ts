import { createAction } from '@ngrx/store';

export const broadcastedCombinePrimaryDrawing = createAction(
  '[Broadcasted Split Primary Drawing] Combine Primary Drawing'
);

export const broadcastedShowSnackbarForLinkAnnotation = createAction(
  '[Broadcasted Split Primary Drawing] Show Snackbar For Link Annotation',
  (payload: { selectedLineItemId: string }) => ({ payload })
);

export const linkLineItemAnnotation = createAction(
  '[Broadcasted Split Primary Drawing] Link LineItem Annotation',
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
