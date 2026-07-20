import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  ESTIMATE_ASSEMBLIES_TAKEOFF_FEATURE_KEY,
  EstimateAssembliesTakeoffState,
} from './estimate-assemblies-takeoff.reducer';

export const getEstimateAssembliesTakeoffState = createFeatureSelector<EstimateAssembliesTakeoffState>(
  ESTIMATE_ASSEMBLIES_TAKEOFF_FEATURE_KEY
);

export const getIsDisplayTakeoffEstimateAssembliesPanel = createSelector(
  getEstimateAssembliesTakeoffState,
  (state: EstimateAssembliesTakeoffState) => state.isDisplayTakeoffEstimateAssembliesPanel
);
