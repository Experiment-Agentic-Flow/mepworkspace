import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HvacStandardsState, HVAC_STANDARDS_FEATURE_KEY } from './hvac-standards.reducer';

// Lookup the 'hvac-standards' feature state managed by NgRx
const getHvacStandardsState = createFeatureSelector<HvacStandardsState>(HVAC_STANDARDS_FEATURE_KEY);

const getSelectedShopId = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.selectedShopId);

const getGauges = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.gauges);

const getMetals = createSelector(getHvacStandardsState, (state: HvacStandardsState) => state.metals);

const getSelectedMaterialId = createSelector(
  getHvacStandardsState,
  (state: HvacStandardsState) => state.selectedMaterialId
);

export const hvacStandardsQuery = {
  getGauges,
  getMetals,
  getSelectedMaterialId,
  getSelectedShopId,
};
