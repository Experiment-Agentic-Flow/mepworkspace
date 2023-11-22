import { createAction } from '@ngrx/store';

export const broadcastedCombinePrimaryDrawing = createAction(
  '[Broadcasted Split Primary Drawing] Combine Primary Drawing',
  (payload: { drawingId: string }) => ({ payload })
);

