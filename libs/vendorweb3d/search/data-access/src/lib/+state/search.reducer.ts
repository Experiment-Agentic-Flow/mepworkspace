import { createReducer, on } from '@ngrx/store';
import * as searchActions from './search.actions';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import { DownloadFile, DownloadHistory, Paginated, Product, ProductDetailsFile } from '@hcworkspace/vendorweb3d/shared/model';
import { uniqBy } from 'lodash';
import {
  FILTER_INITIAL_STATE,
  Filters,
  FiltersState,
  GRID_COLUMN_COUNT_THREE,
  SearchLoadTypes,
} from '@hcworkspace/vendorweb3d/search/model';

export const SEARCH_FEATURE_KEY = 'search';

export interface Vendorweb3dSearchState {
  treeData: TreeNode[];
  selectedSchedule: Schedule;
  toggleTreeView: boolean;
  products: Paginated<Product>;
  filtersState: FiltersState;
  filtersData: Filters;
  gridColumnCount: number;
  downloadsList: ProductDetailsFile[];
  downloadHistory: Paginated<DownloadHistory>;
  downloadFiles: DownloadFile[];
  downloadCSV: string;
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
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: false,
  },
  downloadHistory: {
    items: [],
    itemCount: null,
    totalPages: null,
    totalItems: null,
    pageNumber: null,
    pageSize: null,
    loading: true,
  },
  filtersState: FILTER_INITIAL_STATE,
  filtersData: null,
  gridColumnCount: GRID_COLUMN_COUNT_THREE,
  downloadsList: [],
  downloadFiles: [],
  downloadCSV: null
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
      downloadsList: initialState.downloadsList,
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
  on(searchActions.loadDownloadHistory, (state) => ({
    ...state,
    downloadHistory: {
      ...state.downloadHistory,
      loading: true,
    },
  })),
  on(searchActions.loadDownloadHistorySuccess, (state, action) => ({
    ...state,
    downloadHistory: {
      ...action.downloadHistory,
      loading: false,
      items: [...(action.downloadHistory?.items ?? [])],
    },
  })),
  on(searchActions.loadDownloadHistoryFailure, (state) => {
    return {
      ...state,
      downloadHistory: {
        ...state.downloadHistory,
        loading: false,
      },
    };
  }),
  on(searchActions.downloadFilesSuccess, (state, { downloadFiles }) => ({
    ...state,
    downloadFiles: downloadFiles
  })),
  on(searchActions.clearDownloadFiles, (state) => {
    return {
      ...state,
      downloadFiles: initialState.downloadFiles,
    };
  }),
  on(searchActions.clearDownloadsHistory, (state) => {
    return {
      ...state,
      downloadHistory: initialState.downloadHistory,
    };
  }),
  on(searchActions.downloadCSVSuccess, (state, { text }) => ({
    ...state,
    downloadCSV: text
  })),
  on(searchActions.clearDownloadCSV, (state) => {
    return {
      ...state,
      downloadCSV: null,
    };
  }),
);
