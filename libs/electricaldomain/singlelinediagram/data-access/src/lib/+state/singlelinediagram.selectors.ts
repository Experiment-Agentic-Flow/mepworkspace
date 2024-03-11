import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  SINGLELINEDIAGRAM_FEATURE_KEY,
  SinglelinediagramState,
  singlelinediagramAdapter,
} from './singlelinediagram.reducer';

// Lookup the 'Singlelinediagram' feature state managed by NgRx
export const selectSinglelinediagramState =
  createFeatureSelector<SinglelinediagramState>(SINGLELINEDIAGRAM_FEATURE_KEY);

const { selectAll, selectEntities } = singlelinediagramAdapter.getSelectors();

export const selectSinglelinediagramLoaded = createSelector(
  selectSinglelinediagramState,
  (state: SinglelinediagramState) => state.loaded
);

export const selectSinglelinediagramError = createSelector(
  selectSinglelinediagramState,
  (state: SinglelinediagramState) => state.error
);

export const selectAllSinglelinediagram = createSelector(
  selectSinglelinediagramState,
  (state: SinglelinediagramState) => selectAll(state)
);

export const selectSinglelinediagramEntities = createSelector(
  selectSinglelinediagramState,
  (state: SinglelinediagramState) => selectEntities(state)
);

export const selectSelectedId = createSelector(
  selectSinglelinediagramState,
  (state: SinglelinediagramState) => state.selectedId
);

export const selectEntity = createSelector(selectSinglelinediagramEntities, selectSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);
