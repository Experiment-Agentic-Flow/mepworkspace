import { createAction, union } from "@ngrx/store";

export const updateTakeoffByScaleChangeFailed = createAction(
  '[Drawings API] Update Takeoff By Scale Change Failed'
);

export const DrawingsCommands = {
  updateTakeoffByScaleChangeFailed
};

const allDrawingsCommands = union(DrawingsCommands);
export type DrawingsCommandsUnion = typeof allDrawingsCommands;