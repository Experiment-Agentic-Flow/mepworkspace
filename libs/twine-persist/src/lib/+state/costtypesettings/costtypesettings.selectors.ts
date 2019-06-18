import { createFeatureSelector, createSelector } from '@ngrx/store';
import { COSTTYPESETTINGS_FEATURE_KEY, CosttypesettingsState } from './costtypesettings.reducer';

// Lookup the 'Costtypesettings' feature state managed by NgRx
const getCosttypesettingsState = createFeatureSelector<CosttypesettingsState>(COSTTYPESETTINGS_FEATURE_KEY);

const getLoaded = createSelector(getCosttypesettingsState, (state: CosttypesettingsState) => state.loaded);
const getError = createSelector(getCosttypesettingsState, (state: CosttypesettingsState) => state.error);

const getAllCosttypesettings = createSelector(
  getCosttypesettingsState,
  getLoaded,
  (state: CosttypesettingsState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);
const getSelectedId = createSelector(getCosttypesettingsState, (state: CosttypesettingsState) => state.selectedId);
const getSelectedCosttypesettings = createSelector(getAllCosttypesettings, getSelectedId, (costtypesettings, id) => {
  const result = costtypesettings.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

const getCosttypesettings = createSelector(getCosttypesettingsState, getLoaded, (state: CosttypesettingsState, isLoaded) => {
  return isLoaded ? state.content: state.defaultContent;
});



export const costtypesettingsQuery = {
  getLoaded,
  getError,
  getAllCosttypesettings,
  getSelectedCosttypesettings,
  getCosttypesettings
};
