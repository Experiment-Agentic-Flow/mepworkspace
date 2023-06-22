import { Action, on, createReducer } from '@ngrx/store';
import { Dimension, Gauge, Material, Standard } from '@hcworkspace/shared/hvac/standards/model';
import * as hvacStandardsActions from './hvac-standards.actions';

export const HVAC_STANDARDS_FEATURE_KEY = 'hvac-standards';

export interface HvacStandardsPartialState {
  readonly [HVAC_STANDARDS_FEATURE_KEY]: HvacStandardsState;
}

export interface HvacStandardsState {
  gauges: Gauge[];
  materials: Material[];
  standards: Standard[];
  dimensions: Dimension[];
  selectedMaterialId: string;
  selectedShopId: string;
  selectedStandardId: string;
  selectedPressureClassId: string;
}

export const initialState: HvacStandardsState = {
  gauges: null,
  materials: null,
  standards: null,
  dimensions: null,
  selectedMaterialId: null,
  selectedShopId: null,
  selectedStandardId: null,
  selectedPressureClassId: null,
};

export const hvacStandardsReducer = createReducer(
  initialState,
  on(hvacStandardsActions.createStandardSuccess, (state, action) => ({
    ...state,
    standards: [...state.standards, action.standard],
    selectedStandardId: action.standard.standardId,
    selectedPressureClassId: null
  })),
  on(hvacStandardsActions.editMaterialSuccess, (state, action) => ({
    ...state,
    materials: [...state.materials.filter((material) => material.materialId !== action.payload.materialId), action.payload],
  })),
  on(hvacStandardsActions.editStandardSuccess, (state, action) => ({
    ...state,
    standards: [...state.standards.filter((standard) => standard.standardId !== action.payload.standardId), action.payload],
  })),
  on(hvacStandardsActions.loadGaugesSuccess, (state, action) => ({
    ...state,
    gauges: action.gauges,
  })),
  on(hvacStandardsActions.loadMaterialsSuccess, (state, action) => ({
    ...state,
    materials: action.materials,
  })),
  on(hvacStandardsActions.loadStandardsSuccess, (state, action) => ({
    ...state,
    standards: action.standards,
  })),
  on(hvacStandardsActions.loadStandardSuccess, (state, action) => ({
    ...state,
    standards: [...state.standards.filter((standard) => standard.standardId !== action.standard.standardId), action.standard],
  })),
  on(hvacStandardsActions.loadDimensionsSuccess, (state, action) => ({
    ...state,
    dimensions: action.dimensions,
  })),
  on(hvacStandardsActions.editDimensionSuccess, (state, action) => ({
    ...state,
    dimensions: [...state.dimensions.filter((dimension) => dimension.dimensionId !== action.payload.dimensionId), action.payload],
  })),
  on(hvacStandardsActions.setGauges, (state, action) => ({
    ...state,
    gauges: action.gauges,
  })),
  on(hvacStandardsActions.setSelectedMaterial, (state, action) => ({
    ...state,
    selectedMaterialId: action.materialId,
  })),
  on(hvacStandardsActions.setSelectedStandard, (state, action) => ({
    ...state,
    selectedStandardId: action.standardId,
    selectedPressureClassId: null
  })),
  on(hvacStandardsActions.setSelectedPressureClass, (state, action) => ({
    ...state,
    selectedPressureClassId: action.pressureClassId,
    selectedStandardId: null
  })),
  on(hvacStandardsActions.deleteStandardSuccess, (state, action) => ({
    ...state,
    standards: [...state.standards.filter((standard) => standard.standardId !== action.standardId)],
  })),
  on(hvacStandardsActions.deleteStandardFailure, (state) => ({
    ...state,
    standards: [...state.standards],
  })),
  on(hvacStandardsActions.shopSelectedSuccess, (state, updatedValue) => ({
    ...state,
    selectedShopId: updatedValue.selectedShopId,
  })),
  on(hvacStandardsActions.createPressureClassSuccess, (state, action) => ({
    ...state,
    standards: state.standards.map((standard) => {
      if (standard.standardId === action.payload.standardId) {
        return {
          ...standard,
          pressureClasses: [...standard.pressureClasses, { name: action.payload.name, pressureClassId: action.payload.pressureClassId }],
        };
      }
      return standard;
    }),
    selectedPressureClassId: action.payload.pressureClassId,
    selectedStandardId: null
  })),
  on(hvacStandardsActions.deletePressureClassSuccess, (state, action) => ({
    ...state,
    standards: state.standards.map((standard) => {
      if (standard.pressureClasses.some((pressureClass) => pressureClass.pressureClassId === action.pressureClassId)) {
        return {
          ...standard,
          pressureClasses: [...standard.pressureClasses.filter((pressureClass) => pressureClass.pressureClassId !== action.pressureClassId)],
        };
      }
      return standard;
    }),
  })),
  on(hvacStandardsActions.editPressureClassSuccess, (state, action) => ({
    ...state,
    standards: state.standards.map((standard) => {
      if (standard.pressureClasses.some((pressureClass) => pressureClass.pressureClassId === action.payload.pressureClassId)) {
        return {
          ...standard,
          pressureClasses: [...standard.pressureClasses.filter((pressureClass) => pressureClass.pressureClassId !== action.payload.pressureClassId),
          {
            pressureClassId: action.payload.pressureClassId,
            name: action.payload.name
          }]
        };
      }
      return standard;
    }),
  })),
  on(hvacStandardsActions.deleteDimensionSuccess, (state, action) => ({
    ...state,
    dimensions: [...state.dimensions.filter((dimension) => dimension.dimensionId !== action.dimensionId)],
  })),
  on(hvacStandardsActions.createDimensionSuccess, (state, action) => ({
    ...state,
    dimensions: [...state.dimensions, action.payload],
  })),
);

export function reducer(state: HvacStandardsState | undefined, action: Action) {
  return hvacStandardsReducer(state, action);
}
