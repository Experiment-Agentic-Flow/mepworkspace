import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HvacStandardsState, HVAC_STANDARDS_FEATURE_KEY } from './hvac-standards.reducer';

// Lookup the 'hvac-standards' feature state managed by NgRx
const getHvacStandardsState = createFeatureSelector<HvacStandardsState>(HVAC_STANDARDS_FEATURE_KEY);

const getSelectedShopId = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.selectedShopId);

const getGauges = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.gauges);

const getMaterials = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.materials);

const getStandards = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.standards);

const getDimensions = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.dimensions);

const getIsSpinnerVisible = createSelector(getHvacStandardsState, (state) => state.isSpinnerVisible);

const getSelectedMaterialId = createSelector(
  getHvacStandardsState,
  (state: HvacStandardsState) => state.selectedMaterialId
);

const getSelectedStandardId = createSelector(
  getHvacStandardsState,
  (state: HvacStandardsState) => state.selectedStandardId
);

const getSelectedPressureClassId = createSelector(
  getHvacStandardsState,
  (state: HvacStandardsState) => state.selectedPressureClassId
);

const getSelectedProjectId = createSelector(
  getHvacStandardsState,
  (state: HvacStandardsState) => state.selectedProjectId
);

export const hvacStandardsQuery = {
  getGauges,
  getMaterials,
  getStandards,
  getDimensions,
  getSelectedMaterialId,
  getSelectedShopId,
  getSelectedStandardId,
  getSelectedPressureClassId,
  getIsSpinnerVisible,
  getSelectedProjectId,
};
