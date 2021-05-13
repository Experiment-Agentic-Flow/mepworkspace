/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SearchFilterCategory } from '@hcworkspace/teklamep/contentbrowser/util';
import { createAction, props } from '@ngrx/store';

export const loadManufacturersAndCategories = createAction('[TreeView] LOAD_ALL_MANUFACTURERS_AND_CATEGORIES');

export const loadManufacturerOrCategoryFilteredList = createAction(
  '[TreeView] LOAD_MANUFACTURER_OR_CATEGORY_FILTERED_LIST',
  props<{
    categoryOrManufacturer: string;
    filterValue: string;
    componentGroup: string;
    productClass: string;
    productType: string;
  }>()
);

export const loadDataByLevel = createAction('[TreeView] LOAD_DATA_BY_LEVEL');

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

export const changeSelectedEntity = createAction('[Entity] CHANGE_SELECTED_ENTITY', props<{ selectedEntity: any }>());
