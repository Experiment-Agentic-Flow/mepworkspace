import { createFeatureSelector, createSelector } from '@ngrx/store';
import { BULKEDIT_FEATURE_KEY, BulkEditState, bulkEditAdapter } from './bulkedit.reducer';

// Lookup the 'BulkEdit' feature state managed by NgRx
export const selectBulkEditState = createFeatureSelector<BulkEditState>(BULKEDIT_FEATURE_KEY);

const { selectAll, selectEntities } = bulkEditAdapter.getSelectors();

export const selectBulkEditLoaded = createSelector(selectBulkEditState, (state: BulkEditState) => state.loaded);

export const selectBulkEditError = createSelector(selectBulkEditState, (state: BulkEditState) => state.error);

export const selectAllBulkEdit = createSelector(selectBulkEditState, (state: BulkEditState) => selectAll(state));

export const selectBulkEditEntities = createSelector(selectBulkEditState, (state: BulkEditState) =>
  selectEntities(state)
);

export const selectSelectedId = createSelector(selectBulkEditState, (state: BulkEditState) => state.selectedId);

export const selectEntity = createSelector(selectBulkEditEntities, selectSelectedId, (entities, selectedId) =>
  selectedId ? entities[selectedId] : undefined
);
