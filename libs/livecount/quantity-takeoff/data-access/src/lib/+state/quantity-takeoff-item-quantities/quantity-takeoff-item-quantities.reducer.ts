import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';
import { QuantityAnnotationType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';

export interface QuantityTakeoffItemQuantitiesState {
  count: QuantityValue;
  width: QuantityValue;
  height: QuantityValue;
  perimeter: QuantityValue;
  elementSurfaceArea: QuantityValue;
  activeQuantity: { name: string; annotationType: QuantityAnnotationType };
  inActiveQuantityName: string;
}

export const initialQuantitiesState: QuantityTakeoffItemQuantitiesState = {
  count: undefined,
  width: undefined,
  height: undefined,
  perimeter: undefined,
  elementSurfaceArea: undefined,
  activeQuantity: undefined,
  inActiveQuantityName: undefined,
};

export const quantityTakeoffItemQuantitiesReducer = createReducer<QuantityTakeoffItemQuantitiesState>(
  initialQuantitiesState,
  on(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemCountUpdated, (state, action) => ({
    ...state,
    count: {
      quantityTakeoffId: action.value.quantityTakeoffId,
      value: action.value.value,
      annotationId: action.value.annotationId,
    },
  })),
  on(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemWidthUpdated, (state, action) => ({
    ...state,
    width: {
      quantityTakeoffId: action.value.quantityTakeoffId,
      value: action.value.value,
      annotationId: action.value.annotationId,
    },
  })),
  on(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemHeightUpdated, (state, action) => ({
    ...state,
    height: {
      quantityTakeoffId: action.value.quantityTakeoffId,
      value: action.value.value,
      annotationId: action.value.annotationId,
    },
  })),
  on(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemPerimeterUpdated, (state, action) => ({
    ...state,
    perimeter: {
      quantityTakeoffId: action.value.quantityTakeoffId,
      value: action.value.value,
      annotationId: action.value.annotationId,
    },
  })),
  on(quantityTakeoffItemQuantitiesAction.quantityTakeoffItemElementSurfaceAreaUpdated, (state, action) => ({
    ...state,
    elementSurfaceArea: {
      quantityTakeoffId: action.value.quantityTakeoffId,
      value: action.value.value,
      annotationId: action.value.annotationId,
    },
  })),
  on(quantityTakeoffItemQuantitiesAction.clearState, () => ({
    ...initialQuantitiesState,
  })),
  on(quantityTakeoffItemQuantitiesAction.setActiveQuantity, (state, action) => ({
    ...state,
    activeQuantity: action.quantity,
    inActiveQuantityName: undefined,
  })),
  on(quantityTakeoffItemQuantitiesAction.resetQuantityValueByAnnotationId, (state, action) => {
    let clonedState = { ...state };
    Object.entries(clonedState).forEach(([key, value]) => {
      if (clonedState[key]?.annotationId === action.annotationId) {
        clonedState.inActiveQuantityName = key;
        clonedState[key] = undefined;
      }
    });
    return { ...clonedState };
  }),
  on(quantityTakeoffItemQuantitiesAction.quantityValueUpdated, (state, action) => {
    let clonedState = { ...state };
    if(action.value){
      clonedState[action.quantity] = {
        quantityTakeoffId: action.value.quantityTakeoffId,
        value: action.value.value,
        annotationId: action.value.annotationId,
      }
    }
    console.log("quantityValueUpdated - reducer", clonedState);
    return { ...clonedState };
  }),
);
