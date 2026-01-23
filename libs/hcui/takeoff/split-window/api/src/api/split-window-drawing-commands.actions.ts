import { createAction, props } from '@ngrx/store';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

export const scaleChangeInProgress = createAction('[Wbs Api] Scale Change In Progress',
  props<{ newScale: Scale; drawing: Drawing; scaleMultiplierRatio: number }>())

export const SplitWindowDrawingCommands = {
  scaleChangeInProgress,
};
