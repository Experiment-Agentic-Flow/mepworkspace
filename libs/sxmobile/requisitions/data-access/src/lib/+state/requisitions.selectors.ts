import { createFeatureSelector, createSelector } from '@ngrx/store';
import { REQUISITIONS_FEATURE_KEY, SxmobileRequisitionsState } from './requisitions.reducer';

// Lookup the 'Requisitions' feature state managed by NgRx
export const getRequisitionsState = createFeatureSelector<SxmobileRequisitionsState>(REQUISITIONS_FEATURE_KEY);
const getAllRequisitions = createSelector(getRequisitionsState, (state) => state?.requisitions);
const getRequisitionId = createSelector(getRequisitionsState, (state) => state?.selectedRequisitionId);
const getRequisitionDetails = createSelector(getRequisitionsState, (state) => state?.selectedRequisitionDetails);
const getRequisitionBreadcrumbs = createSelector(getRequisitionsState, (state) => state?.requisitionBreadcrumbs);
const getActiveTabId = createSelector(getRequisitionsState, (state) => state?.activeTabId);

export const requisitionsQuery = {
  getAllRequisitions,
  getRequisitionBreadcrumbs,
  getRequisitionDetails,
  getRequisitionId,
  getActiveTabId,
};
