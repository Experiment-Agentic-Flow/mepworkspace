import { createSelector } from "@ngrx/store";
import { getSharedTakeoffState } from "../shared-takeoff.selectors";
import { SharedTakeoffState } from "../shared-takeoff.reducer";

export const getIsTakeoffPanelOpen = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => state.isTakeoffPanelOpen
);

export const getIsTakeoffPanelBusy = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => state.isTakeoffPanelBusy
);
