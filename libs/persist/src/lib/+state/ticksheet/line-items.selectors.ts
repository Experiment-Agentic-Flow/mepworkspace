import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LineItemsState } from './line-items.reducer';

// Lookup the 'LineItems' feature state managed by NgRx
const getLineItemsState = createFeatureSelector<LineItemsState>('lineItems');

const getLoaded = createSelector(
  getLineItemsState,
  (state: LineItemsState) => state.loaded
);
const getError = createSelector(
  getLineItemsState,
  (state: LineItemsState) => state.error
);

const getAllLineItems = createSelector(
  getLineItemsState,
  getLoaded,
  (state: LineItemsState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);
const getSelectedId = createSelector(
  getLineItemsState,
  (state: LineItemsState) => state.selectedId
);
const getSelectedLineItems = createSelector(
  getAllLineItems,
  getSelectedId,
  (lineItems, id) => {
    const result = lineItems.find(it => it['id'] === id);
    return result ? Object.assign({}, result) : undefined;
  }
);

const getCustomerName = createSelector(
  getLineItemsState,
  (state: LineItemsState) => state ? state.selectedCustomer: ''
);


export const lineItemsQuery = {
  getLoaded,
  getError,
  getAllLineItems,
  getSelectedLineItems,
  getCustomerName
};
