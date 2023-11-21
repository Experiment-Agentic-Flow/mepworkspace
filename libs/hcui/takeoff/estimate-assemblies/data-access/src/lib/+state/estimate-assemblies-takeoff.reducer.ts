import * as CoreTakeoffAction from '@hcworkspace/hcui/takeoff/core/data-access';
import { createReducer, on } from '@ngrx/store';

export const ESTIMATE_ASSEMBLIES_TAKEOFF_FEATURE_KEY = 'estimateAssembliesTakeoff';

export interface EstimateAssembliesTakeoffState {
  isDisplayTakeoffEstimateAssembliesPanel: boolean;
}

export const initialState: EstimateAssembliesTakeoffState = {
  isDisplayTakeoffEstimateAssembliesPanel: false,
};

export interface EstimateAssembliesTakeoffPartialState {
  readonly [ESTIMATE_ASSEMBLIES_TAKEOFF_FEATURE_KEY]: EstimateAssembliesTakeoffState;
}

export const estimateAssembliesTakeoffReducer = createReducer(
  initialState,
  on(CoreTakeoffAction.panelCancelled, CoreTakeoffAction.panelClosed, (state) => ({
    ...state,
    isDisplayTakeoffEstimateAssembliesPanel: false,
  })),
);
