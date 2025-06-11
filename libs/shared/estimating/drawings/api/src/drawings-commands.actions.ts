import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { createAction, props, union } from '@ngrx/store';

export const scaleChangeSuccess = createAction(
  '[Drawings] Scale Change Success',
  props<{ drawingId: string; newScale: Scale; }>()
);

export const updateTakeoffByScaleChangeFailed = createAction(
  '[Drawings API] Update Takeoff By Scale Change Failed'
);

export const DrawingsCommands = {
  updateTakeoffByScaleChangeFailed
};

const allDrawingsCommands = union(DrawingsCommands);
export type DrawingsCommandsUnion = typeof allDrawingsCommands;