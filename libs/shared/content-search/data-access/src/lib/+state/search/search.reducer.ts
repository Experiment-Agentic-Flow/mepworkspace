import { Action, createReducer, on } from '@ngrx/store';
import * as SearchActions from './search.actions';
import * as SearchFilterActions from '../filters/search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';

export interface SearchState {
  isSearching: boolean;
  searchTerm: string;
  pageSize: number;
  searchResults: { id: string }[];
  selectedSearchResultsKeys: string[];
  totalResultsCount: number;
  pageNumber: number;
}

export const initialSearchState: SearchState = {
  isSearching: false,
  searchTerm: '',
  pageSize: 49,
  searchResults: [],
  selectedSearchResultsKeys: [],
  totalResultsCount: 0,
  pageNumber: 1
};

export const defaultSearchResultsState = {
  pageNumber: 1,
  searchResults: [],
  selectedSearchResultsKeys: [],
  totalResultsCount: 0,
}

const reducer = createReducer<SearchState>(
  initialSearchState,
  on(SearchActions.clearState, (state, action) => {
    return {
      ...initialSearchState,
    };
  }),
  on(SearchActions.searchTermUpdated, (state, action) => {
    return {
      ...state,
      searchTerm: action.searchTerm,
      isSearching: !!action.searchTerm,
      pageNumber: 1,
      searchResults: action.searchTerm ? state.searchResults : [],
      selectedSearchResultsKeys: [],
      totalResultsCount: 0,
    };
  }),
  on(SearchActions.pageSizeUpdated, (state, action) => {
    return {
      ...state,
      pageSize: action.pageSize,
    };
  }),
  on(SearchActions.loadSearchResultsSuccess, (state, action) => {
    return {
      ...state,
      searchResults: [...action.results],
      selectedSearchResultsKeys: [],
      isSearching: false,
    };
  }),
  on(SearchActions.loadSearchResultsFailed, (state, action) => {
    return {
      ...state,
      isSearching: false,
    };
  }),
  on(SearchActions.searchCancelled, (state, action) => {
    return {
      ...state,
      ...defaultSearchResultsState,
      isSearching: false,
      searchTerm: '',
    };
  }),
  on(SearchActions.searchResultsPageChanged, (state, action) => {
    return {
      ...state,
      isSearching: true,
      pageNumber: action.pageNumber
    };
  }),
  on(SearchActions.loadPagedSearchResultsSuccess, (state, action) => {
    return {
      ...state,
      isSearching: false,
      pageNumber: action.pageNumber,
      searchResults: [...action.results],
      selectedSearchResultsKeys: [],
      totalResultsCount: action.totalCount,
    };
  }),
  on(SearchActions.loadPagedSearchResultsFailed, (state, action) => {
    return {
      ...state,
      searchResults: [],
      isSearching: false,
    };
  }),
  on(SearchActions.searchResultsSelected, (state, action) => {
    return {
      ...state,
      selectedSearchResultsKeys: [...action.payload],
    };
  }),
  on(SearchActions.clearSearchResultsKeys, (state, action) => {
    return {
      ...state,
      selectedSearchResultsKeys: [],
    };
  }),
  on(SearchActions.searchCancelled, (state, action) => {
    return {
      ...state,
      ...defaultSearchResultsState,
      isSearching: false,
      searchTerm: '',
    };
  }),

  // Non search actions
  on(SearchFilterActions.filterCategoriesSelected, SearchFilterActions.filterCategoriesAutoSelected, (state, action) => {
    return {
      ...state,
      ...defaultSearchResultsState,
      isSearching: false
    };
  }),
  on(SearchFilterActions.filterSearch, (state, action) => {
    return {
      ...state,
      ...defaultSearchResultsState,
      isSearching: true
    };
  }),
  on(SearchProviderActions.searchProviderSelected, (state, action) => {
    return {
      ...initialSearchState,
    };
  }),
);

export function searchReducer(state: SearchState | undefined, action: Action) {
  return reducer(state, action) ;
}



