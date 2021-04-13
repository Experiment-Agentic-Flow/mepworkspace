/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { SearchFilterCategory } from '../models/search-filter-category';

export const updateSelectedFilters = createAction(
  '[TreeView] UPDATE_SELECTED_FILTER_CATEGORIES',
  props<{ selection: any }>()
);

export const cancelLoadFilterSubCategories = createAction('[TreeView] CANCEL_LOAD_FILTER_SUB_CATEGORIES');

export const updateFilterLoading = createAction(
  '[TreeView] UPDATE_FILTER_CATEGORIES_LOADING',
  props<{ loadingState: boolean }>()
);

export const loadFilterSubCategories = createAction(
  '[TreeView] LOAD_FILTER_SUB_CATEGORIES',
  props<{
    filterId: string;
    filterKey: string;
    filterValue: any;
    parentFilters: SearchFilterCategory[];
  }>()
);

export const loadFilterSubCategoriesSuccess = createAction(
  '[TreeView] LOAD_FILTER_SUB_CATEGORIES_SUCCESS',
  props<{ parentFilterId: string; filters: SearchFilterCategory[] }>()
);

export const loadFilterCategoriesSuccess = createAction(
  '[Content Search] LOAD_FILTER_CATEGORIES_SUCCESS',
  props<{ selectionElementChildren: SearchFilterCategory[] }>()
);
