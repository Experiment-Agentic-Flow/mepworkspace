import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PICKLISTS_FEATURE_KEY, PicklistsState } from './picklists.reducer';

// Lookup the 'Picklists' feature state managed by NgRx
const getPicklistsState = createFeatureSelector<PicklistsState>(PICKLISTS_FEATURE_KEY);

const getLoaded = createSelector(getPicklistsState, (state: PicklistsState) => state.loaded);
const getError = createSelector(getPicklistsState, (state: PicklistsState) => state.error);

const getAllPicklists = createSelector(getPicklistsState, getLoaded, (state: PicklistsState, isLoaded) => {
  return isLoaded ? state.list : [];
});
const getSelectedId = createSelector(getPicklistsState, (state: PicklistsState) => state.selectedId);
const getSelectedPicklists = createSelector(getAllPicklists, getSelectedId, (picklists, id) => {
  const result = picklists.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

// const getLoadedForEstimate = createSelector(
//   getPicklistsState,
//   (state: PicklistsState) => state.loadedSystemEstimate
// );

 

const getAllSystems = createSelector(
  getPicklistsState,
//  getLoadedForEstimate,
  (state: PicklistsState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);

export const picklistsQuery = {
  getLoaded,
  getError,
  getAllPicklists,
  getSelectedPicklists,
 // getLoadedForEstimate,
  getAllSystems
};
