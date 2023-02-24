import { createSelector } from "@ngrx/store";
import { TakeoffPricing } from "libs/hcui/takeoff/shared/model/src/lib/takeoff-pricing.model";
import { SharedTakeoffState } from "../shared-takeoff.reducer";
import { getSharedTakeoffState } from "../shared-takeoff.selectors";

export const getTakeoffPricing = createSelector(
  getSharedTakeoffState, 
  (state: SharedTakeoffState) => state.activeTakeoff?.pricing as TakeoffPricing);