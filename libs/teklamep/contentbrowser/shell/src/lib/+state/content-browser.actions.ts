/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SearchFilterCategory, FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { createAction, props } from '@ngrx/store';

export const loadManufacturersAndDisciplines = createAction('[TreeView] LOAD_ALL_MANUFACTURERS_AND_DISCIPLINES');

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

export const changeSelectedManufacturer = createAction(
  '[Entity] CHANGE_SELECTED_MANUFACTURER',
  props<{ selected: string[] }>()
);

export const changeSelectedDiscipline = createAction(
  '[Entity] CHANGE_SELECTED_DISCIPLINE',
  props<{ selected: string }>()
);

export const changeSelectedComponentGroup = createAction(
  '[Entity] CHANGE_SELECTED_COMPONENT_GROUP',
  props<{ selected: string }>()
);

export const changeSelectedProductType = createAction(
  '[Entity] CHANGE_SELECTED_PRODUCT_TYPE',
  props<{ selected: string }>()
);

export const changeSelectedProductSeries = createAction(
  '[Entity] CHANGE_SELECTED_PRODUCT_SERIES',
  props<{ selected: string }>()
);

export const changeSelectedDiameter = createAction('[Entity] CHANGE_SELECTED_DIAMETER', props<{ selected: string }>());

export const changeSelectedManufacturerOrDiscipline = createAction(
  '[Entity] CHANGE_SELECTED_MANUFACTURER_OR_DISCIPLINE'
);

export const changeFilterProperties = createAction(
  '[Entity] CHANGE_FILTER_PROPERTIES',
  props<{ filters: FilterProperties }>()
);

export const resetDetailsFilters = createAction('[Entity] RESET_DETAILS_FILTERS');
