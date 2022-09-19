import { createFeatureSelector, createSelector } from '@ngrx/store';
import { SYSTEMWBSES_FEATURE_KEY, SystemwbsesState } from './systemwbses.reducer';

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

const getAllSystemwbses = createSelector(
  getSystemwbsesState,
  getLoaded,
  (state: SystemwbsesState, isLoaded) => {
    return isLoaded ? state.wbsTypeList : [];
  }
);

const getSelectedWbsTypes = createSelector(
  getSystemwbsesState,
  (state: SystemwbsesState) => state.selectedWbsTypes
);

const getDeletedWbsType = createSelector(
  getSystemwbsesState,
  (state: SystemwbsesState) => {
    return state.deletedWbsTypeId;
  }
);

const getUpdated = createSelector(getSystemwbsesState,
  (state: SystemwbsesState) => state.updated);

const getUpdateError = createSelector(
  getSystemwbsesState,
  (state: SystemwbsesState) => state.updateError
);

const getItemsImported = createSelector(
  getSystemwbsesState,
  (state: SystemwbsesState) => state.itemsImported
);

export const systemwbsesQuery = {
  getLoaded,
  getError,
  getAllSystemwbses,
  getSelectedWbsTypes,
  getUpdated,
  getDeletedWbsType,
  getUpdateError,
  getItemsImported
};
