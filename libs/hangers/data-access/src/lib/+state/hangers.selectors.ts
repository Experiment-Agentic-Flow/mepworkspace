import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HANGERS_FEATURE_KEY, State, HangersPartialState, hangersAdapter } from './hangers.reducer';

// Lookup the 'Hangers' feature state managed by NgRx
export const getHangersState = createFeatureSelector<HangersPartialState, State>(HANGERS_FEATURE_KEY);

const { selectAll, selectEntities } = hangersAdapter.getSelectors();

export const getHangersLoaded = createSelector(
  getHangersState,
  (state: State) => state.loaded
);

export const getHangersError = createSelector(
  getHangersState,
  (state: State) => state.error
);

export const getAllHangers = createSelector(
  getHangersState,
  (state: State) => selectAll(state)
);

export const getHangersEntities = createSelector(
  getHangersState,
  (state: State) => selectEntities(state)
);

export const getSelectedId = createSelector(
  getHangersState,
  (state: State) => state.selectedId
);

export const getSelected = createSelector(
  getHangersEntities,
  getSelectedId,
  (entities, selectedId) => selectedId && entities[selectedId]
);
