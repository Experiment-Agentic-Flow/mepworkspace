import { createSelector } from '@ngrx/store';
import { CoreTakeoffState } from '../core-takeoff.reducer';
import { getCoreTakeoffState } from '../core-takeoff.selectors';
import { TakeoffPanelState } from './takeoff-panel.reducer';

export const getTakeoffPanelState = createSelector(
  getCoreTakeoffState,
  (state: CoreTakeoffState) => state.takeoffPanel
);

export const getIsTakeoffPanelOpen = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isTakeoffPanelOpen
);

export const getIsTakeoffPanelOpenForEdit = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isInEditMode && state.isTakeoffPanelOpen
);

export const getIsTakeoffPanelOpenForLinking = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isInLinkingMode && state.isTakeoffPanelOpen
);

export const getIsInLinkingMode = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isInLinkingMode
);


export const getIsTakeoffPanelBusy = createSelector(
  getTakeoffPanelState,
  (state: TakeoffPanelState) => state.isTakeoffPanelBusy
);
