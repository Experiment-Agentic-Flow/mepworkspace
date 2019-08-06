import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SYSTEMWBSES_FEATURE_KEY, SystemwbsesState } from './systemwbses.reducer';

// Lookup the 'Systemwbses' feature state managed by NgRx
const getSystemwbsesState = createFeatureSelector<SystemwbsesState>(SYSTEMWBSES_FEATURE_KEY);

const getLoaded = createSelector(getSystemwbsesState, (state: SystemwbsesState) => state.loaded);
const getError = createSelector(getSystemwbsesState, (state: SystemwbsesState) => state.error);
const getCreatedId = createSelector(getSystemwbsesState, (state: SystemwbsesState) => state.createdId);
const getCreatedWbsType = createSelector(getSystemwbsesState, (state: SystemwbsesState) => state.createdWbsType);

const getAllSystemwbses = createSelector(getSystemwbsesState, getLoaded, (state: SystemwbsesState, isLoaded) => {
  return isLoaded ? state.wbsTypeList : [];
});
const getSelectedId = createSelector(getSystemwbsesState, (state: SystemwbsesState) => state.selectedId);
const getSelectedSystemwbses = createSelector(getAllSystemwbses, getSelectedId, (systemwbses, id) => {
  const result = systemwbses.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

export const systemwbsesQuery = {
  getLoaded,
  getError,
  getAllSystemwbses,
  getSelectedSystemwbses,
  getCreatedId,
  getCreatedWbsType
};
