import { createReducer, on } from '@ngrx/store';
import * as searchActions from './search.actions';
import {
  PaginatedProduct,
  TreeNode,
  FILTER_INITIAL_STATE,
  Filters,
  FiltersState,
  SearchLoadTypes,
  Schedule,
} from '@hcworkspace/vendorweb3d/search/model';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';
import { uniqBy } from 'lodash';

export const SEARCH_FEATURE_KEY = 'search';

export interface Vendorweb3dSearchState {
  treeData: TreeNode[];
  isBasicTreeStructure: boolean;
  selectedSchedule: Schedule;
  toggleTreeView: boolean;
  products: PaginatedProduct;
  filtersState: FiltersState;
  filtersData: Filters;
  selectedProductsWithFiles: ProductDetails[];
  productsViewType: string;
  productSuggestions: ProductDetails[];
}

export interface SearchPartialState {
  readonly [SEARCH_FEATURE_KEY]: Vendorweb3dSearchState;
}

export const initialState: Vendorweb3dSearchState = {
  treeData: [],
  selectedSchedule: { path: '', schedulePath: '', manufProductLine: null },
  toggleTreeView: false,
  isBasicTreeStructure: false,
  products: {
    facets: {
      categories: [],
      manufacturers: [],
      alternateManufacturers: [],
      brands: [],
      materials: [],
      installTypes: [],
      productTypes: [],
      materialSchedule: [],
      pressureClass: [],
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
  selectedProductsWithFiles: [],
  productsViewType: null,
  productSuggestions: [],
};

const emptyStateCopy: Vendorweb3dSearchState = {
  treeData: [],
  selectedSchedule: { path: '', schedulePath: '', manufProductLine: null },
  toggleTreeView: false,
  isBasicTreeStructure: false,
  products: {
    facets: {
      categories: [],
      manufacturers: [],
      alternateManufacturers: [],
      brands: [],
      materials: [],
      installTypes: [],
      productTypes: [],
      materialSchedule: [],
      pressureClass: [],
    },
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
  filtersState: {
    categories: 'all',
    manufacturers: 'all',
    alternateManufacturers: 'all',
    brands: 'all',
    materials: 'all',
    installTypes: 'all',
    productTypes: 'all',
    materialSchedule: 'all',
    pressureClass: 'all',
    manufProductLine: null,
    path: '',
    touched: false,
  },
  filtersData: null,
  selectedProductsWithFiles: [],
  productsViewType: null,
  productSuggestions: [],
};

export const searchReducer = createReducer(
  initialState,
  on(searchActions.updateSearchState, (state, { restoredState }) => ({
    ...state,
    ...restoredState,
  })),
  on(searchActions.loadTreeDataSuccess, (state, { nodes }) => ({
    ...state,
    treeData: nodes,
  })),
  on(searchActions.toggleTreeView, (state, { toggleTreeView }) => ({
    ...state,
    toggleTreeView,
  })),
  on(searchActions.toggleTreeViewBasicStructure, (state, { isBasicTreeStructure }) => ({
    ...state,
    isBasicTreeStructure,
  })),
  on(searchActions.resetToggleTreeView, (state) => ({
    ...state,
    toggleTreeView: emptyStateCopy.toggleTreeView,
  })),
  on(searchActions.selectSchedule, (state, { selectedSchedule }) => ({ ...state, selectedSchedule })),
  on(searchActions.clearSelectedSchedule, (state) => ({
    ...state,
    selectedSchedule: {
      path: '',
      schedulePath: '',
      manufProductLine: null,
    },
  })),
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
  on(searchActions.loadProductSuggestionsSuccess, (state, { suggestions }) => ({
    ...state,
    productSuggestions: suggestions,
  })),
  on(searchActions.loadProductSuggestionsFailure, (state) => ({
    ...state,
    productSuggestions: [],
  })),
  on(searchActions.clearSearchResults, (state) => ({
    ...state,
    products: emptyStateCopy.products,
  })),
  on(searchActions.setProductViewType, (state, { viewType }) => ({
    ...state,
    productsViewType: viewType,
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
  })),
  on(searchActions.resetState, () => {
    return emptyStateCopy;
  })
);
