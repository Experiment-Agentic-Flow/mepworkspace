import { createReducer, on } from '@ngrx/store';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import * as CoreTakeoffAction from '../core-takeoff.actions';

export interface TakeoffPanelState {
  isTakeoffPanelOpen: boolean;
  isTakeoffPanelBusy: boolean;
  isInEditMode: boolean;
  isInLinkingMode: boolean;
}

export const initialPanelState: TakeoffPanelState = {
  isTakeoffPanelOpen: false,
  isTakeoffPanelBusy: false,
  isInEditMode: false,
  isInLinkingMode: false,
};

export const takeoffPanelReducer = createReducer<TakeoffPanelState>(
  initialPanelState,
  on(TakeoffPanelAction.panelCancelled, TakeoffPanelAction.panelClosed, (state) => ({
    ...state,
    isTakeoffPanelOpen: false,
    isTakeoffPanelBusy: false,
    isInEditMode: false,
    isInLinkingMode: false,
  })),
  on(TakeoffPanelAction.panelCommitted, (state) => ({
    ...state,
    isTakeoffPanelBusy: true,
  })),
  on(CoreTakeoffAction.contentLoading, (state, action) => ({
    ...state,
    isTakeoffPanelBusy: true,
    isTakeoffPanelOpen: true,
    isInEditMode: false,
    isInLinkingMode: false,
  })),
  on(CoreTakeoffAction.contentLoadingForLinking, (state, action) => ({
    ...state,
    isTakeoffPanelBusy: true,
    isTakeoffPanelOpen: true,
    isInEditMode: false,
    isInLinkingMode: true,
  })),
  on(CoreTakeoffAction.contentLoadingFailure, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
    isTakeoffPanelOpen: false,
    isInEditMode: false,
    isInLinkingMode: false,
  })),
  on(CoreTakeoffAction.contentLoadingForEdit, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
    isTakeoffPanelOpen: true,
    isInEditMode: true,
    isInLinkingMode: false,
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
