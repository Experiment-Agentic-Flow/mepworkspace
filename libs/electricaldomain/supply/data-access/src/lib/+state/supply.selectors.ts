import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SUPPLY_FEATURE_KEY, SupplyState, supplyAdapter } from './supply.reducer';

// Lookup the 'Supply' feature state managed by NgRx
export const getSupplyState = createFeatureSelector<SupplyState>(SUPPLY_FEATURE_KEY);

// const { selectAll, selectEntities } = supplyAdapter.getSelectors();

// export const getSupplyLoaded = createSelector(getSupplyState, (state: SupplyState) => state.loaded);

// export const getSupplyError = createSelector(getSupplyState, (state: SupplyState) => state.error);

// export const getAllSupply = createSelector(getSupplyState, (state: SupplyState) => selectAll(state));

// export const getSupplyEntities = createSelector(getSupplyState, (state: SupplyState) => selectEntities(state));

// export const getSelectedId = createSelector(getSupplyState, (state: SupplyState) => state.selectedId);

// export const getSelected = createSelector(getSupplyEntities, getSelectedId, (entities, selectedId) =>
//   selectedId ? entities[selectedId] : undefined
  
// );

export const fetchedSupply= createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.currentState);
export const fetchedPhaseOptions= createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.phase);
export const fetchedFrequencyOptions= createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.frequency);
export const isLoaded = createSelector(getSupplyState, (state: SupplyState) => state.loaded);
export const fetchedSystemEarthingOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.systemEarthing);
export const fetchedNominalThreePhaseVoltageOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.nominalThreePhaseVoltage);
export const fetchedNominalSinglePhaseVoltageOptions = createSelector(getSupplyState, (state: SupplyState) => state.supplyEntity?.options?.nominalSinglePhaseVoltage);
