import { Action, on, createReducer } from '@ngrx/store';
import { Gauge, Metal, Standard } from '@hcworkspace/shared/hvac/standards/model';
import * as hvacStandardsActions from './hvac-standards.actions';

export const HVAC_STANDARDS_FEATURE_KEY = 'hvac-standards';

export interface HvacStandardsPartialState {
  readonly [HVAC_STANDARDS_FEATURE_KEY]: HvacStandardsState;
}

export interface HvacStandardsState {
  gauges: Gauge[];
  metals: Metal[];
  standards: Standard[];
  selectedMaterialId: string;
  selectedShopId: string;
  selectedStandardId: string;
}

export const initialState: HvacStandardsState = {
  gauges: null,
  metals: null,
  standards: null,
  selectedMaterialId: null,
  selectedShopId: null,
  selectedStandardId: null,
};

export const hvacStandardsReducer = createReducer(
  initialState,
  on(hvacStandardsActions.createStandardSuccess, (state, action) => {
    console.log('hvacStandardsReducer hvacStandardsActions.createStandardSuccess', state, action); //TODO remove logging
    return ({
        ...state,
        standards: [...state.standards, action.standard],
        selectedStandardId: action.standard.standardId,
      });
    }),
  // TODO to remov: not needed because we don't add the standard until the success action is called
  // on(hvacStandardsActions.createStandardFailure, (state) => {
  //   console.log('hvacStandardsReducer hvacStandardsActions.createStandardFailure', state); //TODO remove logging
  //   return ({
  //       ...state,
  //       standards: [...state.standards]
  //     });
  //   }),
  on(hvacStandardsActions.editMetalSuccess, (state, action) => ({
    ...state,
    metals: [...state.metals.filter((metal) => metal.metalId !== action.payload.metalId), action.payload],
  })),
  on(hvacStandardsActions.editStandardSuccess, (state, action) => ({
    ...state,
    standards: [...state.standards.filter((standard) => standard.standardId !== action.payload.standardId), action.payload],
  })),
  on(hvacStandardsActions.loadGaugesSuccess, (state, action) => ({
    ...state,
    gauges: action.gauges,
  })),
  on(hvacStandardsActions.loadMetalsSuccess, (state, action) => ({
    ...state,
    metals: action.metals,
  })),
  on(hvacStandardsActions.loadStandardsSuccess, (state, action) => ({
    ...state,
    standards: action.standards,
  })),
  on(hvacStandardsActions.loadStandardSuccess, (state, action) => { 
    console.log('hvacStandardsReducer hvacStandardsActions.loadStandardSuccess', state, action); //TODO remove logging    
    return ({
      ...state,
      standards: [...state.standards.filter((standard) => standard.standardId !== action.standard.standardId), action.standard],
    })
  }),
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
  }))
);

export function reducer(state: HvacStandardsState | undefined, action: Action) {
  return hvacStandardsReducer(state, action);
}
