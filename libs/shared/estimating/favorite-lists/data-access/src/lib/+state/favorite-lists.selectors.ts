import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FAVORITE_LISTS_FEATURE_KEY, FavoriteListsState } from './favorite-lists.reducer';

const getFavoriteListsState = createFeatureSelector<FavoriteListsState>(FAVORITE_LISTS_FEATURE_KEY);

const getActiveIndustry = createSelector(getFavoriteListsState, (state) => state.activeIndustry);
const getFolders = createSelector(getFavoriteListsState, (state) => state.folders);
const getExpandedFoldersKeys = createSelector(getFavoriteListsState, (state) => state.expandedFoldersKeys);
const getSelectedFolder = createSelector(getFavoriteListsState, (state) => {
  const selectedFolderId = state.selectedFolders[state.activeIndustry];
  return state.folders.find((item) => item.id === selectedFolderId);
});

export const favoriteListsQuery = {
  getActiveIndustry,
  getFolders,
  getExpandedFoldersKeys,
  getSelectedFolder
};
