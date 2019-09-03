/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Manufacturer } from '@contentselectorworkspacenew/shared/data-access-msds';
import {
  createFeatureSelector,
  createSelector,
  createReducer,
  on,
  Action
} from '@ngrx/store';
import * as PSActions from './ps-shell.actions';
import { Product } from 'libs/ps/util/src/lib/models/product';

// -------------------------------TRIMBLE ID--------------------------------------------
export interface TrimbleIdState {
  trimbleId: string;
}
export const getTrimbleIdState = createFeatureSelector<TrimbleIdState>(
  'TrimbleId'
);

export const initialTrimbleIdState: TrimbleIdState = {
  trimbleId: ''
};

export const getTrimbleId = createSelector(
  getTrimbleIdState,
  (state: TrimbleIdState) => state.trimbleId
);

const trimbleIdReducer = createReducer(
  initialTrimbleIdState,
  on(
    PSActions.foundTrimbleId,
    (state, { trimbleId }): TrimbleIdState => ({
      ...state,
      trimbleId
    })
  )
);
export function reducerTrimbleId(
  state: TrimbleIdState | undefined,
  action: Action
): TrimbleIdState {
  return trimbleIdReducer(state, action);
}

// -------------------------------FILTERS--------------------------------------------
export const getFiltersState = createFeatureSelector<FiltersState>('Filters');

export interface FiltersState {
  categories: string[];
  manufacturers: Manufacturer[];
  diameters: number[];

  selectedCategory: string;
  selectedManufacturers: string[]; // IDs
  selectedDiameter: number;

  error: any;
}

export const initialFiltersState: FiltersState = {
  categories: [],
  manufacturers: [],
  diameters: [],

  selectedCategory: null,
  selectedManufacturers: null,
  selectedDiameter: null,

  error: null
};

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
      diameters: diameters ? diameters : []
    })
  ),
  on(
    PSActions.changeCategory,
    (state, { newCategory }): FiltersState => ({
      ...state,
      selectedCategory: newCategory ? newCategory : state.selectedCategory
    })
  ),
  on(
    PSActions.changeManufacturers,
    (state, { newManufacturers }): FiltersState => ({
      ...state,
      selectedManufacturers: newManufacturers
        ? newManufacturers
        : state.selectedManufacturers
    })
  ),
  on(
    PSActions.changeDiameter,
    (state, { newDiameter }): FiltersState => ({
      ...state,
      selectedDiameter: newDiameter ? newDiameter : state.selectedDiameter
    })
  )
  // on(
  //   PSActions.initiliazeFilters,
  //   (state, { categories, manufacturers, diameters }): FiltersState => ({
  //     ...state,
  //     categories: categories ? categories : [],
  //     manufacturers: manufacturers ? manufacturers : [],
  //     diameters: diameters ? diameters : []
  //   })
  // )
);

export function reducerFilters(
  state: FiltersState | undefined,
  action: Action
): FiltersState {
  return filtersReducer(state, action);
}

export const getCategories = createSelector(
  getFiltersState,
  (state: FiltersState) => state.categories
);

export const getManufacturers = createSelector(
  getFiltersState,
  (state: FiltersState) => state.manufacturers
);

export const getDiameters = createSelector(
  getFiltersState,
  (state: FiltersState) => state.diameters
);

// -----------------------------------------PRODUCTS------------------------------------
export const getProductsState = createFeatureSelector<ProductsState>(
  'Products'
);

export interface ProductsState {
  products: Product[];
  selectedProduct: Product;

  error: any;
}

export const initialProductsState: ProductsState = {
  products: [],
  selectedProduct: null,

  error: null
};

const productsReducer = createReducer(
  initialProductsState,
  on(
    PSActions.loadProductsSuccess,
    (state, { products }): ProductsState => ({
      ...state,
      products
    })
  ),
  on(
    PSActions.selectProduct,
    (state, { selectedProduct }): ProductsState => ({
      ...state,
      selectedProduct
    })
  ),
  on(PSActions.initiliazeProducts, (state): ProductsState => ({ ...state }))
);

export function reduceProducts(
  state: ProductsState | undefined,
  action: Action
): ProductsState {
  return productsReducer(state, action);
}

// -------------------------------ERROR--------------------------------------------
export interface ErrorState {
  error: any;
}

export const initialErrorState: ErrorState = {
  error: null
};

export const getFiltersError = createSelector(
  getFiltersState,
  (state: FiltersState) => state.error
);

export const getProdutsError = createSelector(
  getProductsState,
  (state: ProductsState) => state.error
);
