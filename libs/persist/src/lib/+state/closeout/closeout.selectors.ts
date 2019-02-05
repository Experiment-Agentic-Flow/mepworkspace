import { createFeatureSelector, createSelector } from '@ngrx/store';
import { CLOSEOUT_FEATURE_KEY, CloseoutState } from './closeout.reducer';

// Lookup the 'Closeout' feature state managed by NgRx
const getCloseoutState = createFeatureSelector<CloseoutState>(CLOSEOUT_FEATURE_KEY);

const getLoadedLaborTotals = createSelector(getCloseoutState, (state: CloseoutState) => state.laborTotalsLoaded);
const getError = createSelector(getCloseoutState, (state: CloseoutState) => state.error);

const getAllLaborTotals = createSelector(getCloseoutState, getLoadedLaborTotals, (state: CloseoutState, isLoaded) => {
  return isLoaded ? state.laborTotals : null;
});

const getSelectedId = createSelector(
  getCloseoutState, (state: CloseoutState) => state.selectedLaborTotalId);

  const getSelectedCloseout = createSelector(
  getAllLaborTotals,
  getSelectedId, (allLaborTotals, id) => {
  const result = allLaborTotals.laborTotals.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

export const closeoutQuery = {
  getLoadedLaborTotals,
  getError,
  getAllLaborTotals,
  getSelectedCloseout
};
