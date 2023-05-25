import { Action, ActionReducer, combineReducers, createFeatureSelector, createReducer, INIT, on, State } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import * as QuantityTakeoffPanelAction from './quantity-takeoff-panel/quantity-takeoff-panel.actions';
import { initialPanelState, quantityTakeoffPanelReducer, QuantityTakeoffPanelState } from './quantity-takeoff-panel/quantity-takeoff-panel.reducer';
import { initialDetailState, quantityTakeoffItemDetailReducer, QuantityTakeoffItemDetailsState } from './quantity-takeoff-item-detail/quantity-takeoff-item-detail.reducer';
import { QuantityTakeoffItemQuantitiesState, initialQuantitiesState, quantityTakeoffItemQuantitiesReducer } from './quantity-takeoff-item-quantities/quantity-takeoff-item-quantities.reducer';
import { QuantityTakeoffManagerState, quantityTakeoffManagerReducer } from './quantity-takeoff-manager/quantity-takeoff-manager.reducer';

export const QUANTITY_TAKEOFF_FEATURE_KEY = 'quantityTakeoff';
export const getQuantityTakeoffState = createFeatureSelector<QuantityTakeoffState>(QUANTITY_TAKEOFF_FEATURE_KEY);

export interface QuantityTakeoffPartialState {
  readonly [QUANTITY_TAKEOFF_FEATURE_KEY]: QuantityTakeoffState;
}

export interface QuantityTakeoffIdState {
  value: string;
}

export const quantityTakeoffIdReducer = createReducer(
  { value: undefined },
  on(QuantityTakeoffAction.commitQuantityTakeoff, (state) => ({
    ...state,
    value: Guid.create().toString(),
  }))
);

export interface QuantityTakeoffState {
  id: QuantityTakeoffIdState;
  quantityTakeoffItemDetails: QuantityTakeoffItemDetailsState;
  quantityTakeoffPanel: QuantityTakeoffPanelState;
  quantityTakeoffItemQuantities: QuantityTakeoffItemQuantitiesState;
  quantityTakeoffManager: QuantityTakeoffManagerState
}

export const quantityTakeoffReducer = combineReducers<QuantityTakeoffState>({
  id: quantityTakeoffIdReducer,
  quantityTakeoffItemDetails: quantityTakeoffItemDetailReducer,
  quantityTakeoffPanel: quantityTakeoffPanelReducer,
  quantityTakeoffItemQuantities: quantityTakeoffItemQuantitiesReducer,
  quantityTakeoffManager: quantityTakeoffManagerReducer
});

const clearStateActionTypes = [
  QuantityTakeoffPanelAction.quantityTakeoffPanelDestroyed.type,
  QuantityTakeoffAction.quantityTakeoffCommitSuccess.type,
  QuantityTakeoffPanelAction.quantityTakeoffPanelCancelled.type,
  QuantityTakeoffPanelAction.quantityTakeoffPanelClosed.type,
] as string[];
export const clearPanelRelatedFeatureState = <T>(reducer: ActionReducer<QuantityTakeoffState, Action>) => {
  return (state: QuantityTakeoffState, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(undefined, { type: INIT });
      return reducer({
        id: undefined,
        quantityTakeoffPanel: initialPanelState,
        quantityTakeoffItemDetails: initialDetailState,
        quantityTakeoffItemQuantities: initialQuantitiesState,
        quantityTakeoffManager: state.quantityTakeoffManager
      }, { type: INIT });
    }
    return reducer(state, action);
  };
};
