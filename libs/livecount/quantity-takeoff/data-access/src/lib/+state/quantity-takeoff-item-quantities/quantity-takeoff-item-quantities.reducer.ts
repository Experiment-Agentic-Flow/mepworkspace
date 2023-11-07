import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';
import { QuantityAnnotationType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { LegacyAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

export interface QuantityTakeoffItemQuantitiesState {
  count: QuantityValue;
  width: QuantityValue;
  height: QuantityValue;
  perimeter: QuantityValue;
  elementSurfaceArea: QuantityValue;
  activeQuantity: { name: string; annotationType: QuantityAnnotationType };
  inActiveQuantityName: string;
  annotationGroups: LegacyAnnotationGroup[];
}

export const initialQuantitiesState: QuantityTakeoffItemQuantitiesState = {
  count: undefined,
  width: undefined,
  height: undefined,
  perimeter: undefined,
  elementSurfaceArea: undefined,
  activeQuantity: undefined,
  inActiveQuantityName: undefined,
  annotationGroups: [],
};

export const quantityTakeoffItemQuantitiesReducer = createReducer<QuantityTakeoffItemQuantitiesState>(
  initialQuantitiesState,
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
    if (action.value) {
      clonedState[action.quantity] = {
        quantityTakeoffId: action.value.quantityTakeoffId,
        value: action.value.value,
        annotationId: action.value.annotationId,
      };
    }
    return { ...clonedState };
  }),
  on(quantityTakeoffItemQuantitiesAction.commitAnnotationGroup, (state, action) => ({
    ...state,
    annotationGroups: [...state.annotationGroups, action.annotationGroup],
  })),
  on(quantityTakeoffItemQuantitiesAction.clearCommittedAnnotationGroup, (state, action) => ({
    ...state,
    annotationGroups: state.annotationGroups.filter((group) => group.id !== action.annotationGroupId),
  })),
);
