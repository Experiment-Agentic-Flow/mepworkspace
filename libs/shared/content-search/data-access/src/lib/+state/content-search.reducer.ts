import * as ContentSearchActions from './content-search.actions';

export const CONTENTSEARCH_FEATURE_KEY = 'contentSearch';

export interface ContentSearchState {
  searchTerm: string;
  searchResults: { id: string}[];
  contentProviders: { id: string, name: string }[];
  selectedProviderId: string;
  isSearching: boolean;
  selectedSearchResultsKeys: string[];
  searchResults: any[];
  contentProviders: { id: string; name: string }[];
  selectedProviderId: string;
  isSearching: boolean;
  totalCount: number;
  pageNumber: number;
}

export interface ContentSearchPartialState {
  readonly [CONTENTSEARCH_FEATURE_KEY]: ContentSearchState;
}

export const initialState: ContentSearchState = {
  searchTerm: '',
  searchResults: [] = [],
  contentProviders: [],
  selectedProviderId: '',
  isSearching: false,
  selectedSearchResultsKeys: []
  totalCount: 0,
  pageNumber: 1
};

export function contentSearchReducer(
  state: ContentSearchState = initialState,
  action: ContentSearchActions.ContentSearchActionsUnion
): ContentSearchState {
  switch (action.type) {
    case ContentSearchActions.addContentProvider.type: {
      state = {
        ...state,
        contentProviders: [...state.contentProviders, action.payload]
      };
      break;
    }
    case ContentSearchActions.selectContentProvider.type: {
      state = {
        ...state,
        selectedProviderId: action.payload
      };
      break;
    }
    case ContentSearchActions.updateSearchTerm.type: {
      state = {
        ...state,
        searchTerm: action.payload,
        isSearching: true
      };
      break;
    }
    case ContentSearchActions.loadSearchResultsSuccess.type: {
      state = {
        ...state,
        searchResults: [...action.payload],
        totalCount: action.payload.length,
        pageNumber: 1,
        isSearching: false
      };
      break;
    }
    case ContentSearchActions.loadSearchResultsFailed.type: {
      state = {
        ...state,
        isSearching: false
      };
      break;
    }
    case ContentSearchActions.cancelSearch.type: {
      state = {
        ...state,
        searchTerm: '',
        searchResults: [],
        isSearching: false,
        totalCount: 0
      };
      break;
    }
    case ContentSearchActions.loadPagedSearchResults.type: {
      state = {
        ...state,
        isSearching: true
      };
      break;
    }
    case ContentSearchActions.loadPagedSearchResultsSuccess.type: {
      state = {
        ...state,
        searchResults: [...action.payload.data],
        totalCount: action.payload.totalCount,
        pageNumber: action.payload.pageNumber,
        isSearching: false
      };
      break;
    }
    case ContentSearchActions.loadPagedSearchResultsFailed.type: {
      state = {
        ...state,
        searchResults: [],
        isSearching: false
      };
      break;
    }
    case ContentSearchActions.searchResultsSelected.type: {
      state = {
        ...state,
        selectedSearchResultsKeys: [...action.payload],
      };
      break;
    }
  }
  return state;
}
