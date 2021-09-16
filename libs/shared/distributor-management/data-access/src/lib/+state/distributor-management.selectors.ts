import { createFeatureSelector, createSelector } from '@ngrx/store';
import {
  DISTRIBUTOR_MANAGEMENT_FEATURE_KEY,
  MyDistributorsState,
} from './distributor-management.reducer';

const getMyDistributorsState = createFeatureSelector<MyDistributorsState>(DISTRIBUTOR_MANAGEMENT_FEATURE_KEY);
const getMyDistributors = createSelector(getMyDistributorsState, (state) => state.myDistributors);

export const myDistributorsQuery = {
  getMyDistributors,
};
