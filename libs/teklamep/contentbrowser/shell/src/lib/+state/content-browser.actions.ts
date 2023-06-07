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

export const loadFilterCategoriesSuccess = createAction(
  '[Content Search] LOAD_FILTER_CATEGORIES_SUCCESS',
  props<{ selectionElementChildren: SearchFilterCategory[] }>()
);

export const loadFilterCategoriesForDirectRoutingSuccess = createAction(
  '[Direct Routing] LOAD_FILTER_CATEGORIES_FOR_DIRECT_ROUTING_SUCCESS',
  props<{ selectionElementChildren: SearchFilterCategory[] }>()
);

export const loadBreadcrumbsForDirectRouting = createAction(
  '[Direct Routing] LOAD_BREADCRUMBS_FOR_DIRECT_ROUTING',
  props<{ discipline: string; componentGroup: string; productType: string }>()
);

export const loadPreselectedComponentGroupForDirectRouting = createAction(
  '[Direct Routing] LOAD_PRESELECTED_COMPONENT_GROUP_FOR_DIRECT_ROUTING',
  props<{ componentGroup: string }>()
);

export const loadPreselectedProductTypeForDirectRouting = createAction(
  '[Direct Routing] LOAD_PRESELECTED_PRODUCT_TYPE_FOR_DIRECT_ROUTING',
  props<{ productType: string }>()
);

export const loadPreselectedManufacturerForDirectRouting = createAction(
  '[Direct Routing] LOAD_PRESELECTED_MANUFACTURER_FOR_DIRECT_ROUTING',
  props<{ manufacturer: string }>()
);

export const changeSelectedEntity = createAction('[Entity] CHANGE_SELECTED_ENTITY', props<{ selectedEntity: any }>());

export const changeEditEntity = createAction('[Entity] CHANGE_EDIT_ENTITY', props<{ editEntity: any }>());

export const resetEditEntity = createAction('[Entity] RESET_EDIT_ENTITY');

export const changeEditEntityFail = createAction(
  '[Entity] CHANGE_EDIT_ENTITY_FAIL',
  props<{ errorObject: any; errorType: any }>()
);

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

export const changeSelectedManufacturerOrDiscipline = createAction(
  '[Entity] CHANGE_SELECTED_MANUFACTURER_OR_DISCIPLINE'
);

export const changeFilterProperties = createAction(
  '[Entity] CHANGE_FILTER_PROPERTIES',
  props<{ filters: FilterProperties }>()
);

export const changeFilterPropertiesForDirectRouting = createAction(
  '[Direct Routing] CHANGE_FILTER_PROPERTIES_FOR_DIRECT_ROUTING',
  props<{ filters: FilterProperties }>()
);

export const initializeEditMode = createAction('[Edit] INITIALIZE_EDIT_MODE', props<{ trimbleId: string }>());

export const createView = createAction('[Entity] CREATE_VIEW', props<{ filters: FilterProperties }>());

export const createViewSuccess = createAction('[Entity] CREATE_VIEW_SUCCESS');

export const resetDetailsFilters = createAction('[Entity] RESET_DETAILS_FILTERS');

export const navigateToDetailsPageSuccess = createAction('[Entity] NAVIGATE_TO_DETAILS_PAGE_SUCCESS');
