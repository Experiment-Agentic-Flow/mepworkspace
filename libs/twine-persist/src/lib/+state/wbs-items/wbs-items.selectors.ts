import { createFeatureSelector, createSelector } from '@ngrx/store';
import { WBSITEMS_FEATURE_KEY, WbsItemsState } from './wbs-items.reducer';

// Lookup the 'WbsItems' feature state managed by NgRx
const getWbsItemsState = createFeatureSelector<WbsItemsState>(WBSITEMS_FEATURE_KEY);

const getLoaded = createSelector(
  getWbsItemsState,
  (state: WbsItemsState) => state.loaded
);
const getError = createSelector(
  getWbsItemsState,
  (state: WbsItemsState) => state.error
);
const getCreatedId = createSelector(
  getWbsItemsState,
  (state: WbsItemsState) => state.createdId
);

const getAllWbsItems = createSelector(
  getWbsItemsState,
  getLoaded,
  (state: WbsItemsState, isLoaded) => {
    return isLoaded ? state.wbsItemList : [];
  }
);
const getSelectedId = createSelector(
  getWbsItemsState,
  (state: WbsItemsState) => state.selectedId
);
const getSelectedWbsItems = createSelector(
  getAllWbsItems,
  getSelectedId,
  (wbsItems, id) => {
    const result = wbsItems.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getCreated = createSelector(
  getWbsItemsState,
  (state: WbsItemsState) => state.created
);

const getUpdated = createSelector(getWbsItemsState,
  (state: WbsItemsState) => state.updated);

export const wbsItemsQuery = {
  getLoaded,
  getError,
  getAllWbsItems,
  getSelectedWbsItems,
  getCreatedId,
  getCreated,
  getUpdated
};
