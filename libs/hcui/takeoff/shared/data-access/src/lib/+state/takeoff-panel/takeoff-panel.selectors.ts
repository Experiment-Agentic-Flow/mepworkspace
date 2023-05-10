import { createSelector } from "@ngrx/store";
import { SharedTakeoffState } from "../shared-takeoff.reducer";
import { getSharedTakeoffState } from "../shared-takeoff.selectors";
import { TakeoffPanelState } from "./takeoff-panel.reducer";

export const getTakeoffPanelState = createSelector(
  getSharedTakeoffState,
  (state: SharedTakeoffState) => state.takeoffPanel
);

export const getIsTakeoffPanelOpen = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isTakeoffPanelOpen
);

export const getIsTakeoffPanelBusy = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isTakeoffPanelBusy
);
