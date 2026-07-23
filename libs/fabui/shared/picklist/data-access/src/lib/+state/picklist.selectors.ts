import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PickListState, PICKLIST_FEATURE_KEY } from './picklist.reducer';

const getPickListState = createFeatureSelector<PickListState>(PICKLIST_FEATURE_KEY);
const getPickList = createSelector(getPickListState, (state) => state.picklist);
const getLoading = createSelector(getPickListState, (state) => state.loading);
const getError = createSelector(getPickListState, (state) => state.error);
export const picklistQuery = {
  getPickList,
  getLoading,
  getError,
};
