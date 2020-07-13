import * as ContentSearchActions from './content-search.actions';
import { empty } from 'rxjs';

export const CONTENTSEARCH_FEATURE_KEY = 'contentSearch';

export interface ContentSearchState {
  searchTerm: string;
  searchResults: { id: string}[];
  contentProviders: { id: string, name: string }[];
  selectedProviderId: string;
  isSearching: boolean;
  selectedSearchResultsKeys: string[];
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
    case ContentSearchActions.loadPagedSearchResults.type: {
      state = {
        ...state,
        isSearching: true
      };
      break;
    }
    case ContentSearchActions.loadPagedSearchResultsSuccess.type: {
      const searchResults = [];

      // Pad out the search results to be an array matching the the total size. 
      // This is only being done as we are using client side paging control and it expects all records to be present.
      // We should implement our own paging control that makes use of the totalCount and remove this hack.
      if (action.payload.data.length > 0) {
        const emptyItem = { ...action.payload.data[0] };
        Object.keys(emptyItem).forEach(propertyName => emptyItem[propertyName] = null);
        for (let i = 1; i <= action.payload.totalCount; i++) {
          searchResults.push(emptyItem);
        }

        const startRemoveIndex = (action.payload.pageNumber - 1) * action.payload.pageSize;
        searchResults.splice(startRemoveIndex, action.payload.pageSize, ...action.payload.data);
      }

      state = {
        ...state,
        searchResults: [...searchResults],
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
