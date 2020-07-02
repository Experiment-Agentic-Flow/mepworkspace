import * as ContentSearchActions from './content-search.actions';

export const CONTENTSEARCH_FEATURE_KEY = 'contentSearch';

export interface ContentSearchState {
  searchTerm: string;
  pageNumber: number;
  pageSize: number;
  searchResults: any[];
  contentProviders: { id: string, name: string }[];
  selectedProviderId: string;
  isSearching: boolean;
}

export interface ContentSearchPartialState {
  readonly [CONTENTSEARCH_FEATURE_KEY]: ContentSearchState;
}

export const initialState: ContentSearchState = {
  searchTerm: '',
  pageNumber: 0,
  pageSize: 0,
  searchResults: [],
  contentProviders: [],
  selectedProviderId: '',
  isSearching: false
};

export function contentSearchReducer(state: ContentSearchState = initialState, action: ContentSearchActions.ContentSearchActionsUnion): ContentSearchState {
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
        isSearching: false
      }
      break;
    }
    case ContentSearchActions.gotoPage.type: {
      state = {
        ...state,
        pageNumber: action.payload.pageNumber,
        pageSize: action.payload.pageSize,
        isSearching: true
      };
      break;
    }
    case ContentSearchActions.gotoPageSuccess.type: {
      // Copy values from the partial (page) results to the search results
      const searchResults = [...state.searchResults];
      action.payload.forEach(i => {
        const index = searchResults.findIndex(sr => sr.id === i.id);
        if (index >= 0) {
          searchResults[index] = { ...i };
        }
      });
      state = {
        ...state,
        searchResults: [...searchResults],
        isSearching: false
      };
      break;
    }
    case ContentSearchActions.gotoPageFailed.type: {
      state = {
        ...state,
        isSearching: false
      };
      break;
    }
  }
  return state;
}
