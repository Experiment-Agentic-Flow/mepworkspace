import { createReducer, on } from '@ngrx/store';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import * as TakeoffAction from '../takeoff.actions';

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
  on(TakeoffAction.takeoffContentLoading, (state) => ({
    ...state,
    isTakeoffPanelBusy: true,
    isTakeoffPanelOpen: true,
  })),
  on(TakeoffAction.takeoffCommitFailure, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
  })),
);