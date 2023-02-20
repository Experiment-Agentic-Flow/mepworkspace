import { ItemMeasureType } from "@hcworkspace/data-models/estimate-models";
import { createAction, props } from "@ngrx/store";

export const takeoffCountUpdated = createAction(
  '[Shared Takeoff] Takeoff Count Updated', 
  props<{ count: number }>());

export const takeoffLengthUpdated = createAction(
  '[Shared Takeoff] Takeoff Length Updated',
  props<{ length: number }>()
);

export const takeoffCountCleared = createAction('[Shared Takeoff] Takeoff Count Cleared');

export const takeoffLengthCleared = createAction('[Shared Takeoff] Takeoff Length Cleared');

export const measureTypeSelected = createAction(
  '[Shared Takeoff] Measure Type Selected',
  props<{ measureType: ItemMeasureType }>()
);