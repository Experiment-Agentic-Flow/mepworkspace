import { Action, on, createReducer } from '@ngrx/store';
import { Dimension, Gauge, Material, UiStandard } from '@hcworkspace/shared/hvac/standards/model';
import * as hvacStandardsActions from './hvac-standards.actions';

export const HVAC_STANDARDS_FEATURE_KEY = 'hvac-standards';

export interface HvacStandardsPartialState {
  readonly [HVAC_STANDARDS_FEATURE_KEY]: HvacStandardsState;
}

export interface HvacStandardsState {
  gauges: Gauge[];
  materials: Material[];
  standards: UiStandard[];
  dimensions: Dimension[];
  selectedMaterialId: string;
  selectedShopId: string;
  currency: string;
  selectedStandardId: string;
  selectedPressureClassId: string;
  selectedProjectId: string;
  isSpinnerVisible: boolean;
}

export const initialState: HvacStandardsState = {
  gauges: null,
  materials: null,
  standards: null,
  dimensions: null,
  selectedMaterialId: null,
  selectedShopId: null,
  currency: null,
  selectedStandardId: null,
  selectedPressureClassId: null,
  selectedProjectId: null,
  isSpinnerVisible: false,
};

export const hvacStandardsReducer = createReducer(
  initialState,
  on(hvacStandardsActions.createStandard, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.createStandardSuccess, (state, action) => ({
    ...state,
    standards: [...state.standards, action.standard],
    selectedStandardId: action.standard.id,
    selectedPressureClassId: null,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.importShopStandardsSuccess, (state, action) => ({
    ...state,
    standards: [...state.standards, ...action.standards],
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.createStandardFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.editMaterial, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.editMaterialSuccess, (state, action) => ({
    ...state,
    materials: [...state.materials.filter((material) => material.id !== action.payload.id), action.payload],
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.editMaterialFailure, (state) => ({
    ...state,
    materials: [...state.materials],
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.editStandard, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.editStandardSuccess, (state, action) => ({
    ...state,
    standards: [...state.standards.filter((standard) => standard.id !== action.payload.id), action.payload],
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.editStandardFailure, (state) => ({
    ...state,
    standards: [...state.standards],
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.loadGaugesSuccess, (state, action) => ({
    ...state,
    gauges: action.gauges,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.loadGaugesFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.loadMaterials, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.loadMaterialsSuccess, (state, action) => ({
    ...state,
    materials: action.materials,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.loadMaterialsFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.loadStandards, (state) => ({
    ...state,
    standards: [],
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.loadStandardsSuccess, (state, action) => ({
    ...state,
    standards: action.standards,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.loadStandardsFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.loadPressureClasses, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.loadPressureClassesSuccess, (state, action) => ({
    ...state,
    standards: state.standards.map((standard) => {
      if (standard.id === action.standardId) {
        return {
          ...standard,
          pressureClasses: action.pressureClasses,
        };
      }
      return standard;
    }),
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.loadPressureClassesFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.loadDimensions, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.loadDimensionsSuccess, (state, action) => ({
    ...state,
    dimensions: action.dimensions,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.loadDimensionsFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.editDimensionSuccess, (state, action) => ({
    ...state,
    dimensions: [...state.dimensions.filter((dimension) => dimension.id !== action.payload.id), action.payload],
  })),
  on(hvacStandardsActions.editDimensionFailure, (state) => ({
    ...state,
    dimensions: [...state.dimensions],
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.editGaugeSuccess, (state, action) => ({
    ...state,
    gauges: [...state.gauges.filter((gauge) => gauge.id !== action.payload.id), action.payload],
  })),
  on(hvacStandardsActions.editGaugeFailure, (state) => ({
    ...state,
    gauges: [...state.gauges],
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.setGauges, (state, action) => ({
    ...state,
    gauges: action.gauges,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.setSelectedMaterial, (state, action) => ({
    ...state,
    selectedMaterialId: action.materialId,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.setSelectedStandard, (state, action) => ({
    ...state,
    selectedStandardId: action.standardId,
    selectedPressureClassId: null,
  })),
  on(hvacStandardsActions.setSelectedPressureClass, (state, action) => ({
    ...state,
    selectedPressureClassId: action.pressureClassId,
    selectedStandardId: null,
  })),
  on(hvacStandardsActions.deleteStandardSuccess, (state, action) => ({
    ...state,
    standards: [...state.standards.filter((standard) => standard.id !== action.standardId)],
  })),
  on(hvacStandardsActions.deleteStandardFailure, (state) => ({
    ...state,
    standards: [...state.standards],
  })),
  on(hvacStandardsActions.createShop, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.initializeShop, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.shopSelectedSuccess, (state, updatedValue) => ({
    ...state,
    currency: updatedValue.currency,
    selectedShopId: updatedValue.selectedShopId,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.shopSelectedFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.createPressureClass, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.createPressureClassSuccess, (state, action) => ({
    ...state,
    standards: state.standards.map((standard) => {
      if (standard.id === action.standardId) {
        return {
          ...standard,
          pressureClasses: [
            ...standard.pressureClasses,
            { name: action.pressureClass.name, id: action.pressureClass.id },
          ],
        };
      }
      return standard;
    }),
    selectedPressureClassId: action.pressureClass.id,
    selectedStandardId: null,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.createPressureClassFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.deletePressureClassSuccess, (state, action) => ({
    ...state,
    standards: state.standards.map((standard) => {
      if (standard.pressureClasses.some((pressureClass) => pressureClass.id === action.pressureClassId)) {
        return {
          ...standard,
          pressureClasses: [
            ...standard.pressureClasses.filter((pressureClass) => pressureClass.id !== action.pressureClassId),
          ],
        };
      }
      return standard;
    }),
  })),
  on(hvacStandardsActions.deletePressureClassFailure, (state) => ({
    ...state,
    standards: [...state.standards],
  })),
  on(hvacStandardsActions.editPressureClass, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.editPressureClassSuccess, (state, action) => ({
    ...state,
    standards: state.standards.map((standard: UiStandard) => {
      if (standard.pressureClasses.some((pressureClass) => pressureClass.id === action.payload.id)) {
        return {
          ...standard,
          pressureClasses: [
            ...standard.pressureClasses.filter((pressureClass) => pressureClass.id !== action.payload.id),
            {
              id: action.payload.id,
              name: action.payload.name,
            },
          ],
        };
      }
      return standard;
    }),
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.editPressureClassFailure, (state) => ({
    ...state,
    standards: [...state.standards],
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.deleteDimensionSuccess, (state, action) => ({
    ...state,
    dimensions: [...state.dimensions.filter((dimension) => dimension.id !== action.dimensionId)],
  })),
  on(hvacStandardsActions.deleteDimensionFailure, (state) => ({
    ...state,
    dimensions: [...state.dimensions],
  })),
  on(hvacStandardsActions.createDimension, (state) => ({
    ...state,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.createDimensionSuccess, (state, action) => ({
    ...state,
    dimensions: [...state.dimensions, action.payload],
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.createDimensionFailure, (state) => ({
    ...state,
    isSpinnerVisible: false,
  })),
  on(hvacStandardsActions.setSelectedProject, (state, action) => ({
    ...state,
    selectedProjectId: action.projectId,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.importShopStandards, (state, action) => ({
    ...state,
    selectedStandardId: null,
    isSpinnerVisible: true,
  })),
  on(hvacStandardsActions.importShopStandardsFailure, (state, action) => ({
    ...state,
    isSpinnerVisible: false,
  }))
);

export function reducer(state: HvacStandardsState | undefined, action: Action) {
  return hvacStandardsReducer(state, action);
}
