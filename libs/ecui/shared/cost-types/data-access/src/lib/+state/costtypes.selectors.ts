import { createFeatureSelector, createSelector } from '@ngrx/store';
import { COSTTYPES_FEATURE_KEY, CosttypesState } from './costtypes-state.interface';

// Lookup the 'Costtypes' feature state managed by NgRx
const getCosttypesState = createFeatureSelector<CosttypesState>(COSTTYPES_FEATURE_KEY);

const getLoaded = createSelector(getCosttypesState, (state: CosttypesState) => state.loaded);
const getError = createSelector(getCosttypesState, (state: CosttypesState) => state.error);
const getUpdated = createSelector(getCosttypesState, (state: CosttypesState) => state.updated);
const getUpdatedError = createSelector(getCosttypesState, (state: CosttypesState) => state.updatedError);
const getLoadError = createSelector(getCosttypesState, (state: CosttypesState) => state.loadError);
const getCreatedId = createSelector(getCosttypesState, (state: CosttypesState) => state.createdId);
const getDuplicatedCostTypeId = createSelector(getCosttypesState, (state: CosttypesState) => state.duplicatedId);
const getDuplicatedCostType = createSelector(getCosttypesState, (state: CosttypesState) => state.duplicated);

const getAllCostTypes = createSelector(getCosttypesState, getLoaded, (state: CosttypesState, isLoaded) => {
  return isLoaded ? state.list : [];
});

const getCreated = createSelector(getCosttypesState, (state: CosttypesState) => state.created);

const getRestoredCostTypeId = createSelector(
  getCosttypesState,
  (state: CosttypesState) => {
    return state.restoredCostTypeId;
  }
);

const getRestoredCostType = createSelector(
  getCosttypesState,
  (state: CosttypesState) => {
    return state.restoredCostType;
  }
);

const getDeletedCostType = createSelector(
  getCosttypesState,
  (state: CosttypesState) => {
    return state.deletedCostTypeId;
  }
);

export const costtypesQuery = {
  getLoaded,
  getLoadError,
  getError,
  getAllCostTypes,
  getCreated,
  getCreatedId,
  getUpdated,
  getUpdatedError,
  getDuplicatedCostType,
  getDuplicatedCostTypeId,
  getRestoredCostType,
  getRestoredCostTypeId,
  getDeletedCostType
};
