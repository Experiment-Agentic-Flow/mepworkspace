import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ITEMMANAGER_FEATURE_KEY, ItemManagerState } from './item-manager.reducer';
import { ItemManagerObject } from '../models/item-manager.model';

const getItemManagerState = createFeatureSelector<ItemManagerState>(ITEMMANAGER_FEATURE_KEY);

const getFolders = createSelector(
  getItemManagerState,
  (state: ItemManagerState) => state.childFolders
);

const getSelectedItem = createSelector(
  getItemManagerState,
  (state: ItemManagerState) => state.id
);

const getActiveArea = createSelector(
  getItemManagerState,
  (state: ItemManagerState) => state.activeArea
);

const getParentFolders = createSelector(
  getItemManagerState,
  (state: ItemManagerState) => state.parentFolders
);

const getCurrentFolderInfo = createSelector(
  getItemManagerState,
  (state: ItemManagerState) => {
    return <ItemManagerObject>{
      id: state.id,
      name: state.name,
      childFolders: state.childFolders,
      parentFolders: state.parentFolders,
      isItemList: state.isItemList
    }
  }
);

export const getPartList = createSelector( getItemManagerState, (state) => state.partList);
export const getPartFilters = createSelector( getItemManagerState, (state) => state.partFilters);
export const getSelectedPartFilter = createSelector( getItemManagerState, (state) => state.selectedFilter);

export const getTakeoffLists = createSelector( getItemManagerState, (state) => state.takeoffLists);

//For some reason id is set to the value i am interested in.
export const getId = createSelector(getItemManagerState, (state) => state.id);

export const getSelectedItemId = createSelector(getItemManagerState, (state) => state.selectedItemId);

export const getSelectedItemName = createSelector(getItemManagerState, getSelectedItemId,
    (state, selectedItemId) => {
  const selectedItem = [...state.parentFolders, ...state.childFolders].find(x => x.id == selectedItemId);
  return selectedItem ? selectedItem.name: '';
});

export const getSelectedIsItemList = createSelector(getItemManagerState, getSelectedItemId, (state, selectedItemId) => {
  const selectedItem = [...state.parentFolders, ...state.childFolders].find(x => x.id == selectedItemId);
  return selectedItem ? selectedItem.isItemList : false;
});

export const getCachedCreateCustomItemData = createSelector(getItemManagerState, getId, getSelectedIsItemList,
    (state, selectedItemId, ) => {
    console.log(selectedItemId, state);
    const cachedForm = state.createCustomItemFormState.find(state => state.itemListId === selectedItemId);
  return selectedItemId && cachedForm ?
      cachedForm.formState
      : null;
});

export const getBreadcrumbs = createSelector(getItemManagerState, (state) => state.breadCrumbs);

export const getHeader = createSelector(getItemManagerState, (state) => state.header);

export const getTakeoffListsLoaded = createSelector(getItemManagerState, (state) => state.takeoffListsLoaded);


/* When you navigate away from Item Manager, say back to Estimates and the come back to Item Manager, the whole Item Manager state is reloaded.
* So this is reset to false because that is what is its default value. This needs to be persisted*/
export const getCreateCustomItemModalState = createSelector(getItemManagerState, (state) => {
  console.log(state.createCustomItemModalOpen);
  return state.createCustomItemModalOpen
});


export const getPartListForSelectedItemList = createSelector(getItemManagerState, getId, (state, itemId) =>
    [...state.childFolders, ...state.parentFolders].find(x => x.id == itemId)?.partList);

export const itemManagerQuery = {
  getFolders,
  getParentFolders,
  getCurrentFolderInfo,
  getPartList,
  getPartFilters,
  getSelectedPartFilter,
  getTakeoffLists,
  getSelectedItem,
  getActiveArea,
  getId,
  getSelectedItemId,
  getSelectedItemName,
  getSelectedIsItemList,
  getCachedCreateCustomItemData,
  getBreadcrumbs,
  getHeader,
  getTakeoffListsLoaded,
  getCreateCustomItemModalState,
  getPartListForSelectedItemList
};
