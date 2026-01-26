import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { createAction, props, union } from '@ngrx/store';
import { Drawing } from '../../model/src';

export const updateTakeoffByScaleChangeSuccess = createAction(
  '[Drawings] Update Takeoff By Scale Change Success',
  props<{ drawingId: string; newScale: Scale }>()
);

export const updateTakeoffByScaleChangeFailed = createAction(
  '[Drawings API] Update Takeoff By Scale Change Failed',
  props<{ drawingId: any }>()
);

export const selectDrawing = createAction('[Drawings API] Select Drawing', props<{ drawingId: string }>());

export const scaleChangeInProgress = createAction(
  '[Drawings API] Scale Change In Progress',
  props<{ newScale: Scale; drawing: Drawing; scaleMultiplier: number }>()
);

export const DrawingCommands = {
  updateTakeoffByScaleChangeSuccess,
  updateTakeoffByScaleChangeFailed,
  selectDrawing,
};

const allDrawingsCommands = union(DrawingCommands);
export type DrawingsCommandsUnion = typeof allDrawingsCommands;
