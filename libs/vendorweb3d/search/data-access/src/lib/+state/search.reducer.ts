import { createReducer, on } from '@ngrx/store';
import * as searchActions from './search.actions';
import { TreeNode } from '@hcworkspace/vendorweb3d/search/model';
import { Schedule } from '@hcworkspace/vendorweb3d/search/model';
import { Paginated, Product } from '@hcworkspace/vendorweb3d/shared/model';
import {
  FILTER_INITIAL_STATE,
  Filters,
  FiltersState,
  GRID_COLUMN_COUNT_THREE,
  SearchLoadTypes,
} from '@hcworkspace/vendorweb3d/search/model';
import { uniqBy } from 'lodash';

export const SEARCH_FEATURE_KEY = 'search';

export interface Vendorweb3dSearchState {
  treeData: TreeNode[];
  selectedSchedule: Schedule;
  toggleTreeView: boolean;
  products: Paginated<Product>;
  filtersState: FiltersState;
  filtersData: Filters;
  gridColumnCount: number;
  selectedProductsWithFiles: Product[];
}

export interface SearchPartialState {
  readonly [SEARCH_FEATURE_KEY]: Vendorweb3dSearchState;
}

export const initialState: Vendorweb3dSearchState = {
  treeData: [],
  selectedSchedule: { path: '', schedulePath: '' },
  toggleTreeView: false,
  products: {
    facets: {
      categories: [],
      manufacturers: [],
      materials: [],
      installTypes: [],
      productTypes: [],
    },
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
  filtersState: FILTER_INITIAL_STATE,
  filtersData: null,
  gridColumnCount: GRID_COLUMN_COUNT_THREE,
  selectedProductsWithFiles: [],
};

export const searchReducer = createReducer(
  initialState,
  on(searchActions.projectsEffectsInit, (state) => {
    state = { ...state };
    Object.keys(initialState).forEach((key) => {
      if (state[key] === undefined || state[key] === null) {
        state[key] = initialState[key];
      }
    });
    return state;
  }),
  on(searchActions.loadTreeDataSuccess, (state, { nodes }) => ({
    ...state,
    treeData: nodes,
  })),
  on(searchActions.toggleTreeView, (state, { toggleTreeView }) => ({
    ...state,
    toggleTreeView,
  })),
  on(searchActions.resetToggleTreeView, (state) => ({
    ...state,
    toggleTreeView: initialState.toggleTreeView,
  })),
  on(searchActions.selectSchedule, (state, { selectedSchedule }) => ({ ...state, selectedSchedule })),
  on(searchActions.clearSelectedSchedule, (state) => ({ ...state, selectedSchedule: { path: '', schedulePath: '' } })),
  on(searchActions.loadProducts, (state) => {
    return {
      ...state,
      products: {
        ...state.products,
        loading: true,
      },
    };
  }),
  on(searchActions.loadProductsSuccess, (state, action) => ({
    ...state,
    filtersData: action.filters ? action.filters : state.filtersData,
    products: {
      ...action.products,
      loading: false,
      items:
        action.mode === SearchLoadTypes.New
          ? action.products?.items ?? []
          : [...state.products.items, ...(action.products?.items ?? [])],
    },
  })),
  on(searchActions.loadProductsFailure, (state) => {
    return {
      ...state,
      products: {
        ...state.products,
        loading: false,
      },
    };
  }),
  on(searchActions.clearSearchResults, (state) => ({
    ...state,
    products: initialState.products,
  })),
  on(searchActions.setGridColumnCount, (state, { count }) => ({
    ...state,
    gridColumnCount: count,
  })),
  on(searchActions.setFiltersState, (state, { filtersState }) => ({
    ...state,
    filtersState: filtersState,
  })),
  on(searchActions.selectProductsWithFiles, (state, { productFiles }) => ({
    ...state,
    selectedProductsWithFiles: uniqBy([...state.selectedProductsWithFiles, ...productFiles], 'id'),
  })),
  on(searchActions.clearSelectedProductsWithFiles, (state) => ({
    ...state,
    selectedProductsWithFiles: [],
  })),
  on(searchActions.removeSelectedProductsWithFiles, (state, { productIds }) => ({
    ...state,
    selectedProductsWithFiles: state.selectedProductsWithFiles.filter(
      (product) => !productIds.some((id) => id === product.id)
    ),
  }))
);
