import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProcurmentListsState, PROCURMENT_LISTS_FEATURE_KEY } from './procurment-lists.reducer';

const getProcurmentListsState = createFeatureSelector<ProcurmentListsState>(PROCURMENT_LISTS_FEATURE_KEY);

const getStatusPanel = createSelector(getProcurmentListsState, (state) => state.isPanelOpen);

export const procurmentListsQuery = {
  getStatusPanel,
};
