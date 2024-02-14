import { createReducer, on } from '@ngrx/store';
import * as TakeoffPanelAction from './takeoff-panel.actions';
import * as CoreTakeoffAction from '../core-takeoff.actions';

export interface TakeoffPanelState {
  isTakeoffPanelOpen: boolean;
  isTakeoffPanelBusy: boolean;
  isInEditMode: boolean;
  isRecommendedItem: boolean;
}

export const initialPanelState: TakeoffPanelState = {
  isTakeoffPanelOpen: false,
  isTakeoffPanelBusy: false,
  isInEditMode: false,
  isRecommendedItem: false,
};

export const takeoffPanelReducer = createReducer<TakeoffPanelState>(
  initialPanelState,
  on(TakeoffPanelAction.panelCancelled, TakeoffPanelAction.panelClosed, (state) => ({
    ...state,
    isTakeoffPanelOpen: false,
    isTakeoffPanelBusy: false,
    isInEditMode: false,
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
    isRecommendedItem: action.isRecommendedItem || false,
  })),
  on(CoreTakeoffAction.contentLoadingFailure, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
    isTakeoffPanelOpen: false,
    isInEditMode: false,
  })),
  on(CoreTakeoffAction.contentLoadingForEdit, (state) => ({
    ...state,
    isTakeoffPanelBusy: false,
    isTakeoffPanelOpen: true,
    isInEditMode: true,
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
