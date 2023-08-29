import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FAVORITE_LISTS_FEATURE_KEY, FavoriteListsState } from './favorite-lists.reducer';

const getFavoriteListsState = createFeatureSelector<FavoriteListsState>(FAVORITE_LISTS_FEATURE_KEY);

const getActiveIndustry = createSelector(getFavoriteListsState, (state) => state.activeIndustry);
const getSelectedRootFolderId = createSelector(getFavoriteListsState, (state) => state.selectedRootFolderId);
const getFolders = createSelector(getFavoriteListsState, (state) => state.folders);
const getExpandedFoldersKeys = createSelector(getFavoriteListsState, (state) => state.expandedFoldersKeys);
const getSelectedFolder = createSelector(getFavoriteListsState, (state) => {
  const selectedFolderId = state.selectedFolders[state.selectedRootFolderId];
  return state.folders.find((item) => item.id === selectedFolderId);
});

export const favoriteListsQuery = {
  getActiveIndustry,
  getSelectedRootFolderId,
  getFolders,
  getExpandedFoldersKeys,
  getSelectedFolder
};
