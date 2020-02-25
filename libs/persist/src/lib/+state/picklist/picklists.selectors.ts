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
const getTakeoffPicklist = createSelector(getAllPicklists, getTakeoffPicklistId, (picklists, id) => {
  const result = picklists.find(it => it['id'] === id);
  return result ? Object.assign({}, result) : undefined;
});

const getAllItemSizes = createSelector(
  getPicklistsState,
  (state: PicklistsState) => state.selectedItemSizes
);

const getSelectedTakeoffItemId = createSelector(
  getPicklistsState,
  (state: PicklistsState) => state.selectedTakeoffItemId
)

const getSelectedTakeoffItem = createSelector(
  getPicklistsState,
  getSelectedTakeoffItemId,
  (state: PicklistsState, itemId: string) =>{
    if(state.listTakeoffParts && state.listTakeoffParts.length > 0){
      const result = state.listTakeoffParts.find(it => it['fittingEntryId'] === itemId);
      return result ? Object.assign({}, result) : null;
    }
  }
)

//devnote: this is the size that was selected and row saved completed/last completed takeoff
//from ticksheet grid,
const getSelectedItemSize = createSelector(
  getPicklistsState,
  (state: PicklistsState) => state.selectedItemSize
);

//devnote: this is the size we want to assign
//when end user adds a new row in the ticksheet
//uses size from previous row 'if' it exists in the
//list of sizes for the item they select
const getAutoAssignedSize = createSelector(
  getSelectedItemSize,
  getAllItemSizes,
  (selecetedItemSize: string, allItemSizes: string[]) => {
    if (allItemSizes.length > 0) {
      const allItemSizesIndex = allItemSizes.indexOf(selecetedItemSize);
      if (allItemSizesIndex !== -1) {
        return allItemSizes[allItemSizesIndex];
      }
      //if there is only one size in the list, make it the selected value
      else if(allItemSizes.length === 1){
        return allItemSizes[0];
      }
    }
    return 'sizeNotFound';
  }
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

const getCustomItemAvailable = createSelector(
  getPicklistsState,
  (state: PicklistsState) => {
    if (state.listTakeoffParts && state.customItemId) {
      const target = state.listTakeoffParts.find( x => x.fittingEntryId === state.customItemId);
      return target;
    }
   }
);

const getIsCreatingJobItem = createSelector(
  getPicklistsState,
  (state: PicklistsState) => state.isCreatingJobItem
);

const getIsGettingPricing = createSelector(
  getPicklistsState,
  (state: PicklistsState) => state.isGettingPricing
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
  getTakeoffPicklist,
  getAllItemSizes,
  getSelectedItemSize,
  getAutoAssignedSize,
  getTakeoffItemPricing,
  getJobItemPicklists,
  getNonJobItemPicklists,
  getAllJobItemPicklists,
  getCustomItemAvailable,
  getIsCreatingJobItem,
  getIsGettingPricing,
  getSelectedTakeoffItem
};
