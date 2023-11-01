import { createFeatureSelector, createSelector } from '@ngrx/store';
import { FAVORITE_LISTS_FEATURE_KEY, FavoriteListsState } from './favorite-lists.reducer';

const getFavoriteListsState = createFeatureSelector<FavoriteListsState>(FAVORITE_LISTS_FEATURE_KEY);

const getActiveIndustry = createSelector(getFavoriteListsState, (state) => state.activeIndustry);

export const favoriteListsQuery = {
  getActiveIndustry
};
