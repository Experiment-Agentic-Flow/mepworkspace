import { createFeatureSelector, createSelector } from '@ngrx/store';
import { TakeoffCustomItemsState } from './custom-items.reducer';

// Lookup the 'takeoffCustomItems' feature state managed by NgRx
export const getTakeoffCustomItemsState = createFeatureSelector<TakeoffCustomItemsState>('takeoffCustomItems');

export const getDataSourceConfiguration = createSelector(
  getTakeoffCustomItemsState,
  (state: TakeoffCustomItemsState) => state.dataSourceConfiguration
);

export const takeoffCustomItemsQuery = {
  getDataSourceConfiguration
};
