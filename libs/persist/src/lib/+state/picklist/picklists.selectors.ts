import { FlatSystemsView } from './../../ticksheet/models/flatSystem.model';
import { createFeatureSelector, createSelector } from '@ngrx/store';
import { PICKLISTS_FEATURE_KEY, PicklistsState } from './picklists.reducer';

// Lookup the 'Picklists' feature state managed by NgRx
const getPicklistsState = createFeatureSelector<PicklistsState>(PICKLISTS_FEATURE_KEY);

//begin loaded
const getLoaded = createSelector(getPicklistsState,
  (state: PicklistsState) => state.loaded);

  const getPicklistCreating = createSelector(getPicklistsState,
    (state: PicklistsState) => state.creating);

const getAllPicklists = createSelector(
  getPicklistsState,
  getLoaded,
  getPicklistCreating,
  (state: PicklistsState, isLoaded) => {
    return isLoaded ? state.list : [];
  });

//end loaded

//begin loaded picklists for tenant
const getLoadedPicklistsForTenant = createSelector(getPicklistsState,
  (state: PicklistsState) => state.loadedPicklistForTenant);

const getAllPicklistsForTenant = createSelector(
  getPicklistsState,
  getLoadedPicklistsForTenant,
  (state: PicklistsState, isLoaded) => {
    return isLoaded ? state.listPicklistForTenant : [];
  });
//end loaded picklists for tenant

const getError = createSelector(getPicklistsState,
  (state: PicklistsState) => state.error);

const getloadedFlatSystems = createSelector(
  getPicklistsState,
  (state: PicklistsState) => state.loadedFlatSystems
);

const getloadedPicklistParts = createSelector(
  getPicklistsState,
  (state: PicklistsState) => state.loadedTakeoffParts
);

const getAllPicklistParts = createSelector(
  getPicklistsState,
  getloadedPicklistParts,
  (state: PicklistsState, isLoaded) => {
    return state.listTakeoffParts;
    // return isLoaded ? state.listTakeoffParts : [];
  }
);

const getAllFlatSystems = createSelector(
  getPicklistsState,
  getloadedFlatSystems,
  (state: PicklistsState, isLoaded) => {
    return isLoaded ? state.listFlatSystems : [];
  });

const getTakeoffPicklistId = createSelector(
  getPicklistsState,
  (state: PicklistsState) => state.takeoffPicklistId
);

const getAllItemSizes = createSelector(
  getPicklistsState,
  (state: PicklistsState) => state.selectedItemSizes
);

const getTakeoffItemPricing = createSelector(
  getPicklistsState,
  (state: PicklistsState) => state.takeoffItemPricing
)


const getSelectedId = createSelector(getPicklistsState, (state: PicklistsState) => state.selectedId);
const getSelectedPicklists = createSelector(getAllPicklists, getSelectedId, (picklists, id) => {
  const result = picklists.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

const getAllSystems = createSelector(
  getPicklistsState,
  (state: PicklistsState, isLoaded) => {
    return isLoaded ? state.list : [];
  }
);

const getJobItemPicklists = createSelector(
  getAllFlatSystems,
  getloadedFlatSystems,
  (lists: FlatSystemsView[], flatLoaded) => {
    return flatLoaded ? lists.filter(x => x.jobItem) : [];

  }
);

const getNonJobItemPicklists = createSelector(
  getAllFlatSystems,
  getloadedFlatSystems,
  (lists: FlatSystemsView[], flatLoaded) => {
    return flatLoaded ? lists.filter(x => !x.jobItem) : [];
  }
);


const getAllJobItemPicklists = createSelector(
  getAllFlatSystems,
  getloadedFlatSystems,
  (lists: FlatSystemsView[], flatLoaded) => {
    return flatLoaded ? lists : [];

  }
);

export const picklistsQuery = {
  getLoaded,
  getPicklistCreating,
  getError,
  getAllPicklists,
  getLoadedPicklistsForTenant,
  getAllPicklistsForTenant,
  getAllSystems,
  getSelectedPicklists,
  getloadedFlatSystems,
  getAllFlatSystems,
  getloadedPicklistParts,
  getAllPicklistParts,
  getTakeoffPicklistId,
  getAllItemSizes,
  getTakeoffItemPricing,
  getJobItemPicklists,
  getNonJobItemPicklists,
  getAllJobItemPicklists
};
