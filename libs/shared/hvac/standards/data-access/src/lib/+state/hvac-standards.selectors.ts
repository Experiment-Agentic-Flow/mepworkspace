import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HvacStandardsState, HVAC_STANDARDS_FEATURE_KEY } from './hvac-standards.reducer';

// Lookup the 'hvac-standards' feature state managed by NgRx
const getHvacStandardsState = createFeatureSelector<HvacStandardsState>(HVAC_STANDARDS_FEATURE_KEY);

const getSelectedShopId = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.selectedShopId);

const getGauges = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.gauges);

const getMetals = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.metals);

const getStandards = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.standards);

// const getPressureClasses = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.pressureClasses);
const getDimensions = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.dimensions);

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

export const hvacStandardsQuery = {
  getGauges,
  getMetals,
  getStandards,
  // getPressureClasses,
  getDimensions,
  getSelectedMaterialId,
  getSelectedShopId,
  getSelectedStandardId,
  getSelectedPressureClassId,
};
