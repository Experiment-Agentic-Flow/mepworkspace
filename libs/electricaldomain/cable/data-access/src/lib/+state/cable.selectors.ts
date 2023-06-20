import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CABLE_FEATURE_KEY, CableState, cableAdapter } from './cable.reducer';

// Lookup the 'Cable' feature state managed by NgRx
export const selectCableState = createFeatureSelector<CableState>(CABLE_FEATURE_KEY);

const { selectAll, selectEntities } = cableAdapter.getSelectors();

export const selectCableLoaded = createSelector(selectCableState, (state: CableState) => state.loaded);

export const selectCableError = createSelector(selectCableState, (state: CableState) => state.error);

export const selectAllCable = createSelector(selectCableState, (state: CableState) => selectAll(state));

export const selectCableEntities = createSelector(selectCableState, (state: CableState) => selectEntities(state));

export const selectSelectedId = createSelector(selectCableState, (state: CableState) => state.selectedId);

export const selectEntity = createSelector(selectCableEntities, selectSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);

export const fetchedCable = createSelector(selectCableState, (state: CableState) => state.cableEntity?.currentState);
export const fetchedEuroClassificationOptions = createSelector(selectCableState, (state: CableState) => state.cableEntity?.options?.cableEuroClassificationOptions);