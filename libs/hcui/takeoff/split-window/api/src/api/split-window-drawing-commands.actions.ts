import { createAction, props, union } from '@ngrx/store';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';


export const updateTakeoffByScaleChange = createAction(
  '[Split Window Drawing API] Update Takeoff By Scale Change',
  props<{ estimateId: string; scale: Scale; drawingId: string; scaleMultiplier: number }>()
);

export const SplitWindowDrawingCommands = {
  updateTakeoffByScaleChange
};

const allSplitWindowDrawingCommand = union(SplitWindowDrawingCommands);
export type SplitWindowDrawingCommandsUnion = typeof allSplitWindowDrawingCommand;
