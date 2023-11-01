import { createReducer, on } from '@ngrx/store';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import * as CoreTakeoffAction from '../core-takeoff.actions';

export interface TakeoffPanelState {
  isTakeoffPanelOpen: boolean;
  isTakeoffPanelBusy: boolean;
  isTakeoffPanelOpenForEdit: boolean;
}

export const initialPanelState: TakeoffPanelState = {
  isTakeoffPanelOpen: false,
  isTakeoffPanelBusy: false,
  isTakeoffPanelOpenForEdit: false,
};

export const takeoffPanelReducer = createReducer<TakeoffPanelState>(
  initialPanelState,
  on(TakeoffPanelAction.panelCancelled, TakeoffPanelAction.panelClosed, (state) => ({
    ...state,
    isTakeoffPanelOpen: false,
    isTakeoffPanelBusy: false,
    isTakeoffPanelOpenForEdit: false,
  })),
  on(TakeoffPanelAction.panelCommitted,TakeoffPanelAction.panelSaveChanges, (state) => ({
    ...state,
    isTakeoffPanelBusy: true,
  })),
  on(CoreTakeoffAction.contentLoading, (state) => ({
    ...state,
    isTakeoffPanelBusy: true,
    isTakeoffPanelOpen: true,
    isTakeoffPanelOpenForEdit: false,
  })),
  on(CoreTakeoffAction.contentLoadingFailure, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
    isTakeoffPanelOpen: false,
    isTakeoffPanelOpenForEdit: false,
  })),
  on(CoreTakeoffAction.contentLoadingForEdit, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
    isTakeoffPanelOpen: true,
    isTakeoffPanelOpenForEdit: true,
  })),
  on(CoreTakeoffAction.takeoffCommitFailure, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
  })),
  on(CoreTakeoffAction.detailsLoaded, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
  }))
);
