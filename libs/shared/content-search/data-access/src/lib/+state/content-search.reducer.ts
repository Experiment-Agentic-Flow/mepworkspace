import * as ContentSearchActions from './content-search.actions';
import { FilterCategory } from '../models/filter-category';

export const CONTENTSEARCH_FEATURE_KEY = 'contentSearch';

export interface ContentSearchState {
  searchTerm: string;
  searchResults: { id: string}[];
  contentProviders: { id: string, name: string }[];
  selectedProviderId: string;
  isSearching: boolean;
  selectedSearchResultsKeys: string[];
  totalCount: number;
  pageNumber: number;
  filterCategories: FilterCategory[];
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
  selectedSearchResultsKeys: [],
  totalCount: 0,
  pageNumber: 1,
  filterCategories: []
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
        isSearching: true,
        selectedSearchResultsKeys: [],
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
        searchResults: [],
        selectedSearchResultsKeys: [],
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

    case ContentSearchActions.loadFilterCategories.type: {
      state = {
        ...state,
        filterCategories: []
      };
      break;
    }
    case ContentSearchActions.loadFilterCategoriesSuccess.type: {
      state = {
        ...state,
        filterCategories: [...action.payload]
      };
      break;
    }
    case ContentSearchActions.loadFilterCategoriesFailed.type: {
      state = {
        ...state,
      };
      break;
    }
  }
  return state;
}
