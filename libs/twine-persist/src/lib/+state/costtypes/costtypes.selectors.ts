import { createFeatureSelector, createSelector } from '@ngrx/store';
import { COSTTYPES_FEATURE_KEY, CosttypesState } from './costtypes.reducer';

// Lookup the 'Costtypes' feature state managed by NgRx
const getCosttypesState = createFeatureSelector<CosttypesState>(COSTTYPES_FEATURE_KEY);

const getLoaded = createSelector(getCosttypesState, (state: CosttypesState) => state.loaded);
const getError = createSelector(getCosttypesState, (state: CosttypesState) => state.error);
const getUpdatedError = createSelector(getCosttypesState, (state: CosttypesState) => state.updatedError);
const getCreatedId = createSelector(getCosttypesState, (state: CosttypesState) => state.createdId);
const getDuplicatedCostTypeId = createSelector(getCosttypesState, (state: CosttypesState) => state.duplicatedId);

const getAllCostTypes = createSelector(getCosttypesState, getLoaded, (state: CosttypesState, isLoaded) => {
  return isLoaded ? state.list : [];
});
const getSelectedId = createSelector(getCosttypesState, (state: CosttypesState) => state.selectedId);
const getSelectedCostTypes = createSelector(getAllCostTypes, getSelectedId, (costtypes, id) => {
  const result = costtypes.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

const getCreated = createSelector(getCosttypesState, (state: CosttypesState) => state.created);

const getRestoredCostType = createSelector(
  getCosttypesState,
  (state: CosttypesState) => {
    return state.restoredCostTypeId;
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
  getError,
  getAllCostTypes,
  getSelectedCostTypes,
  getCreated,
  getCreatedId,
  getUpdatedError,
  getDuplicatedCostTypeId,
  getRestoredCostType,
  getDeletedCostType
};
