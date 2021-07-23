import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ITEMMANAGER_FEATURE_KEY, ItemManagerState } from './item-manager.reducer';
import { ItemManagerObject } from '../models/item-manager.model';

const getItemManagerState = createFeatureSelector<ItemManagerState>(ITEMMANAGER_FEATURE_KEY);

const getFolders = createSelector(
  getItemManagerState,
  (state: ItemManagerState) => state.childFolders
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
      isItemList: state.isItemList,
      partList: state.partList
    }
  }
);

export const getPartList = createSelector( getItemManagerState, (state) => state.partList);

export const getFavoriteLists = createSelector( getItemManagerState, (state) => state.favoriteLists);

export const getId = createSelector(getItemManagerState, (state) => state.id);

export const getSelectedItemId = createSelector(getItemManagerState, (state) => state.selectedItemId);

const getSelectedItem = createSelector(getItemManagerState, getSelectedItemId,
  (state, selectedItemId) => {
    const selectedItem = [...state.parentFolders, ...state.childFolders].find(x => x.id == selectedItemId);
    return selectedItem;
});

export const getSelectedPartName = createSelector( getPartList, getSelectedItemId, (state, id) => state.find(part => part.id === id)?.description || '');

export const getSelectedItemName = createSelector(getSelectedItem,
    (selectedItem) => {
  return selectedItem ? selectedItem.name: '';
});

export const getSelectedIsItemList = createSelector(getSelectedItem,
  (selectedItem) => {
  return selectedItem ? selectedItem.isItemList : false;
});

export const getCachedCreateCustomItemData = createSelector(getItemManagerState, getActiveArea, (state, activeArea) => {
    const cachedForm = state.createCustomItemFormState.find(state => state.itemListId === activeArea.id);
  return activeArea?.id && cachedForm ?
      cachedForm.formState
      : null;
});

export const getBreadcrumbs = createSelector(getItemManagerState, (state) => state.breadCrumbs);

export const getToolbarItems = createSelector(getItemManagerState, (state) => state.toolbarItems);

export const getHeader = createSelector(getItemManagerState, (state) => state.header);

export const getFavoriteListsLoaded = createSelector(getItemManagerState, (state) => state.favoriteListsLoaded);


/* When you navigate away from Item Manager, say back to Estimates and the come back to Item Manager, the whole Item Manager state is reloaded.
* So this is reset to false because that is what is its default value. This needs to be persisted*/
export const getCreateCustomItemModalState = createSelector(getItemManagerState, (state) => {
  return state.createCustomItemModalOpen
});


export const getPartListForSelectedItemList = createSelector(getItemManagerState, getId, (state, itemId) =>
    [...state.childFolders, ...state.parentFolders].find(x => x.id == itemId)?.partList);

export const getMaterialsList = createSelector(getItemManagerState, (state) => state.materialsList);

export const getItemTypesList = createSelector(getItemManagerState, (state) => state.itemTypesList);

export const getManufacturersList = createSelector(getItemManagerState, (state) => state.manufacturersList);

export const getItemListPartsLoaded = createSelector(getItemManagerState, (state) => state.itemListPartsLoaded);

export const getItemListLoaded = createSelector(getItemManagerState, (state) => state.itemListLoaded);

export const getSelectedFavorite = createSelector(getItemManagerState, (state) => state.selectedFavorite);


export const itemManagerQuery = {
  getFolders,
  getParentFolders,
  getCurrentFolderInfo,
  getPartList,
  getSelectedPartName,
  getFavoriteLists,
  getSelectedItem,
  getActiveArea,
  getId,
  getSelectedItemId,
  getSelectedItemName,
  getSelectedIsItemList,
  getCachedCreateCustomItemData,
  getBreadcrumbs,
  getToolbarItems,
  getHeader,
  getFavoriteListsLoaded,
  getCreateCustomItemModalState,
  getPartListForSelectedItemList,
  getMaterialsList,
  getItemTypesList,
  getManufacturersList,
  getItemListPartsLoaded,
  getItemListLoaded,
  getSelectedFavorite,
  // getItemListGridLoaded
};
