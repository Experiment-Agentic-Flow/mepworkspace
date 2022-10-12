import { createFeatureSelector, createSelector } from '@ngrx/store';
import { LABEQTRADES_FEATURE_KEY, LabEqTradesState } from './labeqtrades.reducer';

// Lookup the 'labeqtrade' feature state managed by NgRx
const getLabEqTradesState = createFeatureSelector<LabEqTradesState>(LABEQTRADES_FEATURE_KEY);

const getLoaded = createSelector(getLabEqTradesState, (state: LabEqTradesState) => state.loaded);
const getError = createSelector(getLabEqTradesState, (state: LabEqTradesState) => state.error);
const getUpdated = createSelector(getLabEqTradesState, (state: LabEqTradesState) => state.updated);
const getUpdatedError = createSelector(getLabEqTradesState, (state: LabEqTradesState) => state.updatedError);
const getCreatedId = createSelector(getLabEqTradesState, (state: LabEqTradesState) => state.createdId);
const getDuplicatedLabEqTradeId = createSelector(getLabEqTradesState, (state: LabEqTradesState) => state.duplicatedId);
const getDuplicatedLabEqTrade = createSelector(getLabEqTradesState, (state: LabEqTradesState) => state.duplicated);

const getAllLabEqTrades = createSelector(getLabEqTradesState, getLoaded, (state: LabEqTradesState, isLoaded) => {
  return isLoaded ? state.list : [];
});

const getCreated = createSelector(getLabEqTradesState, (state: LabEqTradesState) => state.created);

const getRestoredLabEqTradeId = createSelector(
  getLabEqTradesState,
  (state: LabEqTradesState) => {
    return state.restoredLabEqTradeId;
  }
);

const getRestoredLabEqTrade = createSelector(
  getLabEqTradesState,
  (state: LabEqTradesState) => {
    return state.restoredLabEqTrade;
  }
);

const getDeletedLabEqTrade = createSelector(
  getLabEqTradesState,
  (state: LabEqTradesState) => {
    return state.deletedLabEqTradeId;
  }
);

export const LabEqTradesQuery = {
  getLoaded,
  getError,
  getAllLabEqTrades,
  getCreated,
  getCreatedId,
  getUpdated,
  getUpdatedError,
  getDuplicatedLabEqTrade,
  getDuplicatedLabEqTradeId,
  getRestoredLabEqTrade,
  getRestoredLabEqTradeId,
  getDeletedLabEqTrade
};
