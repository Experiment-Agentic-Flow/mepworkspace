import { TakeoffLabor } from "@hcworkspace/hcui/takeoff/shared/model";
import { createSelector } from "@ngrx/store";
import { SharedTakeoffState } from "../shared-takeoff.reducer";
import { getSharedTakeoffState } from "../shared-takeoff.selectors";

export const getTakeoffLabor = createSelector(
  getSharedTakeoffState, 
  (state: SharedTakeoffState) => state.activeTakeoff?.labor as TakeoffLabor);