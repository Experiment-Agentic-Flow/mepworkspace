import {
  Action,
  ActionReducer,
  combineReducers,
  createFeatureSelector,
  createReducer,
  INIT,
  on,
} from '@ngrx/store';
import { Guid } from 'guid-typescript';
import * as QuantityTakeoffAction from './quantity-takeoff.actions';
import {
  initialDetailState,
  quantityTakeoffItemDetailReducer,
  QuantityTakeoffItemDetailsState,
} from './quantity-takeoff-item-detail/quantity-takeoff-item-detail.reducer';
import {
  QuantityTakeoffManagerState,
  quantityTakeoffManagerReducer,
} from './quantity-takeoff-manager/quantity-takeoff-manager.reducer';

export const QUANTITY_TAKEOFF_FEATURE_KEY = 'quantityTakeoff';
export const getQuantityTakeoffState = createFeatureSelector<QuantityTakeoffState>(QUANTITY_TAKEOFF_FEATURE_KEY);

export interface QuantityTakeoffPartialState {
  readonly [QUANTITY_TAKEOFF_FEATURE_KEY]: QuantityTakeoffState;
}

export interface QuantityTakeoffIdState {
  value: string;
}

export const quantityTakeoffIdReducer = createReducer(
  { value: undefined }
);

export interface QuantityTakeoffState {
  id: QuantityTakeoffIdState;
  quantityTakeoffItemDetails: QuantityTakeoffItemDetailsState;
  quantityTakeoffManager: QuantityTakeoffManagerState;
}

export const quantityTakeoffReducer = combineReducers<QuantityTakeoffState>({
  id: quantityTakeoffIdReducer,
  quantityTakeoffItemDetails: quantityTakeoffItemDetailReducer,
  quantityTakeoffManager: quantityTakeoffManagerReducer,
});

//On commit success, reset the state to clear the annotations created during the process
const clearStateActionTypes = [
  QuantityTakeoffAction.quantityTakeoffCommitSuccess.type,
] as string[];
export const clearPanelRelatedFeatureState = <T>(reducer: ActionReducer<QuantityTakeoffState, Action>) => {
  return (state: QuantityTakeoffState, action: Action) => {
    if (clearStateActionTypes.includes(action?.type)) {
      return reducer(
        {
          id: undefined,
          quantityTakeoffItemDetails: initialDetailState,
          quantityTakeoffManager: state.quantityTakeoffManager,
        },
        { type: INIT }
      );
    }
    return reducer(state, action);
  };
};
