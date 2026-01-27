import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { createAction, props, union } from '@ngrx/store';
import { Drawing } from '../../model/src';

export const applyScaleChange = createAction(
  '[Drawings] Apply Scale Change',
  props<{ drawingId: string; newScale: Scale }>()
);

export const syncScaleChange = createAction(
  '[Drawings] Sync Scale Change',
  props<{ drawingId: string; newScale: Scale }>()
);

export const revertScaleChange = createAction('[Drawings API] Revert Scale Change', props<{ drawingId: any }>());

export const selectDrawing = createAction('[Drawings API] Select Drawing', props<{ drawingId: string }>());

export const scaleChangeInProgress = createAction(
  '[Drawings API] Scale Change In Progress',
  props<{ newScale: Scale; drawing: Drawing; scaleMultiplier: number }>()
);

export const DrawingCommands = {
  applyScaleChange,
  revertScaleChange,
  selectDrawing,
  syncScaleChange
};

const allDrawingsCommands = union(DrawingCommands);
export type DrawingsCommandsUnion = typeof allDrawingsCommands;
