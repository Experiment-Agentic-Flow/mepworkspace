import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SYSTEMWBSES_FEATURE_KEY, SystemwbsesState, WbsTypeEntities } from './systemwbses.reducer';

// Lookup the 'Systemwbses' feature state managed by NgRx
const getSystemwbsesState = createFeatureSelector<SystemwbsesState>(SYSTEMWBSES_FEATURE_KEY);

const getLoaded = createSelector(
  getSystemwbsesState,
  (state: SystemwbsesState) => state.loaded
);
const getError = createSelector(
  getSystemwbsesState,
  (state: SystemwbsesState) => state.error
);
const getCreatedId = createSelector(
  getSystemwbsesState,
  (state: SystemwbsesState) => state.createdId
);
const getCreatedWbsType = createSelector(
  getSystemwbsesState,
  (state: SystemwbsesState) => state.createdWbsType
);
const getAllSystemwbses = createSelector(
  getSystemwbsesState,
  getLoaded,
  (state: SystemwbsesState, isLoaded) => {
    return isLoaded ? state.wbsTypeList : [];
  }
);
const getSelectedId = createSelector(
  getSystemwbsesState,
  (state: SystemwbsesState) => state.selectedId
);
const getSelectedSystemwbses = createSelector(
  getAllSystemwbses,
  getSelectedId,
  (systemwbses, id) => {
    const result:WbsTypeEntities = systemwbses.filter(it => it.rootWorkBreakDownTypeId === id);
    return result;
  }
);

export const systemwbsesQuery = {
  getLoaded,
  getError,
  getAllSystemwbses,
  getSelectedSystemwbses,
  getCreatedId,
  getCreatedWbsType,
  getSelectedId
};
