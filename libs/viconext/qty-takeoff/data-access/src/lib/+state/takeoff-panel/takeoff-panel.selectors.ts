import { createSelector } from "@ngrx/store";
import { TakeoffState } from "../takeoff.reducer";
import { getTakeoffState } from "../takeoff.selectors";
import { TakeoffPanelState } from "./takeoff-panel.reducer";

export const getTakeoffPanelState = createSelector(
  getTakeoffState,
  (state: TakeoffState) => state.takeoffPanel
);

export const getIsTakeoffPanelOpen = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isTakeoffPanelOpen
);

export const getIsTakeoffPanelBusy = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isTakeoffPanelBusy
);
