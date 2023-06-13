import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';
import { QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface QuantityTakeoffItemQuantitiesState {
    count: QuantityValue;
    width: QuantityValue;
    height: QuantityValue;
    perimeter: QuantityValue;
    elementSurfaceArea: QuantityValue;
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