import { TakeoffPricing } from "@hcworkspace/hcui/takeoff/shared/model";
import { createSelector } from "@ngrx/store";
import { SharedTakeoffState } from "../shared-takeoff.reducer";
import { getSharedTakeoffState } from "../shared-takeoff.selectors";

export const getTakeoffPricing = createSelector(
  getSharedTakeoffState, 
  (state: SharedTakeoffState) => state.activeTakeoff?.pricing as TakeoffPricing);