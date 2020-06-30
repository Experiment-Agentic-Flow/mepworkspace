import * as ContentSearchActions from './content-search.actions';

export const CONTENTSEARCH_FEATURE_KEY = 'contentSearch';

export interface ContentSearchState {
  searchTerm: string;
  searchResults: any[];
  contentProviders: { id: string, name: string }[];
  selectedProviderId: string;
}

export interface ContentSearchPartialState {
  readonly [CONTENTSEARCH_FEATURE_KEY]: ContentSearchState;
}

export const initialState: ContentSearchState = {
  searchTerm: '',
  searchResults: [],
  contentProviders: [],
  selectedProviderId: '',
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
    case ContentSearchActions.loadSearchResultsSuccess.type: {
      state = {
        ...state,
        searchResults: [...action.payload]
      };
      break;
    }
    case ContentSearchActions.gotoPageSuccess.type: {
      state = {
        ...state,
        searchResults: [...action.payload]
      };
      break;
    }
    case ContentSearchActions.updateSearchTerm.type: {
      state = {
        ...state,
        searchTerm: action.payload
      };
      break;
    }
    case ContentSearchActions.cancelSearch.type: {
      state = {
        ...state,
        searchTerm: ''
      }
      break;
    }
  }
  return state;
}
