import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY, TrimbleContentExplorerState } from './trimble-content-explorer.reducer';

// Lookup the 'Estimates' feature state managed by NgRx
const getTrimbleContentExplorerState = createFeatureSelector<TrimbleContentExplorerState>(
  TRIMBLE_CONTENT_EXPLORER_FEATURE_KEY
);

const getExtendedData = createSelector(
  getTrimbleContentExplorerState,
  (state: TrimbleContentExplorerState) => state.extendedData
);

const getExtendedDataLoadedSuccessfully = createSelector(
  getTrimbleContentExplorerState,
  (state: TrimbleContentExplorerState) => state.extendedDataLoadedSuccessfully
);

export const getListId = createSelector(getTrimbleContentExplorerState, (state) => state.listId);

export const trimbleContentExplorerQuery = {
  getExtendedData,
  getListId,
  getExtendedDataLoadedSuccessfully,
};
