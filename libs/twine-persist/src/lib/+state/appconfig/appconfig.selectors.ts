import { createFeatureSelector, createSelector } from '@ngrx/store';
import { APPCONFIG_FEATURE_KEY, AppconfigState } from './appconfig.reducer';

// Lookup the 'Appconfig' feature state managed by NgRx
const getAppconfigState = createFeatureSelector<AppconfigState>(APPCONFIG_FEATURE_KEY);

// const getLoaded = createSelector(
//   getAppconfigState,
//   (state: AppconfigState) => state.loaded
// );
// const getError = createSelector(
//   getAppconfigState,
//   (state: AppconfigState) => state.error
// );

// const getAllAppconfig = createSelector(
//   getAppconfigState,
//   getLoaded,
//   (state: AppconfigState, isLoaded) => {
//     return isLoaded ? state.list : [];
//   }
// );
// const getSelectedId = createSelector(
//   getAppconfigState,
//   (state: AppconfigState) => state.selectedId
// );
// const getSelectedAppconfig = createSelector(
//   getAllAppconfig,
//   getSelectedId,
//   (appconfig, id) => {
//     const result = appconfig.find(it => it['id'] === id);
//     return result ? Object.assign({}, result) : undefined;
//   }
// );

const getIsExpand = createSelector(
  getAppconfigState,
  (state: AppconfigState) => state.isExpand
)

export const appconfigQuery = {
  // getLoaded,
  // getError,
  // getAllAppconfig,
  // getSelectedAppconfig,
  getIsExpand
};
