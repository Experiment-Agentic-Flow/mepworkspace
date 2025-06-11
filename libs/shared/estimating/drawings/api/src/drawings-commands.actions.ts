import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { createAction, props } from '@ngrx/store';

export const scaleChangeSuccess = createAction(
  '[Drawings] Scale Change Success',
  props<{ drawingId: string; newScale: Scale; }>()
);