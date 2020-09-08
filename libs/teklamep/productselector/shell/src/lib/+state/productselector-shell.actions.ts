/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createAction, props } from '@ngrx/store';
import { Manufacturer, Value } from '@hcworkspace/teklamep/shared/data-access-msds';
import { Product } from '@hcworkspace/teklamep/productselector/util';

/**
 * Initialize Filters action
 */
export const initializeFilters = createAction('[Filters] Init filters');

/**
 *  Reset filters Action
 */
export const resetFilters = createAction('[Filters] Reset filters');

/**
 * Initialize Products action
 */
export const initializeProducts = createAction('[Products] Init products');

/**
 * Load Fail action
 */
export const displayError = createAction('[General] Error', props<{ newError: any }>());

/** Display warning Action */
export const displayWarning = createAction(
  '[General] Warning',
  props<{ newWarning: { name: string; type: string } }>()
);

/**
 * Load Categories Success action
 */
export const loadCategoriesSuccess = createAction(
  '[Filters] Load categories Success',
  props<{ categories: string[] }>()
);

/**
 * Load Manufacturers Success action
 */
export const loadManufacturersSuccess = createAction(
  '[Filters] Load manufacturers Success',
  props<{ manufacturers: Manufacturer[] }>()
);

export const setDisablePropertyOnManufacturersSuccess = createAction(
  '[Filters] Set disable property on manufacturers success',
  props<{ manufacturers: Manufacturer[] }>()
);

/**
 * Load Diameters Success action
 */
export const loadDiametersSuccess = createAction(
  '[Filters] Load diameters Success',
  props<{ diameters: Array<Value> }>()
);

export const setDisablePropertyOnDiametersSuccess = createAction(
  '[Filters] Set disable property on diameters success',
  props<{ diameters: Array<Value> }>()
);

/**
 * Load Suggestions Success action
 */
export const loadSuggestionsSuccess = createAction(
  '[Filters] Load suggestions Success',
  props<{ suggestions: string[] }>()
);

/**
 * Load Products Success action
 */
export const loadProductsSuccess = createAction(
  '[Products] Load products Success',
  props<{ lastLoadedProducts: Product[] }>()
);

/**
 * Load Product Success action
 */
export const loadProductSuccess = createAction('[Products] Load product Success', props<{ product: any }>());

/**
 * Load Product Fail action
 */
export const loadProductFail = createAction(
  '[EditComponent] Load Product Fail',
  props<{ errorObject: any; errorType: string }>()
);

/**
 * Change Category action
 */
export const changeCategory = createAction('[Filters] ChangeCategory', props<{ newCategory: string }>());

/**
 * Change Manufacturers action
 */
export const changeManufacturers = createAction(
  '[Filters] ChangeManufacturers',
  props<{ newManufacturers: string[] }>()
);

/**
 * Change Diameter action
 */
export const changeDiameter = createAction('[Filters] ChangeDiameter', props<{ newDiameter: string }>());

/**
 * Select product action
 */
export const selectProduct = createAction('[Products] Select product', props<{ selectedProduct: Product }>());

/**
 * Set trimble id in edit mode
 */

export const loadEditProduct = createAction('[Products] Set trimble id in edit mode', props<{ trimbleId: string }>());

/**
 * Found Trimble Id action
 */
export const foundTrimbleId = createAction('[TrimbleId] Found Trimble ID', props<{ trimbleId: string }>());

/**
 * Search action
 */
export const changeTextSearch = createAction('[Filters] Change text search', props<{ newSearchedWord: string }>());

/**
 * Suggestions action
 */
export const suggestionsList = createAction('[Filters] Suggestions', props<{ suggestions: Array<string> }>());

/** Show/hide Categories Loading Screen Action */
export const showHideCategoriesLoadingScreen = createAction(
  '[Filters] Show/hide categories loading screen',
  props<{ showCategoriesLoadingScreen: boolean }>()
);

/** Show/hide Manufacturers Loading Screen Action */
export const showHideManufacturersLoadingScreen = createAction(
  '[Filters] Show/hide manufacturers loading screen',
  props<{ showManufacturersLoadingScreen: boolean }>()
);

/** Show/hide Diameters Loading Screen Action */
export const showHideDiametersLoadingScreen = createAction(
  '[Filters] Show/hide diameters loading screen',
  props<{ showDiametersLoadingScreen: boolean }>()
);

/** Change Filters Disabled State */
export const changeFiltersDisabledStatus = createAction(
  '[Filters] ChangeFiltersDisabledStatus',
  props<{ newValue: boolean }>()
);

/** Show/hide Diameters Loading Screen Action */
export const showHideProductListLoadingScreen = createAction(
  '[Products] Show/hide product list loading screen',
  props<{ showProductListLoadingScreen: boolean }>()
);

/** Filter Diameters Disabled Status Action */
export const filterDiametersDisabledStatus = createAction('[Filters] Filter diameters disabled status');

/** Filter Manufacturers Disabled Status Action */
export const filterManufacturersDisabledStatus = createAction('[Filters] Filter manufacturers disabled status');

/** No operation Action */
export const noOpAction = createAction('[General] No Operation Action');
