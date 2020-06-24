/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { createFeatureSelector, createSelector, createReducer, on, Action } from '@ngrx/store';

import * as PSActions from './productselector-shell.actions';
import { Manufacturer, Value } from '@hcworkspace/teklamep/shared/data-access-msds';
import { Product, stringEmpty } from '@hcworkspace/teklamep/productselector/util';

// -------------------------------TRIMBLE ID--------------------------------------------

/**
 * trimble id state interface
 */
export interface TrimbleIdState {
  trimbleId: string;
}

/**
 * trimble id state selector
 */
export const getTrimbleIdState = createFeatureSelector<TrimbleIdState>('TrimbleId');

/**
 * initial trimble id state
 */
export const initialTrimbleIdState: TrimbleIdState = {
  trimbleId: stringEmpty
};

/**
 * trimble id selector
 */
export const getTrimbleId = createSelector(
  getTrimbleIdState,
  (state: TrimbleIdState) => state.trimbleId
);

/**
 * trimble id reducer
 */
const trimbleIdReducer = createReducer(
  initialTrimbleIdState,
  on(
    PSActions.selectProduct,
    (state, { selectedProduct }): TrimbleIdState => ({
      ...state,
      trimbleId: selectedProduct ? selectedProduct.id : stringEmpty
    })
  )
);

/**
 * Reducers trimble id
 * @param state state
 * @param action action
 * @returns trimble id result
 */
export function reducerTrimbleId(state: TrimbleIdState | undefined, action: Action): TrimbleIdState {
  return trimbleIdReducer(state, action);
}

// -------------------------------FILTERS--------------------------------------------
export const getFiltersState = createFeatureSelector<FiltersState>('Filters');

/**
 * Filters state interface
 */
export interface FiltersState {
  categories: string[];
  manufacturers: Manufacturer[];
  diameters: Array<Value>;
  suggestions: string[];

  selectedCategory: string;
  selectedManufacturers: string[]; // IDs
  selectedDiameter: string;
  searchedWord: string;

  showCategoriesLoadingScreen: boolean;
  showManufacturersLoadingScreen: boolean;
  showDiametersLoadingScreen: boolean;
  areFiltersDisabled: boolean;
}

/**
 * initial filters state
 */
export const initialFiltersState: FiltersState = {
  categories: [],
  manufacturers: [],
  diameters: new Array<Value>(),
  suggestions: [],

  selectedCategory: undefined,
  selectedManufacturers: [],
  selectedDiameter: undefined,
  searchedWord: undefined,

  showCategoriesLoadingScreen: false,
  showManufacturersLoadingScreen: false,
  showDiametersLoadingScreen: false,
  areFiltersDisabled: false
};

/**
 * filters reducer
 */
const filtersReducer = createReducer(
  initialFiltersState,
  on(
    PSActions.loadManufacturersSuccess,
    (state, { manufacturers }): FiltersState => ({
      ...state,
      manufacturers: manufacturers ? manufacturers : []
    })
  ),
  on(
    PSActions.setDisablePropertyOnManufacturersSuccess,
    (state, { manufacturers }): FiltersState => ({
      ...state,
      manufacturers: manufacturers ? manufacturers : []
    })
  ),
  on(
    PSActions.loadCategoriesSuccess,
    (state, { categories }): FiltersState => ({
      ...state,
      categories: categories ? categories : []
    })
  ),
  on(
    PSActions.loadDiametersSuccess,
    (state, { diameters }): FiltersState => ({
      ...state,
      diameters: diameters ? diameters : new Array<Value>()
    })
  ),
  on(
    PSActions.setDisablePropertyOnDiametersSuccess,
    (state, { diameters }): FiltersState => ({
      ...state,
      diameters: diameters ? diameters : new Array<Value>()
    })
  ),
  on(
    PSActions.loadSuggestionsSuccess,
    (state, { suggestions }): FiltersState => ({
      ...state,
      suggestions: suggestions ? suggestions : []
    })
  ),
  on(
    PSActions.changeCategory,
    (state, { newCategory }): FiltersState => ({
      ...state,
      selectedCategory: newCategory
    })
  ),
  on(
    PSActions.changeManufacturers,
    (state, { newManufacturers }): FiltersState => ({
      ...state,
      selectedManufacturers: newManufacturers
    })
  ),
  on(
    PSActions.changeDiameter,
    (state, { newDiameter }): FiltersState => ({
      ...state,
      selectedDiameter: newDiameter
    })
  ),
  on(
    PSActions.changeTextSearch,
    (state, { newSearchedWord }): FiltersState => ({
      ...state,
      searchedWord: newSearchedWord
    })
  ),
  on(
    PSActions.showHideCategoriesLoadingScreen,
    (state, { showCategoriesLoadingScreen: showCategoriesLoadingScreen }): FiltersState => ({
      ...state,
      showCategoriesLoadingScreen
    })
  ),
  on(
    PSActions.showHideManufacturersLoadingScreen,
    (state, { showManufacturersLoadingScreen: showManufacturersLoadingScreen }): FiltersState => ({
      ...state,
      showManufacturersLoadingScreen
    })
  ),
  on(
    PSActions.showHideDiametersLoadingScreen,
    (state, { showDiametersLoadingScreen: showDiametersLoadingScreen }): FiltersState => ({
      ...state,
      showDiametersLoadingScreen
    })
  ),
  on(
    PSActions.resetFilters,
    (state): FiltersState => ({
      ...state,
      selectedCategory: null,
      selectedManufacturers: [],
      selectedDiameter: null,
      searchedWord: null
    })
  ),
  on(
    PSActions.changeFiltersDisabledStatus,
    (state, { newValue }): FiltersState => ({
      ...state,
      areFiltersDisabled: newValue
    })
  )
);

/**
 * Reducers filters
 * @param state state
 * @param action action
 * @returns filters filters
 */
export function reducerFilters(state: FiltersState | undefined, action: Action): FiltersState {
  return filtersReducer(state, action);
}

/**
 * categories selector
 */
export const getCategories = createSelector(
  getFiltersState,
  (state: FiltersState) => state.categories
);
/**
 * manufacturers selector
 */
export const getManufacturers = createSelector(
  getFiltersState,
  (state: FiltersState) => state.manufacturers
);

/**
 * selected category selector
 */
export const getSelectedCategory = createSelector(
  getFiltersState,
  (state: FiltersState) => state.selectedCategory
);

/**
 * selected diameter selector
 */
export const getSelectedDiameter = createSelector(
  getFiltersState,
  (state: FiltersState) => state.selectedDiameter
);

/**
 * selected manufacturer selector
 */
export const getSelectedManufacturers = createSelector(
  getFiltersState,
  (state: FiltersState) => state.selectedManufacturers
);

/**
 * search word selector
 */
export const getSearchWord = createSelector(
  getFiltersState,
  (state: FiltersState) => state.searchedWord
);

/**
 * manufacturers selector
 */
export const getFilters = createSelector(
  getCategories,
  getSelectedCategory,
  getSelectedDiameter,
  getSelectedManufacturers,
  getSearchWord,
  (
    categories: string[],
    selectedCategory: string,
    selectedDiameter: string,
    selectedManufacturers: string[],
    searchedWord: string
  ) => {
    return {
      selectedCategory,
      selectedDiameter,
      selectedManufacturers,
      searchedWord,
      categories
    };
  }
);

/**
 * diameters selector
 */
export const getDiameters = createSelector(
  getFiltersState,
  (state: FiltersState) => state.diameters
);

/**
 * suggestions selector
 */
export const getSuggestions = createSelector(
  getFiltersState,
  (state: FiltersState) => state.suggestions
);

/**
 * loading screen bool for categories
 */
export const getCategoriesLoadingScreen = createSelector(
  getFiltersState,
  (state: FiltersState) => state.showCategoriesLoadingScreen
);

/**
 * loading screen bool for manufacturers
 */
export const getManufacturersLoadingScreen = createSelector(
  getFiltersState,
  (state: FiltersState) => state.showManufacturersLoadingScreen
);

/**
 * loading screen bool for diameters
 */
export const getDiametersLoadingScreen = createSelector(
  getFiltersState,
  (state: FiltersState) => state.showDiametersLoadingScreen
);

/**
 * Filters disabled state selector
 */
export const getFiltersDisabledStatus = createSelector(
  getFiltersState,
  (state: FiltersState) => ({
    areFiltersDisabled: state.areFiltersDisabled
  })
);

// -----------------------------------------PRODUCTS------------------------------------

/**
 * products state feature selector
 */
export const getProductsState = createFeatureSelector<ProductsState>('Products');

/**
 * products state interface
 */
export interface ProductsState {
  lastLoadedProducts: Product[];
  selectedProduct: Product;
  editProduct: Product;
  showProductListLoadingScreen: boolean;
}

/**
 * products initial state
 */
export const initialProductsState: ProductsState = {
  lastLoadedProducts: [],
  selectedProduct: null,
  editProduct: null,
  showProductListLoadingScreen: false
};

/**
 * products reducer
 */
const productsReducer = createReducer(
  initialProductsState,
  on(
    PSActions.loadProductsSuccess,
    (state, { lastLoadedProducts }): ProductsState => ({
      ...state,
      lastLoadedProducts
    })
  ),
  on(
    PSActions.loadProductSuccess,
    (state, { product }): ProductsState => ({
      ...state,
      editProduct: product
    })
  ),
  on(
    PSActions.selectProduct,
    (state, { selectedProduct }): ProductsState => ({
      ...state,
      selectedProduct
    })
  ),
  on(
    PSActions.showHideProductListLoadingScreen,
    (state, { showProductListLoadingScreen: showProductListLoadingScreen }): ProductsState => ({
      ...state,
      showProductListLoadingScreen
    })
  )
);

/**
 * Reduces products
 * @param state state
 * @param action action
 * @returns products products
 */
export function reducerProducts(state: ProductsState | undefined, action: Action): ProductsState {
  return productsReducer(state, action);
}

/**
 * products selector
 */
export const getProducts = createSelector(
  getProductsState,
  (state: ProductsState) => state.lastLoadedProducts
);

/**
 * selected product selector
 */
export const getSelectedProduct = createSelector(
  getProductsState,
  (state: ProductsState) => state.selectedProduct
);

/**
 * edit product selector
 */
export const getEditProduct = createSelector(
  getProductsState,
  (state: ProductsState) => state.editProduct
);

/**
 * show loading screen for product list
 */
export const getProductListLoadingScreen = createSelector(
  getProductsState,
  (state: ProductsState) => state.showProductListLoadingScreen
);

// -------------------------------ERROR--------------------------------------------

/**
 * error state feature selector
 */
export const getErrorState = createFeatureSelector<ErrorState>('Error');

/**
 * error state interface
 */
export interface ErrorState {
  error: any;
  warning: { name: string; type: string };
}

/**
 * initial error state
 */
export const initialErrorState: ErrorState = {
  error: undefined,
  warning: undefined
};

/**
 * error reducer
 */
const errorsReducer = createReducer(
  initialErrorState,
  on(
    PSActions.displayError,
    (state, { newError }): ErrorState => ({
      ...state,
      error: newError
    })
  ),
  on(PSActions.displayWarning, (state, { newWarning }) => ({
    ...state,
    warning: newWarning
  }))
);

/**
 * Reduces errors
 * @param state state
 * @param action action
 */
export function reducerErrors(state: ErrorState | undefined, action: Action): ErrorState {
  return errorsReducer(state, action);
}

/**
 * error selector
 */
export const getError = createSelector(
  getErrorState,
  (state: ErrorState) => state.error
);

/**
 * warning selector
 */
export const getWarning = createSelector(
  getErrorState,
  (state: ErrorState) => state.warning
);
