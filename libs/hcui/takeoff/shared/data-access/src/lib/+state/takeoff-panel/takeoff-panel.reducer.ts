import { createReducer, on } from '@ngrx/store';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import * as SharedTakeoffAction from '../shared-takeoff.actions';

export interface TakeoffPanelState {
  isTakeoffPanelOpen: boolean;
  isTakeoffPanelBusy: boolean;
}

export const initialPanelState: TakeoffPanelState = {
  isTakeoffPanelOpen: false,
  isTakeoffPanelBusy: false,
};

export const takeoffPanelReducer = createReducer<TakeoffPanelState>(
  initialPanelState,
  on(TakeoffPanelAction.takeoffPanelCancelled, TakeoffPanelAction.takeoffPanelClosed, (state) => ({
    ...state,
    isTakeoffPanelOpen: false,
    isTakeoffPanelBusy: false,
  })),
  on(TakeoffPanelAction.takeoffPanelCommitted, (state) => ({
    ...state,
    isTakeoffPanelBusy: true,
  })),
  on(SharedTakeoffAction.takeoffContentLoading, (state) => ({
    ...state,
    isTakeoffPanelBusy: true,
    isTakeoffPanelOpen: true,
  })),
  on(SharedTakeoffAction.takeoffContentLoadingFailure, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
    isTakeoffPanelOpen: false,
  })),
  on(SharedTakeoffAction.takeoffCommitFailure, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
  })),
  on(SharedTakeoffAction.takeoffDetailsLoaded, (state) => ({
    ...state,
   isTakeoffPanelBusy: false
  }))
);
