import { ContentDataAction, ContentDataActionTypes } from './content-data.actions';
import { SearchResultsViewModel } from 'libs/persist/src/lib/ticksheet/models/searchView-model';
import { FittingDataFilter } from '@hcworkspace/persist';

export const CONTENTDATA_FEATURE_KEY = 'contentData';

/**
 * Interface for the 'ContentData' data used in
 *  - ContentDataState, and the reducer function
 *
 *  Note: replace if already defined in another module
 */

/* tslint:disable:no-empty-interface */

export interface ContentDataState {
  searchTerm: string;
  list: SearchResultsViewModel[]; // list of ContentData; analogous to a sql normalized table
  selectedId?: string | number; // which ContentData record has been selected
  loaded: boolean; // has the ContentData list been loaded
  error?: any; // last none error (if any)
}

export interface ContentDataPartialState {
  readonly [CONTENTDATA_FEATURE_KEY]: ContentDataState;
}

export const initialState: ContentDataState = {
  searchTerm: '',
  list: [],
  loaded: false,
};

export function contentDataReducer(state: ContentDataState = initialState, action: ContentDataAction): ContentDataState {
  switch (action.type) {
    case ContentDataActionTypes.ContentDataLoaded: {
      state = {
        ...state,
        list: action.payload,
        loaded: true
      };
      break;
    }
  }
  return state;
}
