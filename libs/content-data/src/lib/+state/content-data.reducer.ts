import { ContentDataAction, ContentDataActionTypes } from './content-data.actions';
import { SearchResultsViewModel } from '../models/search-view.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';

export const CONTENTDATA_FEATURE_KEY = 'contentData';

/**
 * Interface for the 'ContentData' data used in
 *  - ContentDataState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface ContentDataState {
  list: SearchResultsViewModel[] | LuckinsSearchResultsViewModel[]; // list of ContentData; analogous to a sql normalized table
  showSearchResults: boolean;
  selectedId?: string | number; // which ContentData record has been selected
  loaded: boolean; // has the ContentData list been loaded
  error?: any; // last none error (if any)
}

export interface ContentDataPartialState {
  readonly [CONTENTDATA_FEATURE_KEY]: ContentDataState;
}

export const initialState: ContentDataState = {
  list: [],
  showSearchResults: false,
  loaded: false,
  error: null
};

export function contentDataReducer(
  state: ContentDataState = initialState,
  action: ContentDataAction
): ContentDataState {
  switch (action.type) {
    case ContentDataActionTypes.ContentDataLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true,
        showSearchResults: true,
        selectedId: null,
        error: null
      };
      break;
    }
    case ContentDataActionTypes.RowItemSelected: {
      state = {
        ...state,
        selectedId: action.payload,
        error: null
      };
      break;
    }
    case ContentDataActionTypes.ClearContentData: {
      state = {
        ...state,
        loaded: false,
        list: [],
        error: null
      };
      break;
    }
    case ContentDataActionTypes.ContentDataLoadError: {
      state = {
        ...state,
        error: action.payload
      };
      break;
    }
  }
  return state;
}
