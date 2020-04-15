import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ITEMMANAGER_FEATURE_KEY, ItemManagerState } from './item-manager.reducer';
import { ItemManagerObject } from '../../models/item-manager.model';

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
      parentFolders: state.parentFolders
    }
  }
);

export const getTakeoffLists = createSelector( getItemManagerState, (state) => state.takeoffLists);

export const getSelectedTakeOffList = createSelector(getItemManagerState, (state) => state.selectedTakeOffListId);

export const itemManagerQuery = {
  getFolders,
  getParentFolders,
  getCurrentFolderInfo,
  getTakeoffLists,
  getSelectedItem,
  getActiveArea,
  getSelectedTakeOffList
};
