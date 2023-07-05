import { createReducer, on } from '@ngrx/store';
import * as QuantityTakeoffPanelAction from './quantity-takeoff-panel.actions';
import * as QuantityTakeoffAction from '../quantity-takeoff.actions';

export interface QuantityTakeoffPanelState {
  isQuantityTakeoffPanelOpen: boolean;
}

export const initialPanelState: QuantityTakeoffPanelState = {
  isQuantityTakeoffPanelOpen: false,
};

export const quantityTakeoffPanelReducer = createReducer<QuantityTakeoffPanelState>(
  initialPanelState,
  on(QuantityTakeoffPanelAction.quantityTakeoffPanelOpened, QuantityTakeoffAction.activateQuantityTakeoffPanel, (state) => ({
    ...state,
    isQuantityTakeoffPanelOpen: true,
  })),
  on(QuantityTakeoffPanelAction.quantityTakeoffPanelCancelled, QuantityTakeoffPanelAction.quantityTakeoffPanelClosed, QuantityTakeoffPanelAction.quantityTakeoffPanelCommitted, (state) => ({
    ...state,
    isQuantityTakeoffPanelOpen: false,
  })),
);