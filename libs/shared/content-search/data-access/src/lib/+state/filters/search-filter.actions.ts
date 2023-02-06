import { createAction, props } from '@ngrx/store';
import { SearchFilterCategory } from '../../models/search-filter-category';

export const loadingFilterCategories = createAction(
  '[Content Search] LOADING_FILTER_CATEGORIES',
  props<{ loading: boolean }>()
);

export const loadFilterCategoriesSuccess = createAction(
  '[Content Search] LOAD_FILTER_CATEGORIES_SUCCESS',
  props<{ filters: SearchFilterCategory[] }>()
);

export const loadFilterCategoriesFailed = createAction('[Content Search] LOAD_FILTER_CATEGORIES_FAILED');

export const loadFilterSubCategoriesSuccess = createAction(
  '[Content Search] LOAD_FILTER_SUB_CATEGORIES_SUCCESS',
  props<{ parentFilterId: string; filters: SearchFilterCategory[] }>()
);

export const loadFilterSubCategoriesFailed = createAction('[Content Search] LOAD_FILTER_SUB_CATEGORIES_FAILED');

export const filterCategoriesAutoSelected = createAction(
  '[Content Search] FILTER_CATEGORIES_AUTO_SELECTED',
  props<{ selectedFilterIds: string[] }>()
);

export const filterCategoriesSelected = createAction(
  '[Content Search] FILTER_CATEGORIES_SELECTED',
  props<{ selectedFilterIds: string[] }>()
);

export const filterSearch = createAction('[Content Search] FILTER_SEARCH');

export const categorySearchCancelled = createAction('[Content Search] CATEGORY_SEARCH_CANCELLED');
