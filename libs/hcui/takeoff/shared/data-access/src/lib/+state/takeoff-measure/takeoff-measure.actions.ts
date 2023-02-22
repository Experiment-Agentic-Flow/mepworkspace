import { ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { createAction, props } from "@ngrx/store";

export const takeoffCountUpdated = createAction(
  '[Shared Takeoff Measure] Count Updated', 
  props<{ count: number }>());

export const takeoffLengthUpdated = createAction(
  '[Shared Takeoff Measure] Length Updated',
  props<{ length: number }>()
);

export const takeoffCountCleared = createAction('[Shared Takeoff Measure] Count Cleared');

export const takeoffLengthCleared = createAction('[Shared Takeoff Measure] Length Cleared');

export const measureTypeSelected = createAction(
  '[Shared Takeoff Measure] Measure Type Selected',
  props<{ measureType: ItemMeasureType }>()
);