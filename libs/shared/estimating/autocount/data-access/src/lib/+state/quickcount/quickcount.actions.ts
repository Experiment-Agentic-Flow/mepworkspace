import { QuickcountProcessResult } from '@hcworkspace/shared/estimating/autocount/model';
import { createAction, props } from '@ngrx/store';

export const processDrawing = createAction(
  '[Quickcount] Process drawing',
  (payload: { drawingUrl: string; drawingFileName: string }) => payload
);
export const processDrawingSuccess = createAction(
  '[Quickcount] Process drawing success',
  (payload: { processId: string }) => payload
);
export const processDrawingFailure = createAction('[Quickcount] Process drawing failure', props<{ error: any }>());

export const loadProcessResult = createAction(
  '[Quickcount] Load process result',
  (payload: { processId: string }) => payload
);

export const loadProcessResultSuccess = createAction(
  '[Quickcount] Load process result Success',
  (payload: { result: QuickcountProcessResult }) => payload
);
export const loadProcessResultFailure = createAction(
  '[Quickcount] Load process result Failure',
  props<{ error: any }>()
);
