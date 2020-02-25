import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ITEMMANAGER_FEATURE_KEY, ItemManagerState } from './item-manager.reducer';

const getItemManagerState = createFeatureSelector<ItemManagerState>(ITEMMANAGER_FEATURE_KEY);

const getLoaded = createSelector(
  getItemManagerState,
  (state: ItemManagerState) => state.managedItemsLoaded
);

const getManagedItems = createSelector(
  getItemManagerState,
  getLoaded,
  (state: ItemManagerState, isLoaded) => {
    return isLoaded ? state.managedItems : [];
  }
);

export const itemManagerQuery = {
  getLoaded,
  getManagedItems
};
