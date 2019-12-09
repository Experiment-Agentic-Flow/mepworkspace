/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  createFeatureSelector,
  createSelector,
  createReducer,
  on,
  Action
} from '@ngrx/store';

import * as PSActions from './ps-shell.actions';
import {
  Manufacturer,
  Value
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { Product } from '@contentselectorworkspacenew/ps/util';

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
export const getTrimbleIdState = createFeatureSelector<TrimbleIdState>(
  'TrimbleId'
);

/**
 * initial trimble id state
 */
export const initialTrimbleIdState: TrimbleIdState = {
  trimbleId: ''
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
      trimbleId: selectedProduct ? selectedProduct.id : ''
    })
  )
);

/**
 * Reducers trimble id
 * @param state state
 * @param action action
 * @returns trimble id result
 */
export function reducerTrimbleId(
  state: TrimbleIdState | undefined,
  action: Action
): TrimbleIdState {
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
  selectedDiameter: number;
  searchedWord: string;

  error: any;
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
  searchedWord: null,

  error: null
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
  )
);

/**
 * Reducers filters
 * @param state state
 * @param action action
 * @returns filters filters
 */
export function reducerFilters(
  state: FiltersState | undefined,
  action: Action
): FiltersState {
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
 * manufacturers selector
 */
export const getFilters = createSelector(
  getFiltersState,
  (state: FiltersState) => ({
    selectedCategory: state.selectedCategory,
    selectedDiameter: state.selectedDiameter,
    selectedManufacturers: state.selectedManufacturers,
    searchedWord: state.searchedWord,
    categories: state.categories
  })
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

// -----------------------------------------PRODUCTS------------------------------------

/**
 * products state feature selector
 */
export const getProductsState = createFeatureSelector<ProductsState>(
  'Products'
);

/**
 * products state interface
 */
export interface ProductsState {
  lastLoadedProducts: Product[];
  selectedProduct: Product;

  error: any;
}

/**
 * products initial state
 */
export const initialProductsState: ProductsState = {
  lastLoadedProducts: [],
  selectedProduct: null,

  error: null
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
    PSActions.selectProduct,
    (state, { selectedProduct }): ProductsState => ({
      ...state,
      selectedProduct
    })
  )
);

/**
 * Reduces products
 * @param state state
 * @param action action
 * @returns products products
 */
export function reducerProducts(
  state: ProductsState | undefined,
  action: Action
): ProductsState {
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
}

/**
 * initial error state
 */
export const initialErrorState: ErrorState = {
  error: null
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
  )
);

/**
 * Reduces errors
 * @param state state
 * @param action action
 */
export function reducerErrors(
  state: ErrorState | undefined,
  action: Action
): ErrorState {
  return errorsReducer(state, action);
}

/**
 * error selector
 */
export const getError = createSelector(
  getErrorState,
  (state: ErrorState) => state.error
);
