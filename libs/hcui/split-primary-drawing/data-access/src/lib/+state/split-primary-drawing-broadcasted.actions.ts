import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { createAction } from '@ngrx/store';

export const broadcastedCombinePrimaryDrawing = createAction(
  '[Broadcasted Split Primary Drawing] Combine Primary Drawing'
);

export const broadcastedShowSnackbarToLinkAnnotation = createAction(
  '[Broadcasted Split Primary Drawing] Show Snackbar To Link Annotation',
  (payload: { selectedLineItemId: string; itemDescription: string; lineItemType: AnnotationGroupType }) => ({ payload })
);

export const broadcastedLinkLineItemAnnotation = createAction(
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
