import { createReducer, on } from '@ngrx/store';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import * as TakeoffAction from '../takeoff.actions';

export interface TakeoffPanelState {
  isTakeoffPanelOpen: boolean;
}

export const initialPanelState: TakeoffPanelState = {
  isTakeoffPanelOpen: false,
};

export const takeoffPanelReducer = createReducer<TakeoffPanelState>(
  initialPanelState,
  on(TakeoffPanelAction.takeoffPanelOpened, (state) => ({
    ...state,
    isTakeoffPanelOpen: true,
  })),
  on(TakeoffPanelAction.takeoffPanelCancelled, TakeoffPanelAction.takeoffPanelClosed, (state) => ({
    ...state,
    isTakeoffPanelOpen: false,
  })),
);