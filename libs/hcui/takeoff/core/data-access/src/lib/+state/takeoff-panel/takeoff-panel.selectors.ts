import { createSelector } from '@ngrx/store';
import { CoreTakeoffState } from '../core-takeoff.reducer';
import { getSharedTakeoffState } from '../core-takeoff.selectors';
import { TakeoffPanelState } from './takeoff-panel.reducer';

export const getTakeoffPanelState = createSelector(
  getSharedTakeoffState,
  (state: CoreTakeoffState) => state.takeoffPanel
);

export const getIsTakeoffPanelOpen = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isTakeoffPanelOpen
);

export const getIsTakeoffPanelBusy = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isTakeoffPanelBusy
);
