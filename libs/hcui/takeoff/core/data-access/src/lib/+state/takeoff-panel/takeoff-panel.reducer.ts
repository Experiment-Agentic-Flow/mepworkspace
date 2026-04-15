import { createReducer, on } from '@ngrx/store';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import * as CoreTakeoffAction from '../core-takeoff.actions';

export interface TakeoffPanelState {
  isTakeoffPanelOpen: boolean;
  isTakeoffPanelBusy: boolean;
  contentLoadFailed: boolean;
}

export const initialPanelState: TakeoffPanelState = {
  isTakeoffPanelOpen: false,
  isTakeoffPanelBusy: false,
  contentLoadFailed: false,
};

export const takeoffPanelReducer = createReducer<TakeoffPanelState>(
  initialPanelState,
  on(TakeoffPanelAction.panelCancelled, TakeoffPanelAction.panelClosed, (state) => ({
    ...state,
    isTakeoffPanelOpen: false,
    isTakeoffPanelBusy: false,
  })),
  on(TakeoffPanelAction.requestLinkedMeasureCommit, (state) => ({
    ...state,
    isTakeoffPanelBusy: true,
  })),
  on(TakeoffPanelAction.takeoffPanelCommitted, (state) => ({
    ...state,
    isTakeoffPanelBusy: true,
  })),
  on(CoreTakeoffAction.contentLoading, (state, action) => ({
    ...state,
    isTakeoffPanelBusy: true,
    isTakeoffPanelOpen: true,
    contentLoadFailed: false,
  })),
  on(CoreTakeoffAction.contentLoadingFailure, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
    isTakeoffPanelOpen: true,
    contentLoadFailed: true,
  })),
  on(CoreTakeoffAction.contentLoadingForEdit, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
    isTakeoffPanelOpen: true,
  })),
  on(CoreTakeoffAction.takeoffCommitFailure, CoreTakeoffAction.takeoffEditFailure, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
  })),
  on(CoreTakeoffAction.detailsLoaded, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
  }))
);
