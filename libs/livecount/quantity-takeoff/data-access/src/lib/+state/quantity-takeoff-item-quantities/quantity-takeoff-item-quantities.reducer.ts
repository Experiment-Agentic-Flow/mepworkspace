import { QuantityAnnotationType, PropertyDetail } from '@hcworkspace/livecount/quantity-takeoff/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';

export interface QuantityTakeoffItemQuantitiesState {
  count: PropertyDetail;

  activeQuantity: { name: string; annotationType: QuantityAnnotationType };
  inActiveQuantityName: string;
  annotationGroups: AnnotationGroup[];
}

export const initialQuantitiesState: QuantityTakeoffItemQuantitiesState = {
  count: undefined,
  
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
  }))
);
