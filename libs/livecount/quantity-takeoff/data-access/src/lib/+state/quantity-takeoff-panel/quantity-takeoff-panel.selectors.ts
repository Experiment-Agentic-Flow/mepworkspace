import { createSelector } from "@ngrx/store";
import { QuantityTakeoffState } from "../quantity-takeoff.reducer";
import { getQuantityTakeoffState} from '../quantity-takeoff.selectors';
import { QuantityTakeoffPanelState } from "./quantity-takeoff-panel.reducer";

export const getQuantityTakeoffPanelState = createSelector(
  getQuantityTakeoffState,
  (state: QuantityTakeoffState) => state.quantityTakeoffPanel
);

export const getIsQuantityTakeoffPanelOpen = createSelector(
  getQuantityTakeoffPanelState,
  (state: QuantityTakeoffPanelState) => state.isQuantityTakeoffPanelOpen
);