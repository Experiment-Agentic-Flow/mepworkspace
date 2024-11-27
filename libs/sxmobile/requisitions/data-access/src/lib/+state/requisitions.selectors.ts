import { createFeatureSelector, createSelector } from '@ngrx/store';
import { REQUISITIONS_FEATURE_KEY, SxmobileRequisitionsState } from './requisitions.reducer';

// Lookup the 'Requisitions' feature state managed by NgRx
export const getRequisitionsState = createFeatureSelector<SxmobileRequisitionsState>(REQUISITIONS_FEATURE_KEY);
const getAllRequisitions = createSelector(getRequisitionsState, (state) => state?.requisitions);

export const requisitionsQuery = {
  getAllRequisitions,
};
