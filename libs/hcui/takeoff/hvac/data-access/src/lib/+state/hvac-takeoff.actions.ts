import { EstimateLineItem } from "@hcworkspace/takeoff/estimate/model";
import { createAction, props } from "@ngrx/store";

export const contentSelected = createAction(
  '[HVAC Takeoff] Content Selected', 
  props<{ content: EstimateLineItem }>()
);