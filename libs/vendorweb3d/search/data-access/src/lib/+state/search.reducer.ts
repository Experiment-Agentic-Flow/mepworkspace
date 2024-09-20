import { createReducer, on } from '@ngrx/store';
import * as searchActions from './search.actions';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { MaterialSchedule, Schedule } from 'libs/vendorweb3d/search/model/src/lib/models/schedule.model';
import { Product } from '@hcworkspace/vendorweb3d/shared/model';
import { GRID_COLUMN_COUNT_THREE } from '@hcworkspace/vendorweb3d/search/model';

export const SEARCH_FEATURE_KEY = 'search';

export interface Vendorweb3dSearchState {
  treeData: TreeNode[];
  schedule: MaterialSchedule;
  selectedSchedule: Schedule;
  toggleTreeView: boolean;
  searchBreadcrumbs: Breadcrumb[];
  products: {
    items: Product[];
    searchWords: string;
    startIndex: number;
    recordCount: number;
    loading: boolean;
  };
  gridColumnCount: number;
}

export interface SearchPartialState {
  readonly [SEARCH_FEATURE_KEY]: Vendorweb3dSearchState;
}

export const initialState: Vendorweb3dSearchState = {
  treeData: [],
  schedule: null,
  selectedSchedule: { path: '', id: '' },
  toggleTreeView: true,
  searchBreadcrumbs: [],
  products: {
    items: [],
    searchWords: null,
    startIndex: null,
    recordCount: null,
    loading: false,
  },
  gridColumnCount: GRID_COLUMN_COUNT_THREE,
};

export const searchReducer = createReducer(
  initialState,
  on(searchActions.projectsEffectsInit, (state) => {
    state = { ...state };
    Object.keys(initialState).forEach((key) => {
      if (!(key in state)) {
        state[key] = initialState[key];
      }
    });
    return state;
  }),

  on(searchActions.loadTreeDataSuccess, (state, { nodes }) => ({
    ...state,
    treeData: nodes,
  })),
  on(searchActions.loadMaterialScheduleSuccess, (state, { schedule }) => ({
    ...state,
    schedule,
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
  on(searchActions.setSearchBreadcrumbs, (state, { searchBreadcrumbs }) => ({
    ...state,
    searchBreadcrumbs,
  })),
  on(searchActions.addNewBreadcrumb, (state, { searchBreadcrumb }) => {
    const isAlreadyLast = state.searchBreadcrumbs[state.searchBreadcrumbs.length - 1]?.id === searchBreadcrumb.id;
    return {
      ...state,
      searchBreadcrumbs: isAlreadyLast ? state.searchBreadcrumbs : [...state.searchBreadcrumbs, searchBreadcrumb],
    };
  }),
  on(searchActions.searchBreadcrumbsChanged, (state, { index }) => ({
    ...state,
    searchBreadcrumbs: state.searchBreadcrumbs.slice(0, index + 1),
  })),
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
  }))
);
