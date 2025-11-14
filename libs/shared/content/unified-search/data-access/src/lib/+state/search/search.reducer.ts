import { Action, createReducer, on } from '@ngrx/store';
import * as ResultFilterActions from '../result-filter/result-filter.actions';
import * as SearchActions from './search.actions';
import * as SearchFilterActions from '../filters/search-filter.actions';
import * as SearchProviderActions from '../providers/search-provider.actions';

export interface SearchState {
  isSearching: boolean;
  searchTerm: string;
  pageSize: number;
  searchResults: { id: string }[];
  selectedSearchResultsKeys: { id: string }[];
  totalResultsCount: number;
  pageNumber: number;
  searchFailed: boolean;
  searchResultsCleared: boolean;
  resultDetails: { id: string; items: any[] }[];
}

export const initialSearchState: SearchState = {
  isSearching: false,
  searchTerm: '',
  pageSize: 50,
  searchResults: [],
  selectedSearchResultsKeys: [],
  totalResultsCount: 0,
  pageNumber: 1,
  searchFailed: false,
  searchResultsCleared: false,
  resultDetails: [],
};

const reducer = createReducer<SearchState>(
  initialSearchState,
  on(SearchActions.searchTermUpdated, (state, action) => {
    return {
      ...state,
      searchTerm: action.searchTerm,
      isSearching: !!action.searchTerm,
      pageNumber: 1,
      searchResults: action.searchTerm ? state.searchResults : [],
      selectedSearchResultsKeys: [],
      totalResultsCount: 0,
      searchResultsCleared: !action.searchTerm,
      pageSize: state.pageSize,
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
      isSearching: false,
      searchResultsCleared: false,
    };
  }),
  on(SearchActions.loadSearchResultsFailed, (state, action) => {
    return {
      ...state,
      isSearching: false,
    };
  }),
  on(SearchActions.searchResultsPageChanged, (state, action) => {
    return {
      ...state,
      isSearching: true,
      pageNumber: action.pageNumber,
    };
  }),
  on(SearchActions.loadPagedSearchResultsSuccess, (state, action) => {
    return {
      ...state,
      isSearching: false,
      pageNumber: action.pageNumber,
      searchResults: [...action.results],
      totalResultsCount: action.totalCount,
      searchFailed: false,
      searchResultsCleared: false,
    };
  }),
  on(SearchActions.loadPagedSearchResultsFailed, (state, action) => {
    return {
      ...state,
      searchResults: [],
      isSearching: false,
      searchFailed: true,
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

  // Combined search & non search actions
  on(
    SearchActions.clearState,
    SearchActions.searchCancelled,
    SearchProviderActions.searchProviderSelected,
    SearchFilterActions.filterCategoriesSelected,
    SearchFilterActions.loadFilterCategoriesSuccess,
    (state, action) => {
      return {
        ...initialSearchState,
        searchResultsCleared: true,
        pageSize: state.pageSize,
      };
    }
  ),
  on(SearchFilterActions.filterSearch, (state, action) => {
    return {
      ...initialSearchState,
      searchResultsCleared: true,
      isSearching: true,
      pageSize: state.pageSize,
    };
  }),
  on(
    ResultFilterActions.resultFiltersApplied,
    ResultFilterActions.clearFiltersApplied,
    ResultFilterActions.clearSelectedFilter,
    (state) => {
      return {
        ...state,
        pageNumber: 1,
      };
    }
  ),
  on(SearchActions.loadResultDetailsSuccess, (state, action) => {
    const exists = state.resultDetails.some((detail) => detail.id === action.itemId);
    return {
      ...state,
      resultDetails: exists
        ? state.resultDetails
        : [...state.resultDetails, { id: action.itemId, items: action.result.items }],
    };
  }),
  on(SearchActions.loadResultDetailsFailed, (state, action) => {
    const exists = state.resultDetails.some((detail) => detail.id === action.itemId);
    return {
      ...state,
      resultDetails: exists
        ? state.resultDetails
        : [...state.resultDetails, { id: action.itemId, items: [] }],
    };
  })
);

export function searchReducer(state: SearchState | undefined, action: Action) {
  return reducer(state, action);
}
