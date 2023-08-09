import { ContentItem } from "@hcworkspace/data-models/estimate-models";
//import { EstimateLineItem } from "@hcworkspace/takeoff/estimate/model";
import { createAction, props } from "@ngrx/store";

export const contentSelected = createAction(
  '[HVAC Takeoff] Content Selected', 
  props<{ contentItem: ContentItem }>()
);

export const takeoffCommitted = createAction(
  '[HVAC Takeoff] Committed'
);