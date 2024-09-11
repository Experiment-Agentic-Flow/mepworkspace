import { createReducer, on } from '@ngrx/store';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import * as SearchActions from './search.actions';

export const SEARCH_FEATURE_KEY = 'search';

export interface Vendorweb3dSearchState {
  searchBreadcrumbs: Breadcrumb[];
}

export interface SearchPartialState {
  readonly [SEARCH_FEATURE_KEY]: Vendorweb3dSearchState;
}

export const initialState: Vendorweb3dSearchState = {
  searchBreadcrumbs: [],
};

export const searchReducer = createReducer(
  initialState,
  on(SearchActions.setSearchBreadcrumbs, (state, { searchBreadcrumbs }) => ({
    ...state,
    searchBreadcrumbs,
  })),
  on(SearchActions.addNewBreadcrumb, (state, { searchBreadcrumb }) => {
    const isAlreadyLast = state.searchBreadcrumbs[state.searchBreadcrumbs.length - 1]?.id === searchBreadcrumb.id;
    return {
      ...state,
      searchBreadcrumbs: isAlreadyLast ? state.searchBreadcrumbs : [...state.searchBreadcrumbs, searchBreadcrumb],
    };
  }),
  on(SearchActions.searchBreadcrumbsChanged, (state, { index }) => ({
    ...state,
    searchBreadcrumbs: state.searchBreadcrumbs.slice(0, index + 1),
  }))
);
