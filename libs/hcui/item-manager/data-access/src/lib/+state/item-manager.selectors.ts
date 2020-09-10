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
export const getBreadcrumbs = createSelector(getItemManagerState, (state) => state.breadCrumbs);

export const getHeader = createSelector(getItemManagerState, (state) => state.header);

export const getTakeoffListsLoaded = createSelector(getItemManagerState, (state) => state.takeoffListsLoaded);

export const getCreateCustomItemModalState = createSelector(getItemManagerState, (state) => state.createCustomItemModalOpen);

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
  getBreadcrumbs,
  getHeader,
  getTakeoffListsLoaded,
  getCreateCustomItemModalState
};
