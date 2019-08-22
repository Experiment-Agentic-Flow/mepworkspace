import { ContentDataAction, ContentDataActionTypes } from './content-data.actions';
import { SearchResultsViewModel } from '../models/search-view.model';
import { GridColumn } from '../models/grid-column.model';

export const CONTENTDATA_FEATURE_KEY = 'contentData';

/**
 * Interface for the 'ContentData' data used in
 *  - ContentDataState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface ContentDataState {
  list: SearchResultsViewModel[]; // list of ContentData; analogous to a sql normalized table
  showSearchResults: boolean;
  selectedId?: string | number; // which ContentData record has been selected
  loaded: boolean; // has the ContentData list been loaded
  error?: any; // last none error (if any)
  gridColumns: GridColumn[];
}

export interface ContentDataPartialState {
  readonly [CONTENTDATA_FEATURE_KEY]: ContentDataState;
}

export const initialState: ContentDataState = {
  list: [],
  showSearchResults: false,
  loaded: false,
  gridColumns: []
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
        showSearchResults: true
      };
      break;
    }
    case ContentDataActionTypes.RowItemSelected: {
      state = {
        ...state,
        selectedId: action.payload
      };
    }
    case ContentDataActionTypes.GridColumnsLoaded: {
      state = {
        ...state,
        gridColumns: action.payload as GridColumn[]
      };
    }
  }
  return state;
}
