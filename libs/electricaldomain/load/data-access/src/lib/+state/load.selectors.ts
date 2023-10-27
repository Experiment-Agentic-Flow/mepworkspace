import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LOAD_FEATURE_KEY, LoadState, loadAdapter } from './load.reducer';

// Lookup the 'Load' feature state managed by NgRx
export const selectLoadState = createFeatureSelector<LoadState>(LOAD_FEATURE_KEY);

const { selectAll, selectEntities } = loadAdapter.getSelectors();

export const selectLoadLoaded = createSelector(selectLoadState, (state: LoadState) => state.loaded);

export const selectLoadError = createSelector(selectLoadState, (state: LoadState) => state.error);

export const selectAllLoad = createSelector(selectLoadState, (state: LoadState) => selectAll(state));

export const selectLoadEntities = createSelector(selectLoadState, (state: LoadState) => selectEntities(state));

export const selectSelectedId = createSelector(selectLoadState, (state: LoadState) => state.selectedId);

export const selectEntity = createSelector(selectLoadEntities, selectSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);
