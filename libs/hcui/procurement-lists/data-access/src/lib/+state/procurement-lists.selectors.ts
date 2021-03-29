import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ProcurementListsState, PROCUREMENT_LISTS_FEATURE_KEY } from './procurement-lists.reducer';

const getProcurementListsState = createFeatureSelector<ProcurementListsState>(PROCUREMENT_LISTS_FEATURE_KEY);

const getStatusPanel = createSelector(getProcurementListsState, (state) => state.isPanelOpen);

export const procurementListsQuery = {
  getStatusPanel,
};
