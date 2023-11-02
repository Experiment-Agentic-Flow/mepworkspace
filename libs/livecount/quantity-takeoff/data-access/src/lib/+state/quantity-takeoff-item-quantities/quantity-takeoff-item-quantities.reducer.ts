import { createReducer, on } from '@ngrx/store';
import * as quantityTakeoffItemQuantitiesAction from './quantity-takeoff-item-quantities.actions';
import { QuantityAnnotationType, QuantityValue } from '@hcworkspace/livecount/quantity-takeoff/model';
import { LegacyAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';

export interface QuantityTakeoffItemQuantitiesState {
  count: QuantityValue;
  length: QuantityValue;
  width: QuantityValue;
  height: QuantityValue;
  netVolume: QuantityValue;
  grossVolume: QuantityValue;
  bottomSurfaceArea: QuantityValue;
  topSurfaceArea: QuantityValue;
  endsSurfaceArea: QuantityValue;
  netReferenceSideSurfaceArea: QuantityValue;
  netOppositeReferenceSideSurfaceArea: QuantityValue;
  referenceSideOpeningSurfaceArea: QuantityValue;
  oppositeReferenceSideOpeningSurfaceArea: QuantityValue;
  perimeter: QuantityValue;
  edgePerimeter: QuantityValue;
  netBottomSurfaceArea: QuantityValue;
  netTopSurfaceArea: QuantityValue;
  edgeSurfaceArea: QuantityValue;
  holeCount: QuantityValue;
  holePerimeter: QuantityValue;
  holeSurfaceArea: QuantityValue;
  referenceSideSurfaceArea: QuantityValue;
  oppositeReferenceSideSurfaceArea: QuantityValue;
  verticalSurfaceArea: QuantityValue;
  elementSurfaceArea: QuantityValue;
  surfaceArea: QuantityValue;
  floorSurfaceArea: QuantityValue;
  treadSurfaceArea: QuantityValue;
  sideSurfaceArea: QuantityValue;
  verticalMullions: QuantityValue;
  horizontalMullions: QuantityValue;

  activeQuantity: { name: string; annotationType: QuantityAnnotationType };
  inActiveQuantityName: string;
  annotationGroups: LegacyAnnotationGroup[];
}

export const initialQuantitiesState: QuantityTakeoffItemQuantitiesState = {
  count: undefined,
  length: undefined,
  width: undefined,
  height: undefined,
  netVolume: undefined,
  grossVolume: undefined,
  bottomSurfaceArea: undefined,
  topSurfaceArea: undefined,
  endsSurfaceArea: undefined,
  netReferenceSideSurfaceArea: undefined,
  netOppositeReferenceSideSurfaceArea: undefined,
  referenceSideOpeningSurfaceArea: undefined,
  oppositeReferenceSideOpeningSurfaceArea: undefined,
  perimeter: undefined,
  edgePerimeter: undefined,
  netBottomSurfaceArea: undefined,
  netTopSurfaceArea: undefined,
  edgeSurfaceArea: undefined,
  holeCount: undefined,
  holePerimeter: undefined,
  holeSurfaceArea: undefined,
  referenceSideSurfaceArea: undefined,
  oppositeReferenceSideSurfaceArea: undefined,
  verticalSurfaceArea: undefined,
  elementSurfaceArea: undefined,
  surfaceArea: undefined,
  floorSurfaceArea: undefined,
  treadSurfaceArea: undefined,
  sideSurfaceArea: undefined,
  verticalMullions: undefined,
  horizontalMullions: undefined,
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
