import { createFeatureSelector, createSelector } from '@ngrx/store';
import { HOMEPAGE_FEATURE_KEY, HomePageState } from './homepage.reducer';

export const selectHomePageState = createFeatureSelector<HomePageState>(HOMEPAGE_FEATURE_KEY);

export const selectCategoriesData = createSelector(
  selectHomePageState,
  (state) => state.categoriesData
);

export const selectCategoriesItems = createSelector(
  selectHomePageState,
  (state) => state.categoriesData.items
);

export const selectCategoriesLoading = createSelector(
  selectHomePageState,
  (state) => state.loading
);

export const selectCategoriesError = createSelector(
  selectHomePageState,
  (state) => state.errorMessage
);

export const homePageQuery = {
  selectHomePageState,
  selectCategoriesData,
  selectCategoriesItems,
  selectCategoriesLoading,
  selectCategoriesError
};
