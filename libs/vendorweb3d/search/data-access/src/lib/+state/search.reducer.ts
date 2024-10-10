import { createReducer, on } from '@ngrx/store';
import * as searchActions from './search.actions';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import { Product, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { uniqBy } from 'lodash';
import {
  FILTER_INITIAL_STATE,
  Filters,
  FiltersState,
  GRID_COLUMN_COUNT_THREE,
} from '@hcworkspace/vendorweb3d/search/model';

export const SEARCH_FEATURE_KEY = 'search';

export interface Vendorweb3dSearchState {
  treeData: TreeNode[];
  selectedSchedule: Schedule;
  toggleTreeView: boolean;
  products: {
    items: Product[];
    searchWords: string;
    startIndex: number;
    recordCount: number;
    loading: boolean;
  };
  filtersState: FiltersState;
  filtersData: Filters;
  gridColumnCount: number;
  downloadsList: ProductFile[];
  hideRouteFolderPopup: boolean;
}

export interface SearchPartialState {
  readonly [SEARCH_FEATURE_KEY]: Vendorweb3dSearchState;
}

export const initialState: Vendorweb3dSearchState = {
  treeData: [],
  selectedSchedule: { path: '', schedulePath: '' },
  toggleTreeView: false,
  products: {
    items: [],
    searchWords: null,
    startIndex: null,
    recordCount: null,
    loading: false,
  },
  filtersState: FILTER_INITIAL_STATE,
  filtersData: null,
  gridColumnCount: GRID_COLUMN_COUNT_THREE,
  downloadsList: [],
  hideRouteFolderPopup: false,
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
  on(searchActions.loadProductsSuccess, (state, action) => {
    return {
      ...state,
      products: {
        items: [...state.products.items, ...action.products],
        searchWords: action.searchWords,
        startIndex: action.startIndex,
        recordCount: action.recordCount,
        loading: false,
      },
    };
  }),

  on(searchActions.loadProducts, (state) => {
    return {
      ...state,
      products: {
        ...state.products,
        loading: true,
      },
    };
  }),

  on(searchActions.loadProductsFailure, (state) => {
    return {
      ...state,
      products: {
        ...state.products,
        loading: false,
      },
    };
  }),

  on(searchActions.clearSearchResults, (state) => {
    return {
      ...state,
      products: initialState.products,
    };
  }),

  on(searchActions.setGridColumnCount, (state, { count }) => ({
    ...state,
    gridColumnCount: count,
  })),

  on(searchActions.addDownloads, (state, { productFiles }) => ({
    ...state,
    downloadsList: uniqBy([...state.downloadsList, ...productFiles], 'id'),
  })),
  on(searchActions.removeDownload, (state, { productFileId }) => ({
    ...state,
    downloadsList: state.downloadsList.filter((file) => file.id !== productFileId),
  })),
  on(searchActions.clearDownloadsList, (state) => {
    return {
      ...state,
      downloadsList: [],
    };
  }),
  on(searchActions.setFiltersState, (state, { filtersState }) => ({
    ...state,
    filtersState: filtersState,
  })),
  on(searchActions.loadFiltersDataSuccess, (state, { filters }) => ({
    ...state,
    filtersData: filters,
  })),
  on(searchActions.setHideRouteFolderPopup, (state, { value }) => ({
    ...state,
    hideRouteFolderPopup: value,
  }))
);
