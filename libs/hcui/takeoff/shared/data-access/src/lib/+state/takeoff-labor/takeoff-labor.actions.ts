import { createAction, props } from "@ngrx/store";

export const takeoffLaborLoaded = createAction(
  '[Shared Takeoff] Takeoff Labor Loaded',
  props<{ labor: number; laborUnit: number }>()
);

export const takeoffLaborCalculated = createAction(
  '[Shared Takeoff] Takeoff Labor Calculated',
  props<{ laborTotal: number }>()
);
