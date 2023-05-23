import { Action, ActionReducer, INIT, createReducer, on } from '@ngrx/store';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';

export interface QuantityTakeoffItemQuantitiesState {
  count: number;
    width: number;
    height: number;
    perimeter: number;
    elementSurfaceArea: number;
 }

export const initialQuantitiesState: QuantityTakeoffItemQuantitiesState = {
  count: undefined,
  width: undefined,
  height: undefined,
  perimeter: undefined,
  elementSurfaceArea: undefined,
};

export const quantityTakeoffItemQuantitiesReducer = createReducer<QuantityTakeoffItemQuantitiesState>(
  initialQuantitiesState,
  on(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemCountUpdated, (state, action) => ({
    ...state,
    count: action.value
  })),
  on(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemWidthUpdated, (state, action) => ({
    ...state,
    width: action.value
  })),
  on(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemHeightUpdated, (state, action) => ({
    ...state,
    height: action.value
  })),
  on(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemPerimeterUpdated, (state, action) => ({
    ...state,
    perimeter: action.value
  })),
  on(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemElementSurfaceAreaUpdated, (state, action) => ({
    ...state,
    elementSurfaceArea: action.value
  })),
  on(quantityTakeoffItemQuantitiesAction.clearState,(state,action)=>({
    ...state,
    ...initialQuantitiesState
  }))
);